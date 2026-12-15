import { expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createClient } from '@supabase/supabase-js';
import { loadCloud, Conflict, Unconfirmed } from '../src/storage/cloudInventory';
import { fromLegacyInventory } from '../src/domain/inventoryV2';
import { unitIds } from '../src/domain/units';
import { ingredientDefinitions } from '../src/domain/ingredients';
import config from '../api/config';

const items = (quantity: number) =>
  fromLegacyInventory(
    [{ id: 'sample', name: 'egg', unit: '개', quantity, expiresOn: null }],
    'manual',
  );
const row = (quantity: number, revision = 2) => ({
  user_id: 'A',
  items: items(quantity),
  revision,
});
function dbFor(...results: (object | number | null)[]) {
  const calls: { method: string; url: URL; body: unknown }[] = [];
  const db = createClient('https://fixture.invalid', 'public-fixture', {
    accessToken: async () => 'sample-token',
    db: { retry: false },
    global: {
      fetch: async (input, init) => {
        const method = init?.method ?? 'GET';
        calls.push({
          method,
          url: new URL(String(input)),
          body: init?.body ? JSON.parse(String(init.body)) : null,
        });
        const r = results.shift();
        if (typeof r === 'number')
          return Response.json({ code: r === 409 ? '23505' : 'failure' }, { status: r });
        if (r === undefined) throw Error('Unexpected call');
        // PostgREST returns an array for GET maybeSingle, and an object for single.
        return Response.json(method === 'GET' ? (r ? [r] : []) : r);
      },
    },
  });
  return { db, calls };
}
it('sends an absolute snapshot conditional on both owner and version', async () => {
  const { db, calls } = dbFor(row(4), row(2, 3));
  const store = await loadCloud(db, 'A', true);
  await store.save(items(2), store.items);
  expect(calls.map((c) => c.method)).toEqual(['GET', 'PATCH']);
  expect(calls[1]?.url.searchParams.get('user_id')).toBe('eq.A');
  expect(calls[1]?.url.searchParams.get('revision')).toBe('eq.2');
  expect(calls[1]?.body).toEqual({ items: items(2), revision: 3 });
  await expect(store.save(items(2), store.items)).rejects.toBeInstanceOf(Conflict);
  expect(calls).toHaveLength(2);
});
it('validates estimated and unknown quantities and preserves original evidence', async () => {
  const snapshot = {
    ...row(2),
    items: [
      {
        ...items(2)[0],
        quantity: {
          source: 'ai',
          status: 'estimated',
          value: 2,
          unitId: 'count',
          basisId: null,
          ai: {
            recognizedName: '달걀',
            kind: 'visible_count',
            value: 2,
            unitId: 'count',
            photoIndices: [0],
            uncertain: false,
            overlapping: false,
            possibleDuplicate: false,
          },
        },
      },
      {
        ...items(2)[0],
        id: 'second',
        quantity: { status: 'unknown', value: null, source: 'manual', unitId: null, basisId: null },
      },
    ],
  };
  const { db } = dbFor(snapshot);
  expect((await loadCloud(db, 'A', true)).items).toEqual(snapshot.items);
});
it.each([
  null,
  503,
  { ...row(1), user_id: 'B' },
  { ...row(1), revision: -1 },
  { ...row(1), items: [{ ...items(1)[0], quantity: { ...items(1)[0]?.quantity, value: -1 } }] },
])('never initializes over an unreadable or missing known row %#', async (result) => {
  const { db, calls } = dbFor(result);
  await expect(loadCloud(db, 'A', true)).rejects.toThrow();
  expect(calls.map((c) => c.method)).toEqual(['GET']);
});
it('handles a concurrent first insert without overwriting anything', async () => {
  const { db, calls } = dbFor(null, 409, row(4));
  expect((await loadCloud(db, 'A', false)).items).toEqual(items(4));
  expect(calls.map((c) => c.method)).toEqual(['GET', 'POST', 'GET']);
  expect(calls[1]?.body).toEqual({ user_id: 'A', items: [] });
});
it('recovers a lost write response by verifying revision AND contents, no replay', async () => {
  const { db, calls } = dbFor(row(4), 504, row(2, 3));
  const store = await loadCloud(db, 'A', true);
  await store.save(items(2), store.items);
  expect(calls.map((c) => c.method)).toEqual(['GET', 'PATCH', 'GET']);
});
it('blocks stale writes after a concurrent change', async () => {
  const { db, calls } = dbFor(row(4), 504, row(3, 3));
  const store = await loadCloud(db, 'A', true);
  for (let i = 0; i < 2; i++)
    await expect(store.save(items(2), store.items)).rejects.toBeInstanceOf(Conflict);
  expect(calls).toHaveLength(3);
});
it('blocks repeat deductions when both response and verification fail', async () => {
  const { db, calls } = dbFor(row(4), 504, 503);
  const store = await loadCloud(db, 'A', true);
  for (let i = 0; i < 2; i++)
    await expect(store.save(items(2), store.items)).rejects.toBeInstanceOf(Unconfirmed);
  expect(calls.filter((c) => c.method === 'PATCH')).toHaveLength(1);
});
it('requires explicit opt-in for valid public config and keeps AI off', async () => {
  vi.stubEnv('SUPABASE_INVENTORY_ENABLED', 'true');
  vi.stubEnv('SUPABASE_URL', 'https://fixture.supabase.co');
  vi.stubEnv('SUPABASE_PUBLISHABLE_KEY', 'sb_publishable_0123456789abcdef');
  try {
    const res = config.fetch(new Request('https://fixture.invalid/api/config'));
    expect(await res.json()).toMatchObject({ storage: 'cloud', cloudRecognition: false });
  } finally {
    vi.unstubAllEnvs();
  }
});
it('migration contract includes all supported catalog IDs, units and owner checks (static only)', () => {
  const sql = readFileSync('supabase/migrations/202612150001_inventory_v2.sql', 'utf8');
  for (const id of Object.keys(ingredientDefinitions))
    expect(sql).toContain("'catalog:" + id + "'");
  for (const id of unitIds) expect(sql).toContain("'" + id + "'");
  expect(sql.match(/\(select auth.uid\(\)\) = user_id/g)).toHaveLength(4);
  expect(sql).toContain('force row level security');
  expect(sql).toContain('grant update (items, revision)');
  expect(sql).not.toMatch(/^grant .* (?:to anon|to public)/im);
});
