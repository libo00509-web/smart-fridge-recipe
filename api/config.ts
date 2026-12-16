import { cloudAI, siteKey } from '../server/cloudConfig.ts';
import { publicProject } from '../src/storage/cloudConfig.ts';

// Temporary Stage 10.5 diagnostic. Remove after checking the production logs.
let diagnosticLogged = false;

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
    const cloudRecognition = !!cloudAI(process.env);
    if (!diagnosticLogged) {
      diagnosticLogged = true;
      const env = process.env;
      console.info(
        '[AI_CONFIG_DIAGNOSTIC]',
        JSON.stringify({
          productionEnvironmentPresent: !!env.VERCEL_ENV,
          productionEnvironment: env.VERCEL_ENV === 'production',
          cloudAiFlagPresent: !!env.CLOUD_AI_ENABLED,
          cloudAiEnabled: env.CLOUD_AI_ENABLED === 'true',
          geminiKeyPresent: !!env.GEMINI_API_KEY,
          geminiKeyFormatValid: /^[!-~]{20,256}$/.test(env.GEMINI_API_KEY ?? ''),
          quotaSecretPresent: !!env.AI_QUOTA_SECRET,
          quotaSecretFormatValid: /^[0-9a-f]{64}$/.test(env.AI_QUOTA_SECRET ?? ''),
          appOriginValid: /^https:\/\/[a-z0-9.-]+\.[a-z]{2,}$/.test(env.APP_ORIGIN ?? ''),
          turnstileValid: !!siteKey(env),
          supabaseValid: !!supabase,
          inventoryEnabled: env.SUPABASE_INVENTORY_ENABLED === 'true',
          cloudAiReady: cloudRecognition,
        }),
      );
    }
    return Response.json(
      {
        storage,
        cloudRecognition,
        supabase,
        turnstileSiteKey: storage === 'cloud' ? siteKey(process.env) : undefined,
      },
      {
        headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
      },
    );
  },
};
