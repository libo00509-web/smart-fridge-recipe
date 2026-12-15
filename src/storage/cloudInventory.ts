import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import {
  serializeInventoryV2,
  validateInventoryV2,
  type InventoryItemV2,
} from '../domain/inventoryV2';
import { publicProject, type PublicProject } from './cloudConfig';

export const modeKey = 'smart-fridge.storage-mode.v1';
const ownerKey = 'smart-fridge.anonymous-owner.v1';
const fields = 'user_id,items,revision';
export class Conflict extends Error {
  name = 'InventoryConflict';
}
export class Unconfirmed extends Error {}
export class SessionLost extends Error {}

// One client per page. Never trust a URL callback or send a token to another project.
let cached: { project: PublicProject; db: SupabaseClient } | undefined;
function database(project: PublicProject) {
  if (!publicProject(project.url, project.publishableKey)) throw new Error('Invalid configuration');
  if (!cached) {
    const db = createClient(project.url, project.publishableKey, {
      auth: {
        persistSession: true,
        detectSessionInUrl: false,
        autoRefreshToken: true,
        storage: window.localStorage,
      },
      db: { retry: false },
      global: {
        fetch: async (input, init) => {
          const controller = new AbortController();
          const cancel = () => controller.abort();
          const timer = setTimeout(cancel, 12000);
          if (init?.signal?.aborted) cancel();
          init?.signal?.addEventListener('abort', cancel);
          try {
            return await fetch(input, { ...init, redirect: 'error', signal: controller.signal });
          } finally {
            clearTimeout(timer);
            init?.signal?.removeEventListener('abort', cancel);
          }
        },
      },
    });
    cached = { project, db };
  }
  if (
    cached.project.url !== project.url ||
    cached.project.publishableKey !== project.publishableKey
  )
    throw new SessionLost();
  return cached.db;
}

export class ChallengeRequired extends Error {}
export type CloudOptions = PublicProject & {
  turnstileSiteKey?: string;
  cloudRecognition?: boolean;
};
export async function openCloud(
  project: CloudOptions,
  captchaToken?: string,
): Promise<CloudInventory> {
  const storage = window.localStorage;
  const owner = storage.getItem(ownerKey);
  if (owner && !owner.startsWith(project.url + '|')) throw new SessionLost();
  const db = database(project);
  const restored = await db.auth.getSession();
  if (restored.error) throw new SessionLost();
  if (!restored.data.session) {
    if (owner) throw new SessionLost();
    if (project.turnstileSiteKey && !captchaToken) throw new ChallengeRequired();
    const created = await db.auth.signInAnonymously(
      captchaToken ? { options: { captchaToken } } : undefined,
    );
    if (created.error || !created.data.session) throw new Error('Anonymous login unavailable');
  }
  const verified = await db.auth.getUser();
  const user = verified.data.user;
  if (verified.error || !user?.is_anonymous) throw new SessionLost();
  const binding = project.url + '|' + user.id;
  const latest = storage.getItem(ownerKey);
  if ((owner && owner !== binding) || (latest && latest !== binding)) throw new SessionLost();
  // Once a row was observed, its absence must not be interpreted as an empty fridge.
  const store = await loadCloud(db, user.id, !!(owner || latest));
  if (storage.getItem(ownerKey) !== latest && storage.getItem(ownerKey) !== binding)
    throw new SessionLost();
  storage.setItem(ownerKey, binding);
  if (!project.cloudRecognition || location.protocol !== 'https:') return store;
  const recognitionToken = async () => {
    const { data, error } = await db.auth.getSession();
    if (error || data.session?.user.id !== user.id || storage.getItem(ownerKey) !== binding)
      throw new SessionLost();
    return data.session.access_token;
  };
  // Permission probing sends no image. A failed probe must not block inventory.
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000);
  try {
    const res = await fetch('/api/recognize', {
      method: 'POST',
      redirect: 'error',
      credentials: 'omit',
      signal: controller.signal,
      headers: {
        Authorization: 'Bearer ' + (await recognitionToken()),
        'X-Fridge-Action': 'access',
      },
    });
    if (res.ok && (await res.json())?.allowed === true) return { ...store, recognitionToken };
  } catch {
    /* Optional AI remains unavailable. */
  } finally {
    clearTimeout(timer);
  }
  return { ...store, recognitionRestricted: true };
}

function parseRow(row: unknown, uid: string) {
  if (!row || typeof row !== 'object') throw new Error('Missing inventory');
  const r = row as Record<string, unknown>;
  if (
    r.user_id !== uid ||
    typeof r.revision !== 'number' ||
    !Number.isSafeInteger(r.revision) ||
    r.revision < 0
  )
    throw new Error('Invalid inventory version');
  return { revision: r.revision, items: validateInventoryV2(r.items) };
}
export async function loadCloud(db: SupabaseClient, uid: string, known: boolean) {
  async function read() {
    const { data, error } = await db
      .from('inventories')
      .select(fields)
      .eq('user_id', uid)
      .maybeSingle();
    if (error) throw new Error('Read failed');
    return data;
  }
  let row = await read();
  if (row === null && !known) {
    // Insert only. Concurrent initialization can never replace a populated row.
    const init = await db
      .from('inventories')
      .insert({ user_id: uid, items: [] })
      .select(fields)
      .single();
    if (init.error && init.error.code !== '23505') throw new Error('Initialization failed');
    row = init.error ? await read() : init.data;
  }
  let current = parseRow(row, uid);
  let blocked: Error | undefined;
  let writing = false;
  return {
    items: current.items,
    async save(next: InventoryItemV2[], expected: InventoryItemV2[]) {
      if (blocked) throw blocked;
      if (writing || serializeInventoryV2(expected) !== serializeInventoryV2(current.items))
        throw new Conflict();
      const items = validateInventoryV2(next);
      const revision = current.revision + 1;
      const same = (r: typeof current) =>
        r.revision === revision && serializeInventoryV2(r.items) === serializeInventoryV2(items);
      writing = true;
      try {
        const result = await db
          .from('inventories')
          .update({ items, revision })
          .eq('user_id', uid)
          .eq('revision', current.revision)
          .select(fields)
          .maybeSingle();
        // PostgREST can report a zero-row conditional update as null or PGRST116.
        if (
          (!result.error && !result.data) ||
          result.error?.code === 'PGRST116' ||
          result.error?.code === '40001'
        )
          throw new Conflict();
        if (result.error) throw new Unconfirmed();
        const saved = parseRow(result.data, uid);
        if (!same(saved)) throw new Conflict();
        current = saved;
      } catch (error) {
        if (error instanceof Conflict) {
          blocked = error;
          throw error;
        }
        // A lost response may mean the transaction already committed. Never replay it.
        let observed;
        try {
          observed = parseRow(await read(), uid);
        } catch {
          blocked = new Unconfirmed();
          throw blocked;
        }
        if (same(observed)) {
          current = observed;
          return;
        }
        if (observed.revision !== current.revision) {
          blocked = new Conflict();
          throw blocked;
        }
        throw new Unconfirmed();
      } finally {
        writing = false;
      }
    },
  };
}
export type CloudInventory = Awaited<ReturnType<typeof loadCloud>> & {
  recognitionRestricted?: boolean;
  recognitionToken?: () => Promise<string>;
};
