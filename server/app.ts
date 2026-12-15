import { createServer, type IncomingMessage } from 'node:http';
import { MAX_BODY, RecognitionError, prepareImages, recognize } from './recognition.ts';

const ORIGINS = new Set(['http://localhost:8081', 'http://127.0.0.1:8081']);
export function createRecognitionServer(options: {
  apiKey: string;
  request?: typeof fetch;
  now?: () => number;
}) {
  const now = options.now ?? Date.now;
  let minute: number[] = [];
  let day = '',
    daily = 0,
    active = false;
  return createServer(async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    const reply = (status: number, body: object) => {
      if (!res.destroyed) {
        res.writeHead(status, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(body));
      }
    };
    const port = (res.socket?.address() as { port?: number })?.port;
    if (
      ![`localhost:${port}`, `127.0.0.1:${port}`].includes(req.headers.host ?? '') ||
      !ORIGINS.has(req.headers.origin ?? '')
    ) {
      req.resume();
      reply(403, { code: 'ORIGIN' });
      return;
    }
    res.setHeader('Access-Control-Allow-Origin', req.headers.origin!);
    res.setHeader('Vary', 'Origin');
    if (req.url !== '/api/recognize') {
      req.resume();
      reply(404, { code: 'NOT_FOUND' });
      return;
    }
    if (req.method === 'OPTIONS') {
      res.setHeader('Access-Control-Allow-Methods', 'POST');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Fridge-Consent');
      res.writeHead(204);
      res.end();
      return;
    }
    if (req.method !== 'POST') {
      req.resume();
      reply(405, { code: 'METHOD' });
      return;
    }
    if (
      req.headers['content-type'] !== 'application/json' ||
      req.headers['x-fridge-consent'] !== 'google-v1'
    ) {
      req.resume();
      reply(400, { code: 'CONSENT_REQUIRED' });
      return;
    }
    if (!options.apiKey) {
      req.resume();
      reply(503, { code: 'CONFIGURATION' });
      return;
    }
    const time = now(),
      today = new Date(time).toISOString().slice(0, 10);
    if (day !== today) {
      day = today;
      daily = 0;
    }
    minute = minute.filter((t) => t > time - 60_000);
    if (active || minute.length >= 5 || daily >= 40) {
      req.resume();
      res.setHeader('Retry-After', '60');
      reply(429, { code: 'LOCAL_LIMIT' });
      return;
    }
    active = true;
    minute.push(time);
    daily++;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      controller.abort();
      req.destroy();
    }, 40_000);
    const disconnected = () => {
      if (!res.writableEnded) controller.abort();
    };
    res.on('close', disconnected);
    try {
      const body = await readBody(req);
      const images = await prepareImages(body, controller.signal);
      if (controller.signal.aborted) throw new RecognitionError('TIMEOUT', 504);
      const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(30_000)]);
      const proposals = await recognize(images, options.apiKey, signal, options.request);
      reply(200, { proposals });
    } catch (error) {
      const safe =
        error instanceof RecognitionError ? error : new RecognitionError('INVALID_REQUEST');
      reply(safe.status, { code: safe.code });
    } finally {
      clearTimeout(timer);
      res.off('close', disconnected);
      active = false;
    }
  });
}

async function readBody(req: IncomingMessage): Promise<unknown> {
  if (Number(req.headers['content-length']) > MAX_BODY) {
    req.resume();
    throw new RecognitionError('IMAGE_TOO_LARGE', 413);
  }
  return new Promise((resolve, reject) => {
    let chunks: Buffer[] = [];
    let length = 0;
    const cleanup = () => {
      req.off('data', onData);
      req.off('end', onEnd);
      req.off('error', onError);
    };
    const onError = () => {
      cleanup();
      chunks = [];
      reject(new RecognitionError('INVALID_REQUEST'));
    };
    const onData = (chunk: Buffer) => {
      length += chunk.length;
      if (length > MAX_BODY) {
        cleanup();
        chunks = [];
        req.resume();
        reject(new RecognitionError('IMAGE_TOO_LARGE', 413));
      } else chunks.push(chunk);
    };
    const onEnd = () => {
      cleanup();
      try {
        const raw = Buffer.concat(chunks, length);
        chunks = [];
        resolve(JSON.parse(raw.toString('utf8')));
      } catch {
        reject(new RecognitionError('INVALID_REQUEST'));
      } finally {
        chunks = [];
      }
    };
    req.on('data', onData);
    req.once('end', onEnd);
    req.once('error', onError);
  });
}
