// Public metadata only. Never send legacy JWTs, service keys or the environment object.
export default {
  fetch(request: Request) {
    if (request.method !== 'GET')
      return new Response(null, { status: 405, headers: { Allow: 'GET' } });
    const url = process.env.SUPABASE_URL ?? '';
    const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY ?? '';
    const supabase =
      /^https:\/\/[a-z0-9]+\.supabase\.co$/.test(url) &&
      /^sb_publishable_[a-zA-Z0-9_-]{16,128}$/.test(publishableKey)
        ? { url, publishableKey }
        : null;
    // Stage 10.2 has no cloud transport. Variables alone cannot enable it.
    return Response.json(
      { storage: 'local', cloudRecognition: false, supabase },
      {
        headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
      },
    );
  },
};
