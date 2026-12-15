import { afterEach, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import config from '../api/config';
import { handleRecognition } from '../server/cloudRecognition';
import { cloudAI } from '../server/cloudConfig';

const origin = 'https://demo.invalid';
const env = {
  SUPABASE_URL: 'https://mockfridge.supabase.co',
  SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_0123456789abcdef',
  SUPABASE_INVENTORY_ENABLED: 'true',
  VERCEL_ENV: 'production',
  CLOUD_AI_ENABLED: 'true',
  TURNSTILE_SITE_KEY: 'test-public-site-key',
  GEMINI_API_KEY: 'synthetic-google-marker',
  AI_QUOTA_SECRET: 'b'.repeat(64),
  APP_ORIGIN: origin,
};
const headers = {
  origin,
  authorization: 'Bearer synthetic-user',
  'content-type': 'application/json',
  'x-fridge-consent': 'google-cloud-v1',
};
const images = [
  { data: readFileSync('public/icons/fridge-192.png').toString('base64'), mimeType: 'image/png' },
];
const payload = JSON.stringify({ consent: true, images });
function request(extra: Record<string, string> = {}, body = payload, signal?: AbortSignal) {
  return new Request(origin + '/api/recognize', {
    method: 'POST',
    headers: { ...headers, ...extra },
    body,
    signal,
  });
}
function mock(
  options: {
    anon?: boolean;
    check?: string;
    reserve?: string;
    google?: number;
    fail?: boolean;
  } = {},
) {
  const operations: string[] = [];
  const leases: string[] = [];
  const send: typeof fetch = async (url, init) => {
    const h = new Headers(init?.headers);
    expect(init?.redirect).toBe('error');
    if (String(url).startsWith(env.SUPABASE_URL + '/')) {
      expect(h.get('authorization')).toBe(headers.authorization);
      expect(h.has('x-goog-api-key')).toBe(false);
      if (String(url).endsWith('/user')) {
        operations.push('auth');
        expect(h.has('x-fridge-guard')).toBe(false);
        return Response.json({ is_anonymous: options.anon ?? true });
      }
      expect(h.get('x-fridge-guard')).toBe(env.AI_QUOTA_SECRET);
      const { operation, lease } = JSON.parse(String(init?.body));
      operations.push(operation);
      leases.push(lease);
      if (options.fail) throw new Error(env.GEMINI_API_KEY);
      return Response.json(
        operation === 'check'
          ? (options.check ?? 'ok')
          : operation === 'reserve'
            ? (options.reserve ?? 'ok')
            : 'ok',
      );
    }
    operations.push('provider');
    expect(h.get('x-goog-api-key')).toBe(env.GEMINI_API_KEY);
    expect(h.has('authorization') || h.has('x-fridge-guard')).toBe(false);
    if (options.google) return new Response(null, { status: options.google });
    return Response.json({
      candidates: [
        {
          finishReason: 'STOP',
          content: { parts: [{ text: JSON.stringify({ ingredients: ['달걀'], uncertain: [] }) }] },
        },
      ],
    });
  };
  return { send, operations, leases };
}
afterEach(() => vi.unstubAllEnvs());
it('public config is an explicit allowlist', async () => {
  for (const [k, v] of Object.entries(env)) vi.stubEnv(k, v);
  expect(await config.fetch(new Request(origin + '/api/config')).json()).toEqual({
    storage: 'cloud',
    cloudRecognition: true,
    turnstileSiteKey: env.TURNSTILE_SITE_KEY,
    supabase: { url: env.SUPABASE_URL, publishableKey: env.SUPABASE_PUBLISHABLE_KEY },
  });
});
it.each(Object.keys(env))('requires %s', (key) =>
  expect(cloudAI({ ...env, [key]: '' })).toBeNull(),
);
it('preview is disabled without any outbound calls', async () => {
  const m = mock();
  expect(
    (await handleRecognition(request(), { ...env, VERCEL_ENV: 'preview' }, m.send)).status,
  ).toBe(503);
  expect(m.operations).toEqual([]);
});
it.each<Record<string, string>>([
  { origin: 'https://other.invalid' },
  { authorization: '' },
  { 'x-fridge-consent': 'google-v1' },
  { 'content-length': '4000001' },
  { 'content-type': 'image/png' },
])('rejects header violation %# before provider access', async (extra) => {
  const m = mock();
  const res = await handleRecognition(request(extra), env, m.send);
  expect(res.ok).toBe(false);
  expect(m.operations).toEqual([]);
});
it('permissions check never reserves or calls AI', async () => {
  const m = mock();
  expect(
    await (
      await handleRecognition(request({ 'x-fridge-action': 'access' }, ''), env, m.send)
    ).json(),
  ).toEqual({ allowed: true });
  expect(m.operations).toEqual(['auth', 'check']);
});
it.each([
  [{ anon: false }, 401],
  [{ check: 'denied' }, 403],
  [{ reserve: 'denied' }, 403],
  [{ reserve: 'busy' }, 429],
  [{ reserve: 'limited' }, 429],
  [{ reserve: 'other' }, 503],
  [{ fail: true }, 503],
] as const)('fails closed %#', async (opts, status) => {
  const m = mock(opts);
  const res = await handleRecognition(request(), env, m.send);
  expect(res.status).toBe(status);
  expect(await res.text()).not.toContain(env.GEMINI_API_KEY);
  expect(m.operations).not.toContain('provider');
});
it('bounds actual bytes without content length, requires separate body consent', async () => {
  const m = mock();
  expect((await handleRecognition(request({}, 'a'.repeat(4000001)), env, m.send)).status).toBe(413);
  expect((await handleRecognition(request({}, '{}'), env, m.send)).status).toBe(403);
  expect(m.operations).not.toContain('reserve');
});
it('invalid images release lease and do not call Google', async () => {
  const m = mock();
  expect(
    (await handleRecognition(request({}, payload.replace('image/png', 'image/jpeg')), env, m.send))
      .status,
  ).toBe(400);
  expect(m.operations).toEqual(['auth', 'check', 'reserve', 'release']);
});
it.each([200, 429])('one call, same lease released for %i', async (status) => {
  const m = mock(status === 200 ? {} : { google: status });
  const res = await handleRecognition(request(), env, m.send);
  expect(res.status).toBe(status);
  expect(await res.json()).toEqual(
    status === 200 ? { proposals: [{ name: '달걀', uncertain: false }] } : { code: 'QUOTA' },
  );
  expect(m.operations).toEqual(['auth', 'check', 'reserve', 'provider', 'release']);
  expect(new Set(m.leases).size).toBe(1);
});
it('cancellation stops work', async () => {
  const m = mock();
  expect(
    (await handleRecognition(request({}, payload, AbortSignal.abort()), env, m.send)).status,
  ).toBe(504);
  expect(m.operations).toEqual([]);
});

it('refuses an accidentally copied server key as CAPTCHA metadata', async () => {
  for (const [k, v] of Object.entries(env)) vi.stubEnv(k, v);
  vi.stubEnv('TURNSTILE_SITE_KEY', env.GEMINI_API_KEY);
  const data = await config.fetch(new Request(origin + '/api/config')).json();
  expect(data.cloudRecognition).toBe(false);
  expect(data.turnstileSiteKey).toBeUndefined();
});
