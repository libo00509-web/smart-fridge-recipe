# Current project status

2026-12-15 (Asia/Seoul) — Root Codex. The accepted browser MVP is on `main` at `f60bd07`, the Stage 5 local checkpoint. The phone home-screen version and timed first-use acceptance remain outstanding. This follow-up changes documentation and screenshots only. No staging, commit, push, deployment, live request or dependency change.

## Classroom handoff

Use the [Chinese demonstration card](CLASS_DEMO.md) for exact commands and timing. The existing static frontend on 127.0.0.1:8081 serves the verified export. The loopback backend on 127.0.0.1:8787 is needed only for separately authorized recognition. Both ports were listening at handoff. No services were started or restarted.

Nine original screenshots (omitted from the public history) were captured from the final export in isolated Chrome with empty or built-in sample stock. The browser permitted only local frontend GET requests. The gallery illustrates the UI and does not establish a new live or timed result. The app and test sources are unchanged. The following checks are reused from Stage 5.

## Stage 5 verification

- See D-015 and MVP-37. Home opens a bilingual library with no stock required. Seven Chinese-style dishes, seven Korean-style dishes and one general dish under All. The shared diet predicate enforces allergy and avoidance settings. Returning from details retains category. Library cooking requires sufficient and verified stock. Recommendation and deduction paths retain their prior rules.
- All 15 original recipes and authored portions preserved. [Local AI illustrations](../assets/recipes/manifest.json) total 1,348,400 bytes, 800 × 600 WebP each. Visually inspected all 15 and Chinese library/detail screenshots. No stock photos or private photos used.
- npm run typecheck, npm run lint, npm run format:check and npm run build passed. npm test passed 221 tests in nine files. npm run test:e2e passed 35 Chrome journeys on the final export. Six new tests cover catalog/asset completeness, category browsing, dietary exclusions, image fallback, navigation and unchanged stock. Existing 250 tests retained. AI mocked throughout. Existing Vite loader and terminal color warnings remain.
- Stage 4 user acceptance MAN-S4-01–05 and Stage 3 evidence remain historical. The user confirmed all six [Stage 5 classroom checks](MANUAL_TESTING.md#stage-5-classroom-acceptance).

## Stage 5 checkpoint review

- Reviewed the same 34 paths against 95095e9. The 13 modified files and 21 new files comprise six documents, ten application files, two test files, 15 original AI illustrations and one provenance manifest.
- Only MANUAL_TESTING, STATUS and TASKS changed during acceptance recording. The non-document digest matched the verified build session, so the 221 unit/backend and 35 browser passes were reused without rerunning tests. The PRD matches dd6e4e7 byte for byte. All seven previous commits remain in history.
- Exact local key and common credential scans found zero matches across 122 eligible project files and 30 web export files. All 27 ignore probes passed. No tracked ignored files, personal inventory exports, test photos or generated build files in scope. Pattern scans cannot rule out every possible secret.
- The approved 34 files were committed locally as `f60bd07`. The tree was clean immediately after that commit. This documentation refresh remains uncommitted. The local remote-tracking reference is `dd6e4e7` (seven local commits ahead at review). No remote refresh or push.
- The current guide uses a portable home-relative path. Earlier commits still include a local path and existing author metadata. Review publication privacy and rescan all outgoing commits before any separately authorized push. No history or email edits.

## Open work

1. **MVP-08** — The demo guide is ready. Record a first-time user's actual photo-to-recipe duration against the approximate three-minute PRD goal. Separate a real run from a sample rehearsal. No previous request authorization remains.
2. **MVP-24 (required)** — Obtain the professor's phone home-screen requirements before deciding the implementation. No installation or deployment yet. MVP-09 physical iOS/Android checks, permissions, storage and recognition transport are unverified. A phone cannot use the Mac service through its own loopback address.
3. **MVP-10** — Before mobile deployment, reassess the locked dependency tree against current advisories and the actual OS, build, CI and runtime paths. Review compatible fixes and verify changes separately. Historical findings include [Windows cross-spawn 7.0.6](https://github.com/advisories/GHSA-ghv9-86vm-4v8m) and [minimatch 10.2.6 under Expo fingerprint](https://github.com/isaacs/minimatch/security/advisories/GHSA-g3hv-75wg-m249). Mac browser acceptance does not clear those findings.

## Open risks

- D-013 and MVP-32 remain unchanged. Stage 3 core and safety passed, live counts partially passed. A potato on cabbage was marked overlapping and left unknown. Possible conservative overlap, wider count coverage and real specialized household units remain open. Both authorized live calls were used in Stage 3.
- MVP-10 remains open. Historical dependency audit reported three moderate issues and one critical issue including cross-spawn 7.0.6. No fresh online audit or upgrades. Intermittent icons (MVP-13) and broader UX work (MVP-12) remain unresolved. Further menu expansion is outside the accepted classroom scope.
