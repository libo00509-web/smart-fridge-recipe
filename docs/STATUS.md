# Current project status

2026-12-14 (Asia/Seoul) — Root Codex. Stage 4 implementation, automated checks and user browser acceptance complete on main, based on e2f31b3. Changes remain unstaged and uncommitted. No push, deployment, dependency change or live API call.

## Stage 4 verification

- [MVP-23/35 scope](NEXT_PHASE_REQUIREMENTS.md#stage-4) and D-014 cover Korean-default language persistence, bilingual entry and presentation, 12 units, 15 recipes and inventory invariance. Original PRD, recipe rules, inventory storage and recognition protocol remain unchanged.
- Rebuilt web export with npm run build. The browser previously rendered a selected allergy without aria-checked. Added that attribute alongside native accessibilityState. The original npm run test:e2e -- tests/e2e/localization.spec.ts:193 passed individually, including retained serving sufficiency, allergy selection and exclusion of the egg recipe. No assertion changes.
- npm run typecheck, npm run lint and npm run format:check passed after task-board formatting. npm test passed 218 tests in eight files including 20 localization tests. npm run test:e2e passed 32 journeys including nine bilingual journeys on Chrome at 390 × 844. Mocked AI and isolated stock only. The targeted case is included in the 32. Existing Vite loader and terminal color warnings remain.
- User confirmed [MAN-S4-01–05](MANUAL_TESTING.md#stage-4-bilingual-acceptance). Sample quantities, review state and expiry dates were consistent. Physical-device verification remains open. Existing local commands are python3 -m http.server 8081 --bind 127.0.0.1 --directory dist and npm run server on 8787. The sample review only needs the frontend. No persistent server was added.

## Checkpoint review

- Reviewed 29 paths against e2f31b3 (21 modified, eight new). Six docs, 21 application files and two localization suites. No new photo, personal inventory export, private configuration, generated output or dependency change in scope.
- This acceptance update touched only MANUAL_TESTING, STATUS and TASKS. No source or test file was newer than the tested export. Reused the 250 passes above without another full run.
- Checked 27 ignored paths and found no tracked ignored files. Exact local key and common credential patterns had zero matches across 101 eligible project files and 15 web export files. Pattern checks cannot guarantee detection of every secret.
- Await explicit user approval before staging or committing. Recheck paths and sensitive content before the proposed local commit `Add Korean and Simplified Chinese support and verify inventory consistency`. No push or next-phase work authorized.

## Open risks

- D-013 and MVP-32 remain unchanged. Stage 3 core and safety passed, live counts partially passed. A potato on cabbage was marked overlapping and left unknown. Possible conservative overlap, wider count coverage and real specialized household units remain open. Both authorized live calls were used in Stage 3.
- MVP-10 remains open. Historical dependency audit reported three moderate issues and one critical issue including cross-spawn 7.0.6. No fresh online audit or upgrades. Physical-device testing, intermittent icons, recipe images, menu expansion, redesign and final installation/deployment remain separate work.
