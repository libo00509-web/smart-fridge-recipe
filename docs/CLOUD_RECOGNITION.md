# Stage 10.4 — restricted classroom recognition

Stage 10.4 prepared the service with AI disabled by default. Stage 10.5 deployed it on Vercel. The owner confirmed live phone recognition on 16 December 2026 and subsequently restored the standard limits. The enabled service still requires a valid classroom grant. [Post-class verification](POST_CLASS.md) recorded zero active grants and locks. The Mac service retains its separate loopback consent flow.

## Boundaries

- The browser probes the same-origin HTTPS /api/recognize without a photo only when configured and using cloud inventory. A failed probe leaves manual entry, samples and inventories usable. Each upload requires separate bilingual consent, a fresh session lookup, the cloud consent header and body flag. Results still require human review. No automatic retries or automatic inventory writes.
- Vercel Production only, exact APP_ORIGIN, POST, no redirects, no-store. The Node handler checks Supabase Auth /user, then a database RPC using the same user JWT and publishable key. The database derives auth.uid(), requires an anonymous account, a time-limited classroom grant and an independent server proof. No service role. Neither an origin header nor anonymous login proves eligibility. Applications must never log request headers, images, tokens, prompts or raw failures.
- RPC access by authenticated users is intentionally limited to a fixed operation set guarded by a 256-bit secret. Only its SHA-256 hash is stored in the private schema. A row lock serializes admission. Per UID 2/60 s and 10/UTC day, global 5/60 s and 40/UTC day, one 60 s lease with conditional release. Count reservations even on failure. Older entries are pruned on the next reservation after 24 hours. Idle records and expired grants need operator cleanup. Counts cover cloud reservations, not other consumers of the API project. Auth and access probes still consume platform requests. Monitor usage and restrict abusive traffic before public access.
- Cloud JSON cap 4,000,000 bytes including Base64, below the standard [Vercel limit](https://vercel.com/docs/functions/limitations). At most four images, 2 MiB each after processing, 2,800,000 binary bytes shared. Reduce quality or reject oversize input. Keep Sharp signature checks, pixel limits and metadata stripping. Provider 30 s, request 40 s, browser 45 s, Vercel 50 s. Cancellation cannot recall data already sent to Google.

## Operator checklist after separate approval

1. Verify [Google terms](https://ai.google.dev/gemini-api/terms), free project status, permitted region and use, eligible adults only and data review notice. Do not enable if eligibility is uncertain. Use non-sensitive photos. Check [Vercel Node](https://vercel.com/docs/functions/runtimes/node-js) 24.x, Linux npm ci with optional Sharp binaries, export and function imports in an isolated environment. Ensure no request/header logging. Keep previews without production secrets.
2. Register a free [Turnstile widget](https://developers.cloudflare.com/turnstile/get-started/client-side-rendering/) for the authorized hostname. Set only TURNSTILE_SITE_KEY on the config server. Install the matching secret only in [Supabase Auth CAPTCHA](https://supabase.com/docs/guides/auth/auth-captcha). Keep the widget script and frame origin allowed. The SDK sends options.captchaToken for a new anonymous signup. Supabase verifies it once. Existing sessions bypass signup. Verify success, rejection of absent/invalid tokens, expiry, reload and local cancellation before exposing the site. A site key alone does not enable enforcement. Preserve 30 signups/IP/hour and IP forwarding off.
3. Review and apply [the separate migration](../supabase/migrations/202612160001_recognition_limits.sql) once after Stage 10.3. Do not rerun the inventory migration. Keep fridge_private outside exposed schemas. Generate 32 random bytes privately. Put their 64 lowercase hex characters in Production AI_QUOTA_SECRET. Compute SHA-256 of the UTF-8 hex string locally, without newline. Only the digest goes to SQL. The owner must independently verify the exact classroom session UID in Auth, not infer it from signup order. Example placeholders for owner-only provisioning after approval:

```sql
insert into fridge_private.recognition_lock(guard_hash)
values (decode('<SHA256_HEX_DIGEST>', 'hex'));
insert into fridge_private.classroom_access(user_id,expires_at)
values ('<VERIFIED_AUTH_UID>'::uuid, now()+interval '30 minutes');
-- To revoke or before renewing an expired grant:
delete from fridge_private.classroom_access where user_id='<VERIFIED_AUTH_UID>'::uuid;
```

4. With a fake provider verify anonymous versus unapproved, revoked and expired access, direct RPC rejection without proof, concurrent reservations, stale release, limit windows, timeouts and header forwarding. Check Supabase API logging/redaction. Set SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY and SUPABASE_INVENTORY_ENABLED as in [inventory setup](SUPABASE.md). APP_ORIGIN is one canonical HTTPS origin without trailing slash. Keep GEMINI_API_KEY only on the Production server, never in Expo. Only after separate permission and successful safety checks enable CLOUD_AI_ENABLED=true. Refresh after approval. After the demo verify grant expiry and restore the standard limits. Changing the global flag requires separate owner approval. Phone Safari and standalone may have distinct anonymous sessions.

## Stage 10.4 local acceptance (historical)

The owner accepted Stage 10.4 on 2026-12-16 based on 108 distinct passing checks (98 Vitest and 10 intercepted Chrome cases). The local checkpoint reuses these results. Live CAPTCHA enforcement, the quota migration, database concurrency, Linux packaging, Vercel and phone acceptance remain open under MVP-47 and MVP-49. Keep cloud AI disabled.

## Evidence

Mac arm64 Node 24.11.1. Typecheck, lint and offline Web export passed. Direct Node entry import loaded Sharp and returned 503 disabled. Node module-type and Vitest configuration warnings remain. Targeted Vitest files cloudRecognition, webApp, cloudInventory, imageSecurity, recognition and localization passed (98 distinct checks). Intercepted Chrome cloud.spec.ts and webApp.spec.ts passed (10 distinct cases, including 320–430 px). A stale disabled-mode message was corrected and the cloud cases passed again without relaxing assertions. The mocked widget, SDK token handoff, permission probe, consent, denial, expiry, fallback and quota responses validate wiring only. No live SQL, Linux, Vercel, Cloudflare, iPhone or Gemini acceptance.
