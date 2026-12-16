import { cloudAI, siteKey } from '../server/cloudConfig.ts';
import { publicProject } from '../src/storage/cloudConfig.ts';
// Public metadata only. Never send legacy JWTs, service keys or the environment object.
export default {
  fetch(request: Request) {
    if (request.method !== 'GET')
      return new Response(null, { status: 405, headers: { Allow: 'GET' } });
    const url = process.env.SUPABASE_URL ?? '';
    const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY ?? '';
    const supabase = publicProject(url, publishableKey);
    const storage =
      supabase &&
      (!process.env.TURNSTILE_SITE_KEY || siteKey(process.env)) &&
      process.env.SUPABASE_INVENTORY_ENABLED === 'true'
        ? 'cloud'
        : 'local';
    return Response.json(
      {
        storage,
        cloudRecognition: !!cloudAI(process.env),
        supabase,
        turnstileSiteKey: storage === 'cloud' ? siteKey(process.env) : undefined,
      },
      {
        headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
      },
    );
  },
};
