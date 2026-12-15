# Current project status

2026-12-15 (Asia/Seoul) — Root Codex. Stage 5 classroom scope implemented, automatically verified and accepted by the user on main, based on 95095e9. All changes are unstaged. No commit, push, deployment, new paid API, Gemini call or dependency change.

## Stage 5 verification

- See D-015 and MVP-37. Home opens a bilingual library with no stock required. Seven Chinese-style dishes, seven Korean-style dishes and one general dish under All. The shared diet predicate enforces allergy and avoidance settings. Returning from details retains category. Library cooking requires sufficient and verified stock. Recommendation and deduction paths retain their prior rules.
- All 15 original recipes and authored portions preserved. [Local AI illustrations](../assets/recipes/manifest.json) total 1,348,400 bytes, 800 × 600 WebP each. Visually inspected all 15 and Chinese library/detail screenshots. No stock photos or private photos used.
- npm run typecheck, npm run lint, npm run format:check and npm run build passed. npm test passed 221 tests in nine files. npm run test:e2e passed 35 Chrome journeys on the final export. Six new tests cover catalog/asset completeness, category browsing, dietary exclusions, image fallback, navigation and unchanged stock. Existing 250 tests retained. AI mocked throughout. Existing Vite loader and terminal color warnings remain.
- Stage 4 user acceptance MAN-S4-01–05 and Stage 3 evidence remain historical. The user confirmed all six [Stage 5 classroom checks](MANUAL_TESTING.md#stage-5-classroom-acceptance). Existing frontend uses python3 -m http.server 8081 --bind 127.0.0.1 --directory dist. The existing npm run server on 8787 is unnecessary for this demonstration. No new persistent services.

## Stage 5 checkpoint review

- Reviewed the same 34 paths against 95095e9. The 13 modified files and 21 new files comprise six documents, ten application files, two test files, 15 original AI illustrations and one provenance manifest.
- Only MANUAL_TESTING, STATUS and TASKS changed during acceptance recording. The non-document digest matched the verified build session, so the 221 unit/backend and 35 browser passes were reused without rerunning tests. The PRD matches dd6e4e7 byte for byte. All seven previous commits remain in history.
- Exact local key and common credential scans found zero matches across 122 eligible project files and 30 web export files. All 27 ignore probes passed. No tracked ignored files, personal inventory exports, test photos or generated build files in scope. Pattern scans cannot rule out every possible secret.
- Await explicit approval before staging or committing. Recheck the same paths and staged content at that time. No push authorized.

## Open risks

- D-013 and MVP-32 remain unchanged. Stage 3 core and safety passed, live counts partially passed. A potato on cabbage was marked overlapping and left unknown. Possible conservative overlap, wider count coverage and real specialized household units remain open. Both authorized live calls were used in Stage 3.
- MVP-10 remains open. Historical dependency audit reported three moderate issues and one critical issue including cross-spawn 7.0.6. No fresh online audit or upgrades. Physical-device testing, intermittent icons, deferred menu expansion, redesign and final installation/deployment remain separate work.
