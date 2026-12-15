import { publicProject } from '../src/storage/cloudConfig.ts';
export type Settings = Record<string, string | undefined>;
export function siteKey(env: Settings) {
  const key = env.TURNSTILE_SITE_KEY;
  if (
    !key ||
    [
      env.GEMINI_API_KEY,
      env.AI_QUOTA_SECRET,
      env.TURNSTILE_SECRET_KEY,
      env.SUPABASE_SECRET_KEY,
    ].includes(key)
  )
    return undefined;
  return key && /^[a-zA-Z0-9_-]{16,100}$/.test(key) ? key : undefined;
}
export function cloudAI(env: Settings) {
  const project = publicProject(env.SUPABASE_URL, env.SUPABASE_PUBLISHABLE_KEY);
  const { APP_ORIGIN: origin, GEMINI_API_KEY: key, AI_QUOTA_SECRET: guard } = env;
  if (
    !project ||
    env.SUPABASE_INVENTORY_ENABLED !== 'true' ||
    env.VERCEL_ENV !== 'production' ||
    env.CLOUD_AI_ENABLED !== 'true' ||
    !siteKey(env) ||
    !origin ||
    !/^https:\/\/[a-z0-9.-]+\.[a-z]{2,}$/.test(origin) ||
    !key ||
    !/^[!-~]{20,256}$/.test(key) ||
    !guard ||
    !/^[0-9a-f]{64}$/.test(guard)
  )
    return null;
  return { project, origin, key, guard };
}
