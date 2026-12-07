# Current project status

Last updated: 2026-12-07 (Asia/Seoul). Outgoing session: Root Codex; no delegated agents.

## Current scope — Stage 1 complete, local checkpoint authorized

The user authorized Stage 1 only: quantity states, practical unit IDs, ingredient IDs/recommendations, custom-name preservation and backward-compatible v1→v2 migration. Canonical model/storage and strict adapters are implemented. Do not start Stage 2, AI numeric recognition, batch review, full localization, recipe expansion, UI/Figma redesign, mobile installation or deployment without further authorization. No real Gemini requests, paid services, Stage 2 work or pushes. The user has now authorized the local commit `Add inventory v2 quantity and unit foundation` after the checkpoint checks below.

Checkpoint parent/baseline is `45e35e4 Add real AI ingredient recognition and validation` on main; `f627a2b` and `dd6e4e7` remain ancestors. Original PRD.md is unchanged. Git history/status and the final report determine the new checkpoint ID and clean-tree outcome; this pre-commit snapshot does not embed its own future hash.

## Implemented foundation

- `domain/units.ts`: twelve stable unit IDs for 개/모/대/봉/팩/줌/조각/컵/큰술/작은술/g/ml. No implicit conversions. Household size/package/utensil compatibility requires an agreed common basis; basis metadata does not create a gram conversion.
- `domain/ingredients.ts`: stable known ingredient IDs and type-specific recommended units. Custom identities are deterministic for normalized names while exact original spelling is retained separately. Known aliases share identity; distinct varieties are not silently substituted. No language switch or Chinese UI implemented.
- `domain/quantities.ts`: confirmed/estimated/unknown with strict finite-positive numeric validation, unknown null values and explicit source. Estimates remain estimates; legacy confirmed means previously recorded, not measured again. Comparison helpers return unresolved reasons rather than guessed quantities.
- `domain/inventoryV2.ts`: strict schema, unique batch IDs, original names/dates/amounts, stable identity and quantity metadata; rejects ID/name inconsistencies and unrecognized fields instead of silently dropping data.
- Storage now prefers `smart-fridge.inventory.v2`. Only absent v2 triggers migration from v1; empty v2 is authoritative and corrupt v2 raises an error. Original v1 bytes are never written/deleted. Source-change checks, verified read-back and per-instance serialization prevent repeated imports and surface read/write failures. No cross-tab/device transaction or reverse migration is claimed.
- Current UI/business logic still uses the legacy confirmed 개/g/ml adapter. Unknown/estimated/household records are supported in the v2 API but intentionally not exposed in this stage's UI. Legacy loads/saves fail closed on unsupported rich rows, including empty-list saves, rather than erase/coerce them. Unchanged custom spelling/identity/provenance survive legacy edits.
- Existing explicit recovery reset now writes empty v2 via a separate path, preserving original v1. LoadingScreen/controller changes are reset plumbing only: same visible text, controls and flow.
- `domain/inventory.ts`, curated recipe catalog/matching/deductions, recognition provider/client, UI styling, assets, package/lockfile and PRD remain unchanged. AI still recognizes names only; quantity suggestions/batch confirmation are not implemented.

See [inventory v2 guide](INVENTORY_V2.md), [architecture](ARCHITECTURE.md) and D-010 in [DECISIONS](DECISIONS.md).

## Verification — this Stage 1 task

- `npm run typecheck`: passed.
- `npm run lint`: passed, no lint warnings after removing an unused test-only import.
- `npm run format:check`: passed.
- `npm test`: **134 passed across five files**. All provider calls mocked. New foundation/storage checks cover all twelve units, quantity states/fractions/invalid values, no guessed conversions, basis rules, aliases/custom text, batch/ID/date validation, strict legacy projection, original v1 bytes, authoritative v2, corruption, repeated/concurrent loads, read/write/read-back failures, source changes, queued saves and explicit reset. Existing domain/recognition regressions passed.
- `npm run build`: passed; regenerated ignored `dist/` includes the v2 adapter. No Expo dotenv loading or new dependencies.
- `npm run test:e2e`: **13 passed**, including all ten previous journeys plus v1 migration/edit/repeated refresh, corrupt-v2 recovery preserving v1, and unsupported-rich-data preservation. Synthetic isolated browser data only; no personal inventory opened or modified by tools/tests. Gemini responses mocked.
- Initial full test run hit the existing sandbox restriction on HTTP port binding; approved outside-sandbox reruns passed. Early test-fixture TypeScript narrowing errors were corrected, not suppressed. Existing Vite future config-loader and NO_COLOR/FORCE_COLOR warnings remain non-blocking.
- No fresh live AI or dependency audit was performed. Historical audit at checkpoint reported 3 moderate and 1 critical dependency findings; MVP-10 remains open. Dependencies are unchanged, not claimed fixed.
- Final documentation checks passed: all 27 relative links resolve and git diff --check is clean. Integrity comparison verified 67 protected tracked files unchanged, including original PRD, legacy domain/recipes, recognition backend/client, UI styles/assets and package manifests. Candidate/web-build exact-key/common-secret scan found no matches without printing values. Git remains main at 45e35e4 with 11 modified and six new project files, all unstaged; no commit/push or local private/agent-file edits.

## Stage 1 checkpoint review — 2026-12-07

- Reviewed exact scope: 17 paths, comprising 11 modified tracked files and six new Stage 1 files; no unexpected paths or files above 1 MiB. Includes foundation, strict adapters, synthetic/mock tests, requirements/architecture/decisions and verification records. No Stage 2 feature, private inventory dump or personal photo is included.
- Fresh format/type/lint checks and all 134 unit/backend tests passed. Browser (13 passed) and build evidence above is from the completed Stage 1 implementation, not rerun for this checkpoint-only task. Implementation bytes are unchanged during this review; only STATUS/TASKS are updated for handoff. No live provider requests or dependency changes/audit performed.
- Seventeen ignore probes passed for environment/private/agent/cache/build/report paths. `.env.local` remains ignored/untracked. Exact-key/common-secret/private-path scan covered all 84 eligible project files and 15 exported web files, with zero matches and no secret output. Secret-pattern scans are not proof against every possible format.
- Compared all 67 protected tracked files with 45e35e4: unchanged, including original PRD, legacy inventory/recipes, AI backend/client, styles/assets, package manifests and lockfile. Previous checkpoints/history preserved. Existing dependency advisories remain open as described above; no new dependency or blocking security issue identified in this review.
- Final staged-path/blob equality and secret scan are required before the authorized commit. No generated output, .env.local, keys, user inventory, private configuration or local agent files may enter Git. Only the exact paths below are authorized; the outcome is authoritative in Git log/status. No push or Stage 2 work.

```text
README.md
docs/ARCHITECTURE.md
docs/DECISIONS.md
docs/INVENTORY_V2.md
docs/NEXT_PHASE_REQUIREMENTS.md
docs/STATUS.md
docs/TASKS.md
src/domain/ingredients.ts
src/domain/inventoryV2.ts
src/domain/quantities.ts
src/domain/units.ts
src/screens/LoadingScreen.tsx
src/state/useFridge.ts
src/storage/inventoryStorage.ts
tests/e2e/journey.spec.ts
tests/quantityFoundation.test.ts
tests/storage.test.ts
```

## Earlier evidence retained

The checkpoint's 64 automated tests/10 browser checks and the user-reported MAN-AI-01–06 passes remain historical evidence in [MANUAL_TESTING](MANUAL_TESTING.md). User verified real food uploads, multiple Korean names, manual quantities/units, optional dates, inventory saves and refresh persistence. This is not proof of new quantity AI, new-unit UI or physical devices. The Stage 1 checks above are new agent-run mock/synthetic regressions, not a rerun of personal photos.

## Handoff and limitations

- Startup commands remain `npm run server` plus `npm run web -- --port 8081`, or build plus `python3 -m http.server 8081 --bind 127.0.0.1 --directory dist`. Do not restart an already running server on the same port; existing processes are preserved. Final listener check observed existing Python PID 74865 on 127.0.0.1:8081 and Node PID 97591 on 127.0.0.1:8787, both preserved. Original command lines were not re-read; reproduction commands are listed here. No new persistent server was started by this task.
- The authorized checkpoint scope contains four new domain modules, storage/reset adapters, unit/browser tests, and relevant documentation; actual commit and working-tree state are determined by Git history/status. Stage 1 changes the storage schema when users run the updated app, not their visible measurement choices. First-time users write only v2; users with v1 retain their original snapshot.
- The current UI cannot display/edit estimated, unknown or household-unit v2 records yet. Do not manually import such rows into personal storage expecting new controls. The existing recovery screen is the fail-closed protection; explicit reset can discard current v2 by user choice.
- Concurrent old/new app clients are not synchronized. After migration, v1 edits are not re-imported; rolling back to 45e35e4 reads its preserved v1 snapshot, not newer v2 changes. Keep v2 if considering recovery; no automatic rollback/merge.
- Recommended next step, after separate authorization: Stage 2 model-aware inventory/unit entry, recipe compatibility/serving/deduction behavior and reviewed household recipe expressions. AI quantity inference and batch review remain later steps. Do not expose richer records to the legacy numeric-only matcher.
- MVP-26 is Stage 1 completion. MVP-19 has foundational progress but full everyday-unit user-facing acceptance remains open; MVP-23 has identity groundwork only. MVP-18/MVP-20/MVP-21/MVP-22/MVP-24 remain unimplemented; physical-device, icon, image and dependency tasks remain open. Stop at this handoff.
