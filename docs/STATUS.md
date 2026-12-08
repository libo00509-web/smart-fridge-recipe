# Current project status

Last updated: 2026-12-08 (Asia/Seoul). Session: Root Codex; no delegated agents.

## Stage 2 complete — stop here

Authorized scope: inventory entry/edit/display, practical units, quantity states, safe recipe matching, serving adjustments and deductions. Checkpoint parent remains `b6fc978`; the user authorized a local commit named `Implement inventory v2 workflows and recipe matching` after validation. Final commit ID and working-tree state must be read from Git. Original PRD and earlier Git history are preserved. No Stage 3 quantity AI, batch ingredient confirmation, bilingual UI, recipe expansion, dependency upgrades, paid service, live Gemini request, push or deployment was performed.

## Implemented

- Canonical v2 runtime and persistence now support all twelve units and confirmed/estimated/unknown quantities. Recommended units use stable ingredient/unit IDs; custom spelling and original v1 data survive. Unknown quantities use null, never zero; unit selection is optional for unknown stock.
- Matching distinguishes sufficient, insufficient, needs verification and unavailable. Only compatible confirmed stock is numerically combined. Allergy/diet/time/expiration rules remain active. Available-only excludes unresolved requirements; ordinary recommendations distinguish pending verification from definite missing ingredients.
- The existing fifteen recipes retain original metric expressions and have separately authored household expressions. They are selectable portion alternatives, never conversions. Serving changes scale the selected expression. Household package/utensil sizes require contextual user confirmation when no shared basis exists.
- Cooking requires resolving pending sufficiency checks. Confirmations apply only to the current recipe, servings, quantity mode and inventory, without upgrading estimated/unknown stock. Actual consumption/disposal supports numeric subtraction, keeping stock, explicitly recording unknown remainder, or explicit all-used removal. Estimates stay estimated; unknown stock is never subtracted arithmetically. Remaining balances are previewed; stale snapshots and overuse are rejected.
- AI continues returning names only with individual review. Existing sample/manual flows and visual style remain; functional controls were added without Figma/theme/asset changes.

See [Stage 2 implementation and manual steps](STAGE2.md), [inventory model](INVENTORY_V2.md), [architecture](ARCHITECTURE.md), and decision D-011 in [DECISIONS](DECISIONS.md).

## Verification

- `npm run typecheck`, `npm run lint`, `npm run build`: passed.
- `npm test`: **175 passed across six files**, including backend/provider mocks, quantity/unit rules, all four matching states, expiry/allergy/servings, metric regression parity, safe deductions and storage conflicts.
- `npm run test:e2e`: **19 passed**, including existing browser regressions and six new synthetic quantity/unit journeys. Exported web build used; provider calls mocked. No personal photos or saved personal inventory were opened.
- `npm run format:check` and `git diff --check`: passed. Final scan of 89 eligible project files and 15 exported web files found no exact local key/common secret-pattern matches; no project file exceeds 1 MiB. Six private/generated-path ignore probes passed. Scans do not prove absence of every possible secret format. Protected PRD, Stage 1 foundation, legacy catalog, provider/backend, theme/assets and dependency manifests match b6fc978.
- Ten Stage 2 browser scenarios are now user-confirmed passes (MAN-S2-01–10): all units/statuses, refresh persistence, household recommendations, estimate confirmation, cooking and deductions (eggs 4→2; approximate green onions 2→1.75), untouched tofu/unknown onions, and final refresh. Automated evidence remains separately attributed. Real devices, actual cooking portions and live AI quantity inference remain unverified.
- Checkpoint review: fresh format/type/lint/build checks passed, 175 unit/backend tests and 19 browser journeys passed. Initial sandbox local-port restrictions required approved outside-sandbox test reruns; no test/code changes were needed. Reviewed 26 Stage 2 paths (21 modified, five new), including the user acceptance record. Final staged scope and sensitive-information gates precede commit; Git log/status determine its outcome.
- Dependencies unchanged; no new audit performed. Previously recorded three moderate and one critical dependency advisories remain open under MVP-10. Existing Vite/terminal environment warnings are non-blocking.

## Handoff and remaining limitations

- Next action: after the authorized local checkpoint, stop and await a separately authorized task. Stage 3 or other feature development needs separate authorization. User manual browser acceptance is complete; see [MANUAL_TESTING](MANUAL_TESTING.md).
- Start with `npm run server` and `npm run web -- --port 8081`; manual-only Stage 2 checks do not require the recognition backend. Exported build alternative: `python3 -m http.server 8081 --bind 127.0.0.1 --directory dist`. Preserve existing listeners rather than starting duplicates. No new persistent server was started in this task. Existing Python PID 74865 on 127.0.0.1:8081 and Node PID 97591 on 127.0.0.1:8787 were preserved.
- Use a private browser window for synthetic tests; do not reset personal inventory. Original v1 snapshot remains preserved; newer writes use v2. Older clients do not merge later v2 changes.
- Household portions vary in size; no invented household-to-gram equivalence. Unknown stock cannot yield a precise shortfall or remainder. Contextual confirmations reset on relevant changes/reload.
- Snapshot guards detect observed stale writes; there is no atomic cross-tab/device transaction or synchronization guarantee.
- MVP-19/MVP-21/MVP-28 are completed for Stage 2. AI quantities (MVP-18), batch review (MVP-20), full localization, additional recipes/images, UI redesign, physical-device testing, installation and deployment remain later work. Original user-confirmed real-photo tests remain historical evidence in [MANUAL_TESTING](MANUAL_TESTING.md).

Final checkpoint candidate gate (2026-12-08): exact 26-file scope verified; candidate contents and 15 exported web files scanned without sensitive matches or oversized candidates. All sixteen private/generated ignore probes passed, root AGENTS.md remains tracked, protected files match b6fc978 and all four earlier checkpoints remain ancestors. Final staged blob equality/scan is required immediately before committing. No credentials, private configuration, user inventory export or generated build files are included.
