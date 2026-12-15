import { afterEach, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import sharp from 'sharp';
import config from '../api/config';
import { localRecognitionAvailable, requestRecognition } from '../src/recognition/client';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});
const get = () => config.fetch(new Request('https://class.invalid/api/config'));
const url = 'https://classdemo.supabase.co';
const publishableKey = 'sb_publishable_0123456789abcdef';
const local = { storage: 'local', cloudRecognition: false, supabase: null };
it('exposes only explicitly public values without enabling cloud storage or recognition', async () => {
  vi.stubEnv('SUPABASE_INVENTORY_ENABLED', 'false');
  vi.stubEnv('SUPABASE_URL', url);
  vi.stubEnv('SUPABASE_PUBLISHABLE_KEY', publishableKey);
  for (const k of [
    'SUPABASE_SECRET_KEY',
    'SUPABASE_SERVICE_ROLE_KEY',
    'GEMINI_API_KEY',
    'DATABASE_URL',
    'CLOUD_AI_ENABLED',
  ])
    vi.stubEnv(k, 'private');
  const res = get();
  expect(res.headers.get('cache-control')).toBe('no-store');
  expect(await res.json()).toEqual({ ...local, supabase: { url, publishableKey } });
  expect(
    config.fetch(new Request('https://class.invalid/api/config', { method: 'POST' })).status,
  ).toBe(405);
});
it.each([
  ['', ''],
  [url, 'sb_secret_0123456789abcdef'],
  [url, 'eyJ.fake.token'],
  [url + '?auth=private', publishableKey],
  ['https://example.org', publishableKey],
])('rejects missing or unsafe public settings %#', async (u, key) => {
  vi.stubEnv('SUPABASE_URL', u);
  vi.stubEnv('SUPABASE_PUBLISHABLE_KEY', key);
  expect(await get().json()).toEqual(local);
});
it('keeps recognition local to the two permitted origins even if called directly', async () => {
  const send = vi.fn();
  vi.stubGlobal('fetch', send);
  for (const origin of [
    'https://class.invalid',
    'http://localhost:3000',
    'http://127.0.0.1.evil.invalid:8081',
    'null',
  ]) {
    vi.stubGlobal('location', { origin });
    await expect(requestRecognition([], new AbortController().signal)).rejects.toThrow();
  }
  expect(send).not.toHaveBeenCalled();
  for (const origin of ['http://localhost:8081', 'http://127.0.0.1:8081']) {
    vi.stubGlobal('location', { origin });
    expect(localRecognitionAvailable()).toBe(true);
  }
});
it('ships opaque square PNGs and the standalone app metadata', async () => {
  const m = JSON.parse(readFileSync('public/manifest.webmanifest', 'utf8'));
  expect(m).toMatchObject({
    id: '/',
    scope: '/',
    start_url: '/',
    display: 'standalone',
    theme_color: '#E8C7A8',
    background_color: '#FFFCF7',
  });
  for (const size of [180, 192, 512]) {
    const name = size === 180 ? 'apple-touch-icon' : 'fridge-' + size;
    const src = '/icons/' + name + '.png';
    if (size !== 180)
      expect(m.icons).toContainEqual({ src, type: 'image/png', sizes: size + 'x' + size });
    const png = sharp('public' + src);
    expect(await png.metadata()).toMatchObject({
      format: 'png',
      width: size,
      height: size,
      hasAlpha: false,
    });
    expect((await png.stats()).channels[0]?.stdev).toBeGreaterThan(20);
  }
});
