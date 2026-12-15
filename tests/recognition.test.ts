import { afterEach, describe, expect, it, vi } from 'vitest';
import sharp from 'sharp';
import { createRecognitionServer } from '../server/app';
import { MAX_BODY, parseProposals, prepareImages, recognize } from '../server/recognition';
import { proposalDrafts, requestRecognition, validateProposals } from '../src/recognition/client';
import { draftError, fromDraft } from '../src/domain/inventoryWorkflow';

const response = (value: unknown, finishReason = 'STOP') =>
  new Response(
    JSON.stringify({
      candidates: [{ finishReason, content: { parts: [{ text: JSON.stringify(value) }] } }],
    }),
  );
const valid = { ingredients: ['달걀'], uncertain: ['두부'] };
async function image() {
  return sharp({ create: { width: 12, height: 12, channels: 3, background: 'red' } })
    .withMetadata({ exif: { IFD0: { Artist: 'synthetic-test-metadata' } } })
    .png()
    .toBuffer();
}
afterEach(() => vi.unstubAllGlobals());

describe('recognition trust boundary', () => {
  it('deduplicates names and conservatively preserves uncertainty', () => {
    expect(parseProposals({ ingredients: ['두부', '달걀', '달걀'], uncertain: ['두부'] })).toEqual([
      { name: '두부', uncertain: true },
      { name: '달걀', uncertain: false },
    ]);
  });
  it.each([
    null,
    { ingredients: ['egg'], uncertain: [] },
    { ingredients: ['달걀 4개'], uncertain: [] },
    { ingredients: [], uncertain: [], quantity: 4 },
    { ingredients: '달걀', uncertain: [] },
  ])('rejects malformed or invented fields: %j', (value) => {
    expect(() => parseProposals(value)).toThrow('INVALID_RESULT');
  });
  it('reencodes pixels without EXIF and refuses fake files and missing consent', async () => {
    const input = await image();
    expect((await sharp(input).metadata()).exif).toBeDefined();
    const [output] = await prepareImages({
      consent: true,
      images: [{ mimeType: 'image/png', data: input.toString('base64') }],
    });
    const metadata = await sharp(output!).metadata();
    expect(metadata.format).toBe('jpeg');
    expect(metadata.exif).toBeUndefined();
    expect(metadata.xmp).toBeUndefined();
    expect(metadata.iptc).toBeUndefined();
    await expect(prepareImages({ consent: false, images: [] })).rejects.toThrow('CONSENT_REQUIRED');
    await expect(
      prepareImages({
        consent: true,
        images: [{ mimeType: 'image/png', data: Buffer.from('<svg></svg>').toString('base64') }],
      }),
    ).rejects.toThrow('INVALID_IMAGE');
    await expect(prepareImages({ consent: true, images: Array(5).fill({}) })).rejects.toThrow(
      'INVALID_IMAGE',
    );
    await expect(
      prepareImages({
        consent: true,
        images: [
          { mimeType: 'image/png', data: Buffer.alloc(2 * 1024 * 1024 + 1).toString('base64') },
        ],
      }),
    ).rejects.toThrow('IMAGE_TOO_LARGE');
  });
  it('only produces reviewed name proposals, leaving quantities and dates blank', () => {
    const drafts = proposalDrafts([
      { name: '계란', uncertain: false },
      { name: '두부', uncertain: true },
    ]);
    expect(drafts[0]).toMatchObject({
      name: '달걀',
      origin: 'ai',
      quantity: '',
      expiresOn: '',
      needsReview: true,
      uncertain: false,
    });
    expect(drafts[1]?.uncertain).toBe(true);
    expect(() => fromDraft(drafts[0]!)).toThrow();
    expect(draftError({ ...drafts[0]!, quantity: '4' })).toContain('확인');
    expect(fromDraft({ ...drafts[0]!, quantity: '4', needsReview: false })).toMatchObject({
      name: '달걀',
      quantity: { value: 4, status: 'confirmed', source: 'manual' },
      expiresOn: null,
    });
    expect(() => validateProposals([{ name: '달걀', uncertain: false, quantity: 4 }])).toThrow();
  });
  it('fixes the free model and header secret while requesting only supported visible counts', async () => {
    const request = vi.fn<typeof fetch>().mockResolvedValue(response(valid));
    const result = await recognize(
      [Buffer.from('synthetic')],
      'fake-test-key',
      new AbortController().signal,
      request,
    );
    expect(result).toEqual([
      { name: '달걀', uncertain: false },
      { name: '두부', uncertain: true },
    ]);
    expect(request.mock.calls[0]?.[0]).toBe(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent',
    );
    const options = request.mock.calls[0]?.[1];
    expect(options?.headers).toMatchObject({ 'x-goog-api-key': 'fake-test-key' });
    expect(options?.body).not.toContain('fake-test-key');
    expect(options?.body).not.toContain('tools');
  });
  it.each([
    [401, 'CONFIGURATION'],
    [403, 'CONFIGURATION'],
    [429, 'QUOTA'],
    [500, 'UNAVAILABLE'],
  ])('sanitizes provider status %s', async (status, code) => {
    await expect(
      recognize(
        [],
        'fake',
        new AbortController().signal,
        vi
          .fn<typeof fetch>()
          .mockResolvedValue(new Response('private-provider-detail', { status: Number(status) })),
      ),
    ).rejects.toThrow(String(code));
  });
  it('handles truncation, invalid JSON, empty recognition and timeout', async () => {
    await expect(
      recognize(
        [],
        'fake',
        new AbortController().signal,
        vi.fn<typeof fetch>().mockResolvedValue(response(valid, 'MAX_TOKENS')),
      ),
    ).rejects.toThrow('INVALID_RESULT');
    await expect(
      recognize(
        [],
        'fake',
        new AbortController().signal,
        vi.fn<typeof fetch>().mockResolvedValue(new Response('{bad')),
      ),
    ).rejects.toThrow('INVALID_RESULT');
    await expect(
      recognize(
        [],
        'fake',
        new AbortController().signal,
        vi.fn<typeof fetch>().mockResolvedValue(response({ ingredients: [], uncertain: [] })),
      ),
    ).resolves.toEqual([]);
    await expect(
      recognize(
        [],
        'fake',
        AbortSignal.abort(),
        vi.fn<typeof fetch>().mockRejectedValue(new Error('private')),
      ),
    ).rejects.toThrow('TIMEOUT');
  });
  it('maps browser network, quota and malformed responses to Korean messages', async () => {
    vi.stubGlobal('location', { origin: 'http://127.0.0.1:8081' });
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('private')));
    await expect(requestRecognition([], new AbortController().signal)).rejects.toThrow('연결');
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response(JSON.stringify({ code: 'QUOTA' }), { status: 429 })),
    );
    await expect(requestRecognition([], new AbortController().signal)).rejects.toThrow(
      '무료 사용 한도',
    );
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{}')));
    await expect(requestRecognition([], new AbortController().signal)).rejects.toThrow('인식 결과');
  });
});

it('HTTP endpoint enforces origin, consent, size, rate limits and never exposes provider errors', async () => {
  const provider = vi.fn<typeof fetch>().mockResolvedValue(response(valid));
  const server = createRecognitionServer({ apiKey: 'fake-test-key', request: provider });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = (server.address() as { port: number }).port;
  const url = `http://127.0.0.1:${port}/api/recognize`;
  const headers = {
    Origin: 'http://127.0.0.1:8081',
    'Content-Type': 'application/json',
    'X-Fridge-Consent': 'google-v1',
  };
  try {
    expect(
      (
        await fetch(url, {
          method: 'POST',
          body: '{}',
          headers: { ...headers, Origin: 'https://evil.example' },
        })
      ).status,
    ).toBe(403);
    expect(
      (
        await fetch(url, {
          method: 'POST',
          body: '{}',
          headers: { ...headers, 'X-Fridge-Consent': '' },
        })
      ).status,
    ).toBe(400);
    expect(
      (await fetch(url, { method: 'OPTIONS', headers })).headers.get('Access-Control-Allow-Origin'),
    ).toBe(headers.Origin);
    const large = await fetch(url, { method: 'POST', headers, body: ' '.repeat(MAX_BODY + 1) });
    expect(large.status).toBe(413);
    const body = JSON.stringify({
      consent: true,
      images: [{ mimeType: 'image/png', data: (await image()).toString('base64') }],
    });
    const result = await fetch(url, { method: 'POST', headers, body });
    expect(result.status).toBe(200);
    expect(await result.json()).toEqual({
      proposals: [
        { name: '달걀', uncertain: false },
        { name: '두부', uncertain: true },
      ],
    });
    expect(provider).toHaveBeenCalledTimes(1);
    for (let i = 0; i < 3; i++) await fetch(url, { method: 'POST', headers, body: '{}' });
    const limited = await fetch(url, { method: 'POST', headers, body });
    expect(limited.status).toBe(429);
    expect(await limited.json()).toEqual({ code: 'LOCAL_LIMIT' });
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});

it('daily local allowance resets on the next UTC day without using the provider', async () => {
  let clock = Date.UTC(2026, 11, 6);
  const provider = vi.fn<typeof fetch>();
  const server = createRecognitionServer({ apiKey: 'fake', request: provider, now: () => clock });
  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  const url = `http://127.0.0.1:${(server.address() as { port: number }).port}/api/recognize`;
  const options = {
    method: 'POST',
    headers: {
      Origin: 'http://localhost:8081',
      'Content-Type': 'application/json',
      'X-Fridge-Consent': 'google-v1',
    },
    body: '{}',
  };
  try {
    for (let i = 0; i < 40; i++) {
      expect((await fetch(url, options)).status).toBe(400);
      clock += 60_001;
    }
    expect((await fetch(url, options)).status).toBe(429);
    clock += 86_400_000;
    expect((await fetch(url, options)).status).toBe(400);
    expect(provider).not.toHaveBeenCalled();
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});

it('missing server configuration never calls the provider', async () => {
  const provider = vi.fn<typeof fetch>();
  const server = createRecognitionServer({ apiKey: '', request: provider });
  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  try {
    const result = await fetch(
      `http://127.0.0.1:${(server.address() as { port: number }).port}/api/recognize`,
      {
        method: 'POST',
        headers: {
          Origin: 'http://localhost:8081',
          'Content-Type': 'application/json',
          'X-Fridge-Consent': 'google-v1',
        },
        body: '{}',
      },
    );
    expect(result.status).toBe(503);
    expect(await result.json()).toEqual({ code: 'CONFIGURATION' });
    expect(provider).not.toHaveBeenCalled();
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});
