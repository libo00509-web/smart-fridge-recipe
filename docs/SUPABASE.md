# Stage 10.3 — anonymous inventory

The owner reports a Free project in Seoul. Local simulations and real database evidence are recorded separately. No Vercel deployment or live AI requests.

## Modes and consent

- HTTP (including the Mac development server) and native builds keep the local adapter. HTTPS reads same-origin GET /api/config. A static site with no endpoint (404) defaults to local unless cloud was previously selected. A failed configuration request or unavailable saved cloud mode offers explicit retry or local mode.
- Cloud inventory requires SUPABASE_INVENTORY_ENABLED=true and both SUPABASE_URL (standard HTTPS project URL) and SUPABASE_PUBLISHABLE_KEY (public sb_publishable format). The default is off. Configure only in an approved environment after the database gates. Never use database passwords, secret keys, service_role or a legacy JWT. Cloud recognition stays false and the loopback client rejects hosted origins.
- On first configured visit, choose anonymous cloud or device storage. On Home, use 재고 저장 방식 / 库存保存方式 to change. Switching remounts the inventory controller and clears the previous in-memory view. No local import, cloud export, automatic merge or background copying. Sample entries saved in cloud mode are real writes to that anonymous account.
- The SDK persists the browser session. Auth checks the server user on cloud open. A separate browser marker binds a previously loaded project and UID. Missing credentials with a known owner cannot silently create a replacement. A new browser, profile, device or cleared site data can lose access. Returning to local mode does not delete the cloud row or sign out. Use separate profiles on shared machines. Neither recovery nor cross-device synchronization is provided.

## Data and safety

[Migration](../supabase/migrations/202612150001_inventory_v2.sql) targets a fresh Supabase project. It runs in a single transaction and deliberately fails on conflicting object names. One row per auth.users UUID. Authenticated (including anonymous Auth) users can read their own three columns, insert their own first row and update only items and revision. No unauthenticated access or direct deletes. The invoker trigger runs in a non-exposed schema. No privileged API key is needed.

Store the V2 array in JSONB with stable IDs, optional expiry and quantity evidence. No photo blob or arbitrary extra property. Database limits include 500 entries, 512 KiB serialized JSONB text, 120-character names and 128-character item and basis IDs. The client additionally checks the semantic name-to-ID mapping on every read and save. Oversize or invalid data is rejected, never truncated. Calendar validation, catalog and unit lists must be kept aligned with the domain model.

New identities create an empty row only after a successful absent-row lookup. A missing previously observed row, invalid data or read failure does not launch the local reset flow. Conditional PATCH includes owner and prior revision. The trigger requires exactly one revision step. All cooking changes are one absolute snapshot. No upsert or automatic persistence retry. A lost reply triggers one readback. Only the exact next revision and validated contents count as success. Conflicts and unreadable outcomes block stale saves. Refresh and review the actual quantities before repeating an action. An unsaved draft stays in memory on failure but is lost on refresh. The client does not keep a second offline cloud cache.

## Acceptance gates

1. Passed locally — 72 Vitest cases across cloudInventory, storage, localization and webApp. Static SQL contract checks cover IDs, units and policy text only. Seven Chrome cases in cloud.spec.ts and webApp.spec.ts used the exported site with intercepted requests. They covered opt-in, synthetic local data isolation, session reuse, cooking, read failure, local fallback, Chinese conflict handling, lost sessions, mobile layout and local mocked recognition. A zero-row PostgREST response initially showed generic uncertainty. The client now recognizes PGRST116 and revision errors and the unchanged browser assertion passed.
2. Owner-confirmed migration, recorded 2026-12-16 KST. The owner confirmed SELECT 1, successful execution of Stage10_3_Supabase.sql and enabling anonymous sign-ins. Local script SHA-256 is `825986eef1d9b4e4738fb5f5b7dfb622ba75baa395861b8067eb91233dc8cd22`. No remote DDL was rerun or independently dumped.
3. Passed live, 2026-12-16 KST. Two isolated Chrome contexts used the local export with injected public configuration. Requests went to real Supabase Auth and PostgREST. Each signed up once, initialized one empty row and restored its session after reload. A saved three sample items in the app. B saved one estimated potato batch via the user API. All inventory queries were scoped to test identities. No unfiltered table reads.
   - Both directions returned zero rows for cross-user reads and updates. Cross-user inserts, ownership changes and deletes returned 403. A read without a user JWT returned 401. Both snapshots stayed unchanged. A skipped revision returned SQLSTATE 40001 (HTTP 500), and an extra item field returned 23514 (HTTP 400).
   - A cooking update committed before the response was intentionally dropped. Readback confirmed 150 g of tofu, one deduction, and zero affected rows on replay of the stale version. Two concurrent same-version API updates for B affected one and zero rows. The remaining estimated potato quantity was one. A forced read outage showed an error. Retry recovered the same revision and quantities. Both accounts and synthetic rows remain at revision 2. No tokens retained in this record.
4. Pending — Linux clean install and Sharp, Vercel HTTPS, iPhone Safari and standalone sessions, eligible classroom AI with server authorization, persistent limits and privacy review. Keep Free limits and a retention/cleanup plan for abandoned anonymous accounts. Complete MVP-47 before public deployment. Stage 10.4 adds a [mock-tested widget](CLOUD_RECOGNITION.md). Live enforcement is pending.

References: [Anonymous sign-ins](https://supabase.com/docs/guides/auth/auth-anonymous), [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security), [API keys](https://supabase.com/docs/guides/api/api-keys).

## Before public access

On 2026-12-16 the owner verified the project dashboard. The anonymous [signup limit](https://supabase.com/docs/guides/auth/rate-limits) is 30 per IP per hour. IP Address Forwarding and CAPTCHA protection are both off. No settings were changed. These are dashboard observations, not load-test results.

Public deployment is blocked until [CAPTCHA](https://supabase.com/docs/guides/auth/auth-captcha) is integrated, enabled and verified (MVP-47). Prefer Cloudflare Turnstile Free. Verify the configured client token flow before public access. Keep the secret in provider settings only. Plan retention for disposable accounts. Removing an Auth user cascades to the inventory row.
