import { readFileSync } from 'node:fs';
import { parseEnv } from 'node:util';
import { createRecognitionServer } from './app.ts';
let apiKey = '';
try {
  apiKey =
    parseEnv(readFileSync(new URL('../.env.local', import.meta.url), 'utf8')).GEMINI_API_KEY ?? '';
} catch {
  /* Missing config leaves manual mode available. */
}
if (!/^[\x21-\x7e]+$/.test(apiKey)) apiKey = '';
const server = createRecognitionServer({ apiKey });
server.requestTimeout = 45_000;
server.headersTimeout = 10_000;
server.on('error', () => {
  console.error('Recognition server could not start. Check port 8787.');
  process.exitCode = 1;
});
server.listen(8787, '127.0.0.1', () =>
  console.log(
    `Recognition service: http://127.0.0.1:8787 (${apiKey ? 'configured' : 'missing configuration'}). Free project only; billing is never enabled by this service.`,
  ),
);
