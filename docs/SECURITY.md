# Stage 7 security record

2026-12-15 · baseline 25b6e20 · macOS arm64 · Node 24.11.1 · npm 11.6.2

## Audit and scope

Both `npm audit` and `npm audit --omit=dev` reported one critical and three moderate findings before, three moderate after. Both still exit nonzero. Counts include transitive parent packages. They do not represent separate reachable web endpoints.

- All consumers allow ^7.0.6. Updated cross-spawn 7.0.6 to 7.1.1 to cover Windows [batch](https://github.com/advisories/GHSA-ghv9-86vm-4v8m), [argument](https://github.com/advisories/GHSA-m6qr-m48x-3xhh) and [command](https://github.com/advisories/GHSA-w3gc-668g-rf8f) injection advisories.
- The ESLint parser's typescript-estree 8.74.0 accepts ^11.0.1. Updated its minimatch 11.0.9 to 11.0.10 for the [matcher cache advisory](https://github.com/advisories/GHSA-3924-r96c-gp9w).
- Expo 58.0.26 → @expo/fingerprint 0.21.10 → minimatch 10.2.6 accounts for the three remaining moderate results. The ^10.2.6 range cannot take the fixes for [glob amplification](https://github.com/advisories/GHSA-g3hv-75wg-m249) and [escaping](https://github.com/advisories/GHSA-c859-jr93-m5j4). Use trusted build inputs only, especially ignore patterns and CI configuration. No photo or inventory input path to this build tool identified. Recheck upstream before mobile builds. No forced overrides or Expo downgrade.

Only two package entries differ in the lockfile. A temporary offline install with scripts disabled succeeded. Restored a missing optional Sharp WASM runtime 1.11.3 from that installation to local node_modules. Both installed trees passed npm ls --all. npm ls --all --package-lock-only separately reports unresolved optional WASM references for Rolldown and @napi-rs/wasm-runtime (@emnapi/core and runtime). The baseline lock also lacks those references. The offline install warned about peers. No cross-platform install claim. Keep this separate from the audit findings.

## Controls and evidence

- See [image checks and consent](RECOGNITION.md). Picker metadata and browser/native decoding can consume memory before app checks. Cancellation is cooperative. No guarantee of immediate interruption or secure memory erasure. Host, origin, request bounds, timeouts and per-process quotas remain. Keep the service on loopback.
- Use npm scripts on macOS. The shared launcher removes both Gemini variable names and sets [Expo environment controls](https://docs.expo.dev/guides/environment-variables/). Keep .env.local server-only. Do not use client variables, public app config or mobile build secrets for this key.
- Web export (30 files), temporary offline iOS and Android JavaScript exports (29 files each, no bytecode) had no current key or provider key markers. Native exports also excluded injected dummy markers. No APK, IPA or cloud build verified. Temporary native exports removed. 230 Vitest and 37 mocked Chrome cases passed, including nine new security tests. No live AI.
- The prior ten-commit scan found personal email metadata and older local paths. Preserve history until a publication decision. No credentials or private photos identified by that scan. Local inventory remains unencrypted and origin-scoped on web.

## Mac classroom acceptance

[MAN-S7-01/02](MANUAL_TESTING.md#stage-7-local-security-acceptance) passed on 2026-12-15. Owner verified the service-account binding and Gemini-only restriction on the free project without changing permissions or billing. The updated local service started successfully. No live recognition or authentication was tested. The following checks are for future configuration changes or deployment.

## Owner and deployment checks

1. In [AI Studio](https://aistudio.google.com/api-keys), verify the existing project and key type privately. [Authorization keys](https://ai.google.dev/gemini-api/docs/api-key) are restricted by default. If already restricted to Generative Language API only, leave it unchanged.
2. If needed, review [Cloud Credentials](https://console.cloud.google.com/apis/credentials) in the same project. For a dedicated standard key select API restrictions, Restrict key, Generative Language API only, Save. Check other consumers before changing a shared key. Do not enable billing. Browser referrers and mobile identifiers do not match a Node backend. Consider IP restrictions only with stable public outbound IPs.
3. Before mobile use, verify provider restrictions and billing, review updated advisories, exclude all secrets from source uploads, and rescan actual release artifacts. If networked recognition is required, use a separate HTTPS backend with authentication, per-user limits and durable quota enforcement. Never expose the Mac listener. Native transport is still disabled. Device tests, the required home-screen deliverable and publication privacy approval remain open.
