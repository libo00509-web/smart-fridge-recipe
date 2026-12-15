export type PublicProject = { url: string; publishableKey: string };
export function publicProject(url: unknown, publishableKey: unknown): PublicProject | null {
  return typeof url === 'string' &&
    /^https:\/\/[a-z0-9]+\.supabase\.co$/.test(url) &&
    typeof publishableKey === 'string' &&
    /^sb_publishable_[a-zA-Z0-9_-]{16,128}$/.test(publishableKey)
    ? { url, publishableKey }
    : null;
}
