# Current project status

## Final course submission · 16 December 2026

**[Open Smart Fridge Recipe](https://smart-fridge-recipe.vercel.app)** · [Public repository](https://github.com/libo00509-web/smart-fridge-recipe) · Application baseline `f85dbec` on the sanitized history. The owner completed the classroom demonstration and a real phone Gemini test. [Evidence and scope](MANUAL_TESTING.md#stage-105-course-demonstration).

- **Stages 1–5** delivered inventory V2, household units, review and deductions, bilingual interaction and the illustrated recipe library. Stages 6–8 refined the interface, hardened recognition and improved matching, reaching 17 dishes and 276 recorded regression cases.
- **Stage 9** published the sanitized history. Stage 10.1 planned hosting. Stages 10.2–10.4 prepared Expo Web, anonymous Supabase inventory, restricted recognition and CAPTCHA. Stage 10.5 delivered the HTTPS app, cloud inventory and phone recognition. The owner confirmed the Vercel runtime setting, database migration, private RLS, CAPTCHA rejection and the grant and quota checks.
- **Deployment evidence.** The import fix shipped in `779b584`. Redacted diagnostics in `7053d90` confirmed configuration. The cleanup in `f85dbec` passed 19 targeted tests and type checking. GitHub reported a successful Vercel check and both the site and configuration responded. The exact production alias mapping was not independently verified.
- **Still open.** Timed first use, standalone iPhone installation, wider device coverage, intermittent icons and the last three moderate dependency findings. The phone test did not measure recognition accuracy. Keep manual correction and sample access available.
- **Post-class security completed.** On 16 December 2026 the owner confirmed the standard limit of 10 per user per UTC day, removal of the temporary exception, zero active grants and locks, and RLS enabled on all three private tables. [Seven production results](POST_CLASS.md). The cloud AI switch remains enabled and recognition still requires a temporary grant.
- **Course handoff.** Root Codex on `mobile/stage-10-2`. Only documentation and SQL reference files are included in the submission update. No app changes, server startup or production database operations during publication. Prettier and git diff --check passed. Verified 125 local references, including 21 section links, and 17 public HTTPS destinations. The two loopback links are local startup instructions. Keep the private local history separate.
- **Local verification.** Isolated PGlite using synthetic data passed the private RLS migration twice, restoration of a simulated daily exception, exact original function and permission comparison, repeated execution and unchanged rows. Simulated early execution, live grants, busy leases, unrelated changes and unexpected permissions stopped safely. The post-cutoff check used a past cutoff in memory. The read-only query detected the synthetic exception before restoration and the baseline afterward. No production SQL or application test suite ran.

## Historical development record

The following entries retain the evidence and outstanding work at each milestone. Later results above supersede earlier deployment status.

## Stage 10.5 — Vercel function imports, 2026-12-16

Root Codex on mobile/stage-10-2 from 8c775a1. Owner reports Production Ready, CAPTCHA and limits configured, AI off, but GET /api/config returns 500. In an isolated Mac arm64 copy, @vercel/node 41.0.0 with TypeScript 6.0.3 emitted .js files while both handlers still required .ts paths. Enabling rewriteRelativeImportExtensions corrected the emitted imports throughout both dependency chains. No changes to runtime code, secrets, RLS, CAPTCHA, quota or grants.

Node 24.11.1 loaded both packaged handlers. Synthetic GET config returned 200 with cloud storage and AI off, POST config 405, and recognition 503 DISABLED. npm run typecheck, npm run build and 51 targeted Vitest checks passed. A separate package trace included integrity-verified Linux x64 Sharp and libvips binaries. No Linux execution or live provider calls. No persistent server started. Publication and cloud checks followed this local run.

## Stage 10.5 — local deployment fix, 2026-12-16

Resolved in 8c775a1 on mobile/stage-10-2 from 050af91. First Vercel install failed with EUSAGE. Set Node 24.x and corrected Sharp and Rolldown WASM lock paths. Temporary npm 11.21.3 reproduced all three errors before repair and passed npm ci --dry-run --os=linux --cpu=x64 --libc=glibc afterward. This was a resolver simulation on macOS. Clean npm ci --offline, Sharp 0.35.6, npm run typecheck and npm run build passed on Mac arm64 with Node 24.11.1 and npm 11.6.2. No server started. The owner subsequently confirmed Production Ready. See the function loading issue above.

## Stage 10.4 — local preparation, 2026-12-16

Root Codex on mobile/stage-10-2 from 74d81f5. Owner accepted the local implementation and 108 targeted checks. Live cloud acceptance remains pending. No persistent servers started. Same-origin Node handler, classroom quota migration and Turnstile signup support prepared. AI defaults off. npm run typecheck, lint, format:check and build passed. [98 focused Vitest and 10 mocked Chrome cases](CLOUD_RECOGNITION.md) passed. No dependencies changed. Three previously reported moderate findings remain unassessed here. Await authorization for MVP-47 and MVP-49. Public deployment still blocked. No cloud changes or real AI.

## Stage 10.3 — real database checks, 2026-12-16

Root Codex on mobile/stage-10-2, local checkpoint based on b074d6c. Owner reported successful migration. Local web export with an injected public configuration and real Supabase Auth and database passed the [two-user checks](SUPABASE.md). Both anonymous test accounts and sample rows remain at revision 2. No personal inventory, elevated keys, Gemini calls, deployment or push. The owner confirmed 30 anonymous signups per IP per hour, IP Address Forwarding off and CAPTCHA off. No settings changed. Public deployment is blocked until MVP-47 is complete. Linux, Vercel, phone testing and restricted cloud AI remain open.

## Stage 10.3 — earlier local preparation

Root Codex on mobile/stage-10-2 from b074d6c. No servers started. Official Supabase JS 2.120.1, owner-only SQL migration, opt-in session restore and versioned saves with bilingual error handling. Manual and sample flows keep local storage available. No personal inventory used. Typecheck, lint, formatting, Web build, 72 focused Vitest and 7 intercepted Chrome cases passed. Dependency audit still reports three moderate findings. [Scope and release gates](SUPABASE.md). These local checks preceded the migration and separate live verification above.

## Stage 10.2 — local preparation, 2026-12-15

Root Codex · local checkpoint on `mobile/stage-10-2` from the published Stage 9 release `a5a2f43`. Keep private main separate. Expo web build, Vercel configuration, original app icons, safe areas and a public config handler are prepared. Typecheck, lint, formatting, 29 targeted Vitest and 5 Chrome cases passed (34 total). The [user approved the enlarged icon](MANUAL_TESTING.md#stage-102-icon-acceptance). The separate maskable icon, dimensions, manifest, Apple link and final export passed focused checks. The 37-file export passed the credential scan. No Linux environment found. No services started by this stage. No hosting, cloud credentials, true phone AI or installation verified. See [build evidence and next steps](WEB_APP.md). Next, after separate authorization, implement anonymous inventory and RLS. Earlier checkpoint IDs below reflect the original development record.

## Earlier milestones

2026-12-15 (Asia/Seoul) — Root Codex. Stage 8 recommendations [accepted by the user](MANUAL_TESTING.md#stage-8-real-use-follow-up) on main over 8d56c4e. No live Gemini call, personal inventory access, dependency changes, deployment or push.

## Stage 8 real-use fixes

- MAN-S8-01–03 passed. Strict g/ml mode explained the unit mismatch. Household mode returned both new dishes with no additional purchases needed. Images, details, amounts and steps were verified. The revised AI prompt still needs separate real-photo verification. The three-minute first-use check remains open.
- Changes cover recommendation relevance and bilingual guidance, AI prompt and correction review, two local illustrations and recipes, tests and documentation. See D-019 and [comparison](MANUAL_TESTING.md#stage-8-real-use-follow-up). Existing 15 recipe definitions, IDs, household portions, step translations and illustration bytes checked against 8d56c4e. Current total 17.
- npm run typecheck, npm run lint, npm run format:check, npm run build, npm test (237/237 in 11 files) and npm run test:e2e (39/39 Chrome journeys) passed. Isolated data and mocked recognition. The non-blocking Vitest loader warning remains. Real look-alike accuracy is unverified.
- Static frontend on 127.0.0.1:8081 uses dist. The existing loopback backend was not restarted. Restart via npm run server before any separately authorized live prompt check. Stage 7 security limits and unresolved risks remain. The current gallery was regenerated with Feather Icons in Stage 9.

## Stage 7 acceptance

2026-12-15 (Asia/Seoul) — Root Codex. Stage 7 [accepted for the local Mac classroom demo](MANUAL_TESTING.md#stage-7-local-security-acceptance) on main over 25b6e20. Owner confirmed the service-account binding, Gemini-only API restriction and free tier. Publication and mobile deployment remain separate decisions. No live calls, account changes, deployment, history rewrites or push. [Stage 6 visual acceptance](MANUAL_TESTING.md#stage-6-visual-review) retained.

## Stage 7 targeted hardening

- [Audit, fixes and residual risk](SECURITY.md). Both npm audits went from 1 critical and 3 moderate to 3 moderate only. Two lock entries changed. Image handling, frontend startup scripts, tests and docs updated. No UI, recipe or inventory rule changes.
- npm run typecheck, npm run lint, npm run format:check, npm run build, npm test (230/230) and npm run test:e2e (37/37) passed. Isolated offline iOS/Android JS exports inspected, no device install. Existing Vitest native config loader warning.
- Existing static server on 127.0.0.1:8081 serves dist. The owner restarted the hardened backend (`npm run server`) and reported `configured`. The listener was verified on 127.0.0.1:8787. A non-blocking Node.js module-type warning remains. No live authentication or recognition was verified. Regression tests used isolated mock servers.

## Final styling pass

D-017 supersedes the initial palette. Rechecked type, lint, formatting, web build and all 37 browser journeys. Reused the previous 221 unit/backend results. The repeated four-width bilingual check found no horizontal text overflow across 64 states and no failures among 456 SVG observations. Chrome computed the expected first-choice heading family in both locales. Primary button text contrast 8.75:1, expiry badge 5.22:1. Updated all 12 gallery images. At closeout the desktop styling report matched the recorded checks. Verified all 12 linked 780 × 1688 screenshots contain the final cream background. Only acceptance documentation changed after verification, so no repeat application tests. Other device font rendering remains unverified.

## Initial Stage 6 verification

- npm run typecheck, npm run lint, npm run format:check and npm run build passed. npm test passed 221 cases. npm run test:e2e passed 37 Chrome journeys on the final export, including forced SVG failure and small-screen result positioning. Providers mocked. Existing Vite loader warning remains.
- Initial gallery fallback regression followed preloading tofu-leek on Home before the test intercepted the image. Home now previews the first sample recommendation (egg-leek) and cucumber-tofu. Original assertions retained.
- Chrome 159.0.8154.59, touch emulation, Korean and Simplified Chinese at 320×568, 360×800, 390×844 and 430×932. Eight screens per locale and size, 64 states. No text bounds outside the viewport or horizontal text overflow detected. Compact home tile adjusted after visual review. Final run including three reloads per width observed 456 rendered SVG instances with no failed SVG requests or blank instances. Earlier run counted one failed request with no blank instance. Cause unknown.
- Original gallery (omitted from the public history) captured from the local export with isolated sample storage and only same-origin GET traffic. The photo preview uses an existing recipe illustration. Physical devices remain unverified.
- Existing services observed on loopback only. Frontend `python3 -m http.server 8081 --bind 127.0.0.1 --directory dist` and optional recognition backend on 8787 (see [class guide](CLASS_DEMO.md)). No restart needed.

## Stage 5 verification

- See D-015 and MVP-37. Home opens a bilingual library with no stock required. Seven Chinese-style dishes, seven Korean-style dishes and one general dish under All. The shared diet predicate enforces allergy and avoidance settings. Returning from details retains category. Library cooking requires sufficient and verified stock. Recommendation and deduction paths retain their prior rules.
- All 15 original recipes and authored portions preserved. [Local AI illustrations](../assets/recipes/manifest.json) total 1,348,400 bytes, 800 × 600 WebP each. Visually inspected all 15 and Chinese library/detail screenshots. No stock photos or private photos used.
- npm run typecheck, npm run lint, npm run format:check and npm run build passed. npm test passed 221 tests in nine files. npm run test:e2e passed 35 Chrome journeys on the final export. Six new tests cover catalog/asset completeness, category browsing, dietary exclusions, image fallback, navigation and unchanged stock. Existing 250 tests retained. AI mocked throughout. Existing Vite loader and terminal color warnings remain.
- Stage 4 user acceptance MAN-S4-01–05 and Stage 3 evidence remain historical. The user confirmed all six [Stage 5 classroom checks](MANUAL_TESTING.md#stage-5-classroom-acceptance).

## Stage 5 checkpoint review

- Reviewed the same 34 paths against 95095e9. The 13 modified files and 21 new files comprise six documents, ten application files, two test files, 15 original AI illustrations and one provenance manifest.
- Only MANUAL_TESTING, STATUS and TASKS changed during acceptance recording. The non-document digest matched the verified build session, so the 221 unit/backend and 35 browser passes were reused without rerunning tests. The PRD matches dd6e4e7 byte for byte. All seven previous commits remain in history.
- Exact local key and common credential scans found zero matches across 122 eligible project files and 30 web export files. All 27 ignore probes passed. No tracked ignored files, personal inventory exports, test photos or generated build files in scope. Pattern scans cannot rule out every possible secret.
- The approved 34 files were committed locally as `f60bd07`. The tree was clean immediately after that commit. The subsequent documentation refresh was committed as `2cfa817`. No remote refresh or push.
- The current guide uses a portable home-relative path. Earlier commits still include a local path and existing author metadata. Review publication privacy and rescan all outgoing commits before any separately authorized push. No history or email edits.

## Open work at the earlier checkpoint

1. **MVP-08** — The demo guide is ready. Record a first-time user's actual photo-to-recipe duration against the approximate three-minute PRD goal. Separate a real run from a sample rehearsal. No previous request authorization remains.
2. **MVP-24 (required)** — Finish the Vercel, Supabase and Safari home-screen gates in [Stage 10](WEB_APP.md). No installation or deployment yet. MVP-09 physical iOS/Android checks, permissions, storage and recognition transport are unverified. A phone cannot use the Mac service through its own loopback address.
3. **MVP-10** — Before mobile deployment, reassess the locked dependency tree against current advisories and the actual OS, build, CI and runtime paths. Review compatible fixes and verify changes separately. Historical findings include [Windows cross-spawn 7.0.6](https://github.com/advisories/GHSA-ghv9-86vm-4v8m) and [minimatch 10.2.6 under Expo fingerprint](https://github.com/isaacs/minimatch/security/advisories/GHSA-g3hv-75wg-m249). Mac browser acceptance does not clear those findings.

## Risks at the earlier checkpoint

- D-013 and MVP-32 remain unchanged. Stage 3 core and safety passed, live counts partially passed. A potato on cabbage was marked overlapping and left unknown. Possible conservative overlap, wider count coverage and real specialized household units remain open. Both authorized live calls were used in Stage 3.
- MVP-10 review completed. Residual risk tracked for MVP-24. Historical dependency audit reported three moderate issues and one critical issue including cross-spawn 7.0.6. See the newer Stage 7 audit above. MVP-13 has a fallback but no verified root cause. MVP-12 passed visual acceptance. Further menu expansion is outside the accepted classroom scope.
