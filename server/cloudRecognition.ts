import { randomUUID } from 'node:crypto';
import { cloudAI, type Settings } from './cloudConfig.ts';
import { prepareImages, recognize, RecognitionError } from './recognition.ts';

const limit = 4_000_000;
function reply(data: unknown, status = 200) {
  return Response.json(data, {
    status,
    headers: { 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' },
  });
}
async function payload(req: Request, signal: AbortSignal) {
  const reader = req.body?.getReader();
  if (!reader) throw new RecognitionError('INVALID_REQUEST');
  const chunks: Uint8Array[] = [];
  let size = 0;
  const stop = () => void reader.cancel().catch(() => {});
  signal.addEventListener('abort', stop, { once: true });
  try {
    for (;;) {
      signal.throwIfAborted();
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > limit) {
        stop();
        throw new RecognitionError('IMAGE_TOO_LARGE', 413);
      }
      chunks.push(value);
    }
    signal.throwIfAborted();
    try {
      return JSON.parse(Buffer.concat(chunks).toString('utf8'));
    } catch {
      throw new RecognitionError('INVALID_REQUEST');
    }
  } finally {
    signal.removeEventListener('abort', stop);
    reader.releaseLock();
  }
}

export async function handleRecognition(req: Request, env: Settings, send: typeof fetch) {
  const config = cloudAI(env);
  if (!config) return reply({ code: 'DISABLED' }, 503);
  const { project, origin, key, guard } = config;
  const h = req.headers;
  if (req.method !== 'POST') return reply({ code: 'INVALID_REQUEST' }, 405);
  if (
    h.get('origin') !== origin ||
    new URL(req.url).origin !== origin ||
    (h.has('sec-fetch-site') && h.get('sec-fetch-site') !== 'same-origin')
  )
    return reply({ code: 'DENIED' }, 403);
  const authorization = h.get('authorization') ?? '';
  if (!/^Bearer [a-zA-Z0-9._-]{10,8192}$/.test(authorization))
    return reply({ code: 'DENIED' }, 401);
  const check = h.get('x-fridge-action') === 'access';
  if (!check && h.get('x-fridge-consent') !== 'google-cloud-v1')
    return reply({ code: 'DENIED' }, 403);
  if (Number(h.get('content-length')) > limit) return reply({ code: 'IMAGE_TOO_LARGE' }, 413);
  if (
    h.has('content-encoding') ||
    (!check && h.get('content-type')?.split(';')[0]?.trim() !== 'application/json')
  )
    return reply({ code: 'INVALID_REQUEST' }, 415);
  const headers = { apikey: project.publishableKey, authorization };
  const signal = AbortSignal.any([req.signal, AbortSignal.timeout(40000)]);
  const lease = randomUUID();
  const gate = async (action: 'check' | 'reserve' | 'release') => {
    const r = await send(project.url + '/rest/v1/rpc/recognition_gate', {
      method: 'POST',
      headers: { ...headers, 'Content-Type': 'application/json', 'x-fridge-guard': guard },
      redirect: 'error',
      signal: action === 'release' ? AbortSignal.timeout(2500) : signal,
      body: JSON.stringify({ operation: action, lease }),
    });
    if (!r.ok) throw new Error();
    const state = await r.json();
    if (state === 'denied') throw new RecognitionError('DENIED', 403);
    if (state === 'limited' || state === 'busy') throw new RecognitionError('CLOUD_LIMIT', 429);
    if (state !== 'ok') throw new Error();
  };
  try {
    signal.throwIfAborted();
    const user = await send(project.url + '/auth/v1/user', { headers, signal, redirect: 'error' });
    if (!user.ok || (await user.json())?.is_anonymous !== true)
      return reply({ code: 'DENIED' }, 401);
    await gate('check');
    if (check) return reply({ allowed: true });
    const body = await payload(req, signal);
    if (body?.consent !== true) return reply({ code: 'DENIED' }, 403);
    await gate('reserve');
    try {
      const images = await prepareImages(body, signal);
      signal.throwIfAborted();
      const upstream = AbortSignal.any([signal, AbortSignal.timeout(30000)]);
      const proposals = await recognize(images, key, upstream, send);
      return reply({ proposals });
    } finally {
      // The database expires abandoned leases. Never replay or refund an uncertain call.
      await gate('release').catch(() => {});
    }
  } catch (e) {
    if (signal.aborted) return reply({ code: 'TIMEOUT' }, 504);
    if (e instanceof RecognitionError) return reply({ code: e.code }, e.status);
    return reply({ code: 'UNAVAILABLE' }, 503);
  }
}
