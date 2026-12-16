# MVP task board

Use `todo`, `in progress`, `blocked`, or `done`. Completion requires the listed checks and evidence; record actual commands/results in `STATUS.md`. Claims are session-specific, not permanent ownership.

**Final course submission, 2026-12-16.** The owner completed the live presentation and phone recognition. Review [current status](STATUS.md) and [evidence](MANUAL_TESTING.md#stage-105-course-demonstration). Entries below retain the scope of each earlier checkpoint, including Stage 5 at `f60bd07`. MVP-08 timing, wider MVP-09 coverage and standalone MVP-24 installation remain open.

Manual browser results recorded 2026-12-04 are user-reported passes, separate from automated checks. See [the full manual testing report](MANUAL_TESTING.md). That report was a documentation-only update. The subsequent MVP-15 scope authorizes ignore/provenance cleanup and verification, without application/design changes, paid-service connections, staging, commits, or GitHub pushes. The later 2026-12-06 authorization covers real AI integration for the local Mac browser; its verified evidence is recorded under MVP-07. Historical manual passes alone do not close AI integration, image, UX, intermittent-icon, or physical-device work.

| ID     | Work                                                       | Status | Depends on                                                     | Owner                  |
| ------ | ---------------------------------------------------------- | ------ | -------------------------------------------------------------- | ---------------------- |
| MVP-00 | Repository organization and agent handoff                  | done   | —                                                              | Root Codex, 2026-11-25 |
| MVP-01 | Runnable Expo/TypeScript foundation                        | done   | MVP-00                                                         | Root Codex, 2026-11-25 |
| MVP-02 | Ingredient model and persistent local inventory            | done   | MVP-01                                                         | Root Codex, 2026-11-25 |
| MVP-03 | Curated recipes and deterministic matching                 | done   | MVP-02                                                         | Root Codex, 2026-11-25 |
| MVP-04 | Manual entry, review, inventory and edit screens           | done   | MVP-02                                                         | Root Codex, 2026-11-25 |
| MVP-05 | Recommendations, dietary settings and recipe detail        | done   | MVP-03, MVP-04                                                 | Root Codex, 2026-11-25 |
| MVP-06 | Confirmed post-cooking inventory updates                   | done   | MVP-05                                                         | Root Codex, 2026-11-25 |
| MVP-07 | Photo selection, recognition and failure recovery          | done   | MVP-04                                                         | Root Codex, 2026-12-06 |
| MVP-08 | End-to-end validation and demonstration handoff            | todo   | MVP-06, MVP-07                                                 | —                      |
| MVP-09 | Physical iOS/Android verification                          | todo   | MVP-06                                                         | —                      |
| MVP-10 | Review cross-spawn and Expo fingerprint/minimatch risks    | done   | MVP-01                                                         | —                      |
| MVP-11 | Actual recipe images                                       | done   | MVP-05                                                         | Root Codex, 2026-12-15 |
| MVP-12 | UI and UX improvements                                     | done   | MVP-04, MVP-05                                                 | —                      |
| MVP-13 | Investigate intermittent missing icons                     | todo   | MVP-01                                                         | —                      |
| MVP-14 | Record user-reported manual browser test results           | done   | —                                                              | Root Codex, 2026-12-04 |
| MVP-15 | Resolve pre-commit ignore rules and public metadata        | done   | MVP-14                                                         | Root Codex, 2026-12-04 |
| MVP-16 | Record local checkpoint authorization and scope            | done   | MVP-15                                                         | Root Codex, 2026-12-04 |
| MVP-17 | Record AI manual passes and next-phase requirements        | done   | MVP-07                                                         | Root Codex, 2026-12-07 |
| MVP-18 | AI suggestions for visible quantities and everyday units   | done   | MVP-19                                                         | —                      |
| MVP-19 | Everyday units, compatibility and safe storage migration   | done   | MVP-02                                                         | Root Codex, 2026-12-07 |
| MVP-20 | Simplified review and explicit batch confirmation          | done   | MVP-18, MVP-19                                                 | —                      |
| MVP-21 | New-unit recipe matching and inventory deductions          | done   | MVP-19                                                         | —                      |
| MVP-22 | Browse the existing bilingual recipe library               | done   | MVP-21, MVP-23                                                 | Root Codex, 2026-12-15 |
| MVP-23 | Korean/Simplified Chinese localization and stable identity | done   | MVP-02                                                         | Root Codex, 2026-12-14 |
| MVP-24 | Required phone home-screen version and deployment          | todo   | MVP-08, MVP-09, MVP-10, MVP-20, MVP-22, MVP-23, MVP-11, MVP-12 | —                      |
| MVP-25 | Validate and create local AI checkpoint                    | done   | MVP-07, MVP-17                                                 | Root Codex, 2026-12-07 |
| MVP-26 | Stage 1 quantity/unit/identity foundation and v2 migration | done   | MVP-02, MVP-25                                                 | Root Codex, 2026-12-07 |
| MVP-27 | Validate and save Stage 1 local checkpoint                 | done   | MVP-26                                                         | Root Codex, 2026-12-07 |
| MVP-28 | Stage 2 inventory, matching, servings and deductions       | done   | MVP-26, MVP-27                                                 | Root Codex, 2026-12-08 |
| MVP-29 | Stage 2 user acceptance and local checkpoint               | done   | MVP-28                                                         | Root Codex, 2026-12-08 |

MVP-30 — Stage 3 manual evidence and live-test planning: done; Root Codex, 2026-12-13. Documentation/read-only version checks only. No real requests, backend restart, source changes, inventory writes or commit.

Stage 3 completed: MVP-18 and MVP-20 — Root Codex, 2026-12-08. User authorized AI count/unit suggestions, uncertainty/provenance and explicit batch review only; preserve 03cba6e, no real API, commits, paid services or Stage 4.

MVP-18–24 track broader next-phase requirements. Stages 1 and 2 (MVP-26/MVP-28) are complete; user acceptance and local checkpoint validation are tracked by MVP-29. Other unfinished scopes require later authorization. MVP-24 covers final deployment and standalone phone use. See [requirements addendum](NEXT_PHASE_REQUIREMENTS.md); MVP-11/MVP-12/MVP-09 retain image/template-UX/physical-device work rather than duplicating those tasks.

## Completion criteria

### MVP-00

Evidence (2026-11-25): checked all six handoff documents and all seven local links; no broken links. `git diff --check` passed. README, task statuses, decisions, architecture, and current validation are recorded.

- Entry-point README links to requirements, status, tasks, and decisions.
- AGENTS instructs incoming agents to read/update shared state, preserve existing work, and report actual verification.
- Status clearly distinguishes completed work, plans, missing integrations, and next steps.
- Verify relative Markdown links; ensure no secrets or unsupported completion claims.

### MVP-01

Evidence: official Expo SDK 58 template versions, npm lockfile, strict TypeScript, formatter/linter, successful web export, unit checks, and browser journeys. Native configuration is present; device execution is MVP-09.

- Expo + TypeScript supports a mobile-sized browser; native configuration supports iOS/Android.
- Commit-ready package manifest, npm lockfile, formatter and linter configurations.
- Document and run setup, development, typecheck, lint, test, and web build commands.
- Document any checks prevented by network/tooling constraints.

### MVP-02

Manual evidence (user-reported, recorded 2026-12-04): MAN-02 expiration warnings/exclusion and MAN-10 persistence after browser refresh passed.

Evidence: deterministic inventory/storage unit checks and browser refresh, date-validation, partial-disposal, cancellation, and corrupted-storage recovery journeys passed.

- Standardized names, positive finite quantities, units `개`/`g`/`ml`, optional valid calendar dates, unique batch IDs.
- Retain separate batches/dates; no invented count/weight/volume conversions.
- Local inventory survives restart/refresh; malformed storage and save failures are handled visibly.
- Correct local-calendar date states: past, today through +3 days, later, unknown.

### MVP-03

Manual evidence (user-reported, recorded 2026-12-04): MAN-03 matching/recommendations, MAN-04 allergy/vegan filtering, MAN-05 serving-size/sufficiency checks, and MAN-06 missing ingredients/quantity calculations passed.

Evidence: 15 complete recipes; automated hard-filter, unknown-compatibility, date-boundary, unit, scaling, shortage, ranking, and batch-planning checks passed.

- At least 15 curated recipes with Korean instructions, quantities, servings, time, and known allergy/diet metadata.
- Hard filters for allergies, avoided foods, diet, cooking time, and unknown compatibility.
- Scale quantities by servings; at most two missing ingredient names, zero in available-only mode.
- Exclude past-date inventory; use compatible units only; boost use-soon batches after eligibility filtering.
- Stable top-three ranking with explicit scoring; meaningful automated checks cover each PRD rule.

### MVP-04

Manual evidence (user-reported, recorded 2026-12-04): MAN-01 manual entry and inventory editing passed. UI/UX refinements and intermittent icons remain separate open tasks.

Evidence: Korean manual/sample review and inventory/edit flows passed browser checks. Review flags are exercised with explicitly labeled samples; real recognition is tracked in MVP-07.

- Implement from Figma design context with reusable native components and design tokens.
- Manual add/remove/correct and optional-date clearing; invalid forms cannot save.
- Review proposals without changing inventory until confirmation; uncertain recognition requires review.
- Inventory edit and partial use/discard require confirmation and prevent negative stock.
- Empty state, sample-data entry, storage notice, accessible inputs and scroll behavior.

### MVP-05

Manual evidence (user-reported, recorded 2026-12-04): MAN-03 through MAN-06 recommendation/filtering/scaling/shortage scenarios passed. Actual recipe photos remain MVP-11, not part of this completion claim.

Evidence: dietary settings, no-match state, recommendations, scaled recipe details, and instructions passed browser/domain checks. Original screenshots are omitted from the public history.

- Editable time, servings, allergies, avoided foods, and diet settings.
- Render up to three eligible results or actionable no-match state without relaxing restrictions.
- Details show scaled quantities, available/missing ingredients, assumed staples (only water, salt, cooking oil), and Korean steps.

### MVP-06

Manual evidence (user-reported, recorded 2026-12-04): MAN-07 prevents deductions above stock, MAN-08 deducts inventory after cooking, MAN-09 removes zero-stock entries, and MAN-10 persists updates after refresh; all passed.

Evidence: atomic deduction unit checks and edited post-cooking confirmation/persistence browser journey passed. Controller serializes saves and exits the confirmation screen after a successful write.

- Preview deductions by batch, using soonest dated usable batches first; retain batch separation.
- Allow quantity edits and partial use; apply atomically only after explicit confirmation.
- Reject invalid/negative/excess/duplicate deductions and stale inventory; cancellation changes nothing.
- Verify persistence and that a repeated confirmation cannot deduct twice.

### MVP-07

User manual evidence recorded 2026-12-07: MAN-AI-01 through MAN-AI-06 passed, including real uploads, multiple Korean names, manual quantities/units, optional dates, confirmed inventory saves and refresh persistence. Source is user confirmation, not a new agent test run.

Evidence (Root Codex, 2026-12-06): local-browser scope complete. Loopback Node/TypeScript backend and fixed free-tier Gemini model integrated; Korean pre-upload consent, metadata stripping, validated name/uncertainty proposals, explicit AI/sample origins, blank quantities/dates, manual review, error/quota/cancel handling. Format/type/lint/build checks passed; 64 unit/backend tests and 10 browser journeys passed. A separate authorized real browser→backend→Google test recognized three visible ingredient types in Korean, left quantity/date blank and inventory unchanged; see STATUS and RECOGNITION. Native AI transport, physical phones, webcam-specific UI, broad accuracy evaluation, and final acceptance are not claimed.

- Camera/gallery selection and photo removal; disclose processing/retention before external submission.
- Real provider integration uses server-side credentials, validates responses, and does not retain photos in the application after processing/cancellation.
- Never present demo detections as real recognition; never infer expiry dates.
- Timeout, provider error, permission denial, empty result, and missing configuration preserve manual entry.
- Verify uncertainty flags and confirmation before saving. Live provider/device checks may require user credentials/hardware and must be recorded as unverified until exercised.

### MVP-08

Current — Browser regression passed at Stage 5 (221 unit/backend plus 35 Chrome tests). Nine Stage 5 sample screenshots and a [presentation guide](CLASS_DEMO.md) are available. Record the measured first-time photo-to-recipe journey and distinguish the sample fallback. This task remains open.

Additional user evidence recorded 2026-12-07: six real-AI browser checks passed (MAN-AI-01–06). This adds photo-to-inventory persistence coverage; full photo-to-cooking acceptance, measured three-minute target and physical-device checks remain open. Historical evidence below refers to its original testing round.

Manual browser scope: the user reports MAN-01 through MAN-10 passed; recorded 2026-12-04. This is not new agent-executed testing, does not cover the real AI photo journey or physical phones, and does not resolve intermittent icon behavior. Final acceptance stays todo.

Partial progress: type/lint/unit/build checks and five mobile browser journeys passed; screenshots captured and reviewed. Full photo-to-recipe acceptance and native checks remain outstanding. Do not mark final MVP acceptance done.

- Run all required domain tests, lint, typecheck, and build; investigate failures.
- Exercise the complete mobile browser journey, refresh persistence, cancellation, no-match and error states.
- Capture review screenshots of visible screens; compare with Figma.
- Document native-device and live-AI verification limitations, setup, demo steps, and remaining work in STATUS and README.

### MVP-09

The owner later confirmed real recognition on a phone. Broader platform-specific verification remains open.

- Exercise camera/gallery permissions, keyboard, safe areas, scrolling, local persistence, back actions, and the complete workflow on physical iOS and Android devices.
- Record device/OS/runtime versions and limitations separately from browser results.

### MVP-10

Review completed 2026-12-15. See [MVP-42 evidence](SECURITY.md). Reassess the remaining Expo chain before deployment under MVP-24.

Updated evidence (2026-12-06): online npm audit reports three moderate findings plus one critical finding in existing cross-spawn 7.0.6 (Windows process-spawning advisories). The checkpoint already contains that same version; no existing dependency versions changed when adding Sharp. New recognition code does not use cross-spawn. Do not report the repository audit clean or blindly downgrade Expo. Assess compatible targeted updates separately.

- Review the three moderate audit findings in Expo → fingerprint → minimatch; choose a compatible upstream update or scoped mitigation without blindly downgrading Expo.
- Update the lockfile and rerun relevant build/checks after any dependency change. Record an unresolved upstream constraint if a safe fix is unavailable.

### MVP-11

- Replace recipe-image placeholders with actual images matching each recipe after implementation is authorized.
- Record image provenance/usage permission, provide local or durable assets and accessible descriptions, and verify recommendation-card/detail rendering and loading failures.
- Do not mark done based on placeholder/icon rendering. No assets or design are changed in this documentation update.

### MVP-12

Stage 6 implemented by Root Codex on 2026-12-15. See MVP-40 and D-016. User approved the D-017 refinement on 2026-12-15 (MAN-S6-01).

- Collect and prioritize UI/UX feedback for the existing workflows; agree on the next scope before modifying the interface.
- Verify authorized improvements at mobile-sized layouts, including accessible controls, clear errors/empty states, and quantity/date explanations.
- Record screenshots and relevant workflow checks when changes are implemented. Current functional passes do not imply UX work is complete.

### MVP-13

2026-12-15 — Localized SVG error fallback verified in Chrome, including back navigation. See STATUS for reload evidence. Root cause and device coverage still open.

- Investigate previously observed intermittent missing icons. Current frequency, affected environments, reproduction steps, and root cause are unknown.
- Capture screen/browser/device/build details and asset-loading/rendering evidence. Distinguish timing/loading symptoms from confirmed causes.
- If a fix is later authorized, verify repeated navigation/reload and relevant environments; document any remaining uncertainty. Historical successful geometry checks alone do not close this task.

### MVP-14

Evidence (2026-12-04): all ten user-reported passes recorded in MANUAL_TESTING, with STATUS/TASKS/README updated. Four-document formatting checks, 11 local documentation links, and `git diff --check` passed. All 54 application/root files compared by SHA-256 (excluding README) are unchanged. Git review: one pre-existing modified tracked file, 261 untracked files, no staged changes, HEAD `dd6e4e7`. No application tests rerun, service connection, commit, or push.

- Record all ten user-reported manual browser passes with source and date, without inventing environment details or claiming tests were rerun.
- Update STATUS, task evidence, remaining-work entries, and README navigation while keeping final acceptance and unfinished integrations open.
- Check documentation formatting/links and Git status; confirm application/source/assets/tests/root configuration were not modified by this task.
- No application logic, visual design, inventory, or Figma changes; no paid connections, commits, or pushes.

### MVP-15

Evidence (2026-12-04): full formatting, TypeScript, and ESLint checks passed; 46 unit tests and five browser E2E journeys passed; web export passed. Initial sandbox server-bind failure was resolved by the approved E2E retry. Ignore probes confirm 28 excluded paths and 65 eligible shared/example paths; 26 JS/TS lint files and 37 shared formatting probes remain included. Integrity checks confirm source, tests, SVGs, local agent files, and selected root files unchanged; only the sanitized manifest changed within the 249-file comparison. All 18 asset hashes/dimensions validate. Proposed commit scan covers 64 files without secret-pattern/private-design/local-user-path matches or files above 1 MiB. Staging is empty; no paid connections, commit, or push. Known dependency review MVP-10, actual AI/images, UX/icons, and device work remain open; see STATUS for non-blocking tool warnings.

- Exclude local agent/private configurations, dependencies, caches, logs, temporary files, environment/credential/signing files, and generated outputs from Git while preserving root AGENTS, source, tests, shared configurations, sanitized examples, assets, and documentation.
- Exclude local tooling from Prettier/ESLint without disabling rules or application/test coverage; leave all local agent directory contents intact.
- Sanitize the public Figma manifest and documentation: retain attribution/local asset integrity while omitting private design references and temporary download URLs. Preserve every SVG.
- Run formatting, TypeScript, ESLint, unit tests, build, and browser E2E checks without changing functionality, design, or test expectations to pass them.
- Record fresh verification, remaining work, file-integrity checks, ignore probes, sensitive-information scan, and proposed commit scope in STATUS. Do not stage, commit, push, or connect paid services.

### MVP-16

Evidence (2026-12-04): user explicitly authorized staging the 64 reviewed project files and creating a local commit on the current `main` branch with subject `Build initial smart fridge recipe MVP`. Initial path-list comparison found exactly the expected 63 new files plus modified AGENTS, an empty index, and parent `dd6e4e7`; PRD remains unchanged. Authorization and the staged-list/blob-scan gate are recorded in STATUS. This task records scope/authorization only; actual commit creation and final verification are determined by Git history and the agent's final report, not claimed by this documentation entry.

- Preserve all local agent files, existing PRD history, application functionality, and UI design.
- Do not expand the reviewed file list. Stop on unexpected files or security findings.
- GitHub pushes and paid services remain unauthorized. Remaining product work stays open.

### MVP-17

Completed by Root Codex on 2026-12-07, documentation only. Evidence: five-document Prettier check, all 13 relative links and git diff --check passed; SHA-256 comparison preserved all 73 other baseline files (including application/server/tests/configuration/assets and original PRD). Only the four requested existing documents changed and one requirements addendum was added. No application tests/builds, API requests, staging, commit or push performed. Git HEAD remains f627a2b.

Original task scope: Record six user-confirmed AI passes with their evidence limits, all nine next-phase requirements, dependencies and deferrals; preserve original PRD and all pre-existing implementation work. Completion requires formatting/link/diff checks and a file-integrity comparison against the start of this documentation task. No application tests or live AI requests are required for this documentation-only change.

### MVP-18 through MVP-24

MVP-18 through MVP-23 are complete within the accepted scope, including the 15-dish Stage 5 library. MVP-24 remains open. Acceptance checks are defined in [NEXT_PHASE_REQUIREMENTS.md](NEXT_PHASE_REQUIREMENTS.md). Quantity proposals must remain evidence-based and editable; new units require explicit compatibility/migration semantics; batch confirmation must preserve validation and no premature writes; localization must preserve data and identical domain results. The menu was limited to browsing. Broader template work remains separate. MVP-24 now has deployment and phone AI evidence. Standalone installation still needs separate confirmation.

Next-phase additions to existing tasks: MVP-11 supplied attributed local illustrations for the 15 retained recipes; MVP-12 evaluates suitable licensed Figma templates and improves the agreed flows; MVP-09 covers real-device camera and recognition with separately reviewed secure transport, not just browser viewport testing.

### MVP-24

Required course work. The approved target is a Vercel-hosted web app with Supabase anonymous inventory and iPhone Safari Add to Home Screen. See MVP-44 for local preparation and [remaining gates](WEB_APP.md). Reassess dependency and backend security for the actual target before deployment. No mobile installation, hosting or public release has been performed.

### MVP-25

Validated by Root Codex, 2026-12-07, for the user's authorized local commit `Add real AI ingredient recognition and validation`. Reviewed exact 30-file scope includes implementation, mocked automated tests, six user manual passes and future requirements. Fresh format/type/lint/build checks passed; 64 unit/backend tests and 10 browser journeys passed. Candidate/web-export secret scans and 19 exclusion/7 inclusion probes passed; no candidate above 1 MiB. Original PRD, application/UI behavior, local private/agent files and previous commits preserved. Online audit still reports three moderate and one critical existing dependency findings; affected versions already occur in f627a2b; no new blocking issue identified and no automatic dependency fixes made. No real API request or paid connection. The validation/scope task is complete; actual commit creation and final cleanliness are determined by Git history/status after the required final staged-path/blob scan, rather than inferred from this pre-commit document. No push authorized. See STATUS for full reviewed paths and evidence.

### MVP-26

Completed Stage 1 by Root Codex, 2026-12-07. Added typed confirmed/estimated/unknown quantities, twelve stable unit IDs and safe compatibility/basis rules, stable catalog/custom IDs with exact original names, recommendations, canonical v2 schema and repeatable verified v1 migration preserving original bytes. Strict adapters preserve existing screen/recipe behavior and block lossy rich-record writes; separate explicit reset preserves v1. Type/lint/build checks passed; 134 unit/backend tests across five files and 13 browser journeys passed using mock/synthetic data. Final format/diff checks passed, all 27 documentation links resolve and 67 protected tracked files are unchanged; candidate/build scans found no secret matches. Details are recorded in STATUS. No AI quantity/batch/i18n feature, real API call, dependency change, PRD edit, commit or push. HEAD remains 45e35e4.

MVP-19 is partially complete at foundation level; full everyday-unit input/use awaits Stage 2, so its broader acceptance remains in progress with no agent continuing beyond this handoff. MVP-23 has stable-identity groundwork only and remains todo for full localization. Existing overall requirements are not marked done solely because their data types exist. User authorized stopping after Stage 1; do not infer authorization for further stages.

### MVP-27

Validated by Root Codex, 2026-12-07, for the user's authorized local checkpoint `Add inventory v2 quantity and unit foundation`. Reviewed all 17 paths; 17 ignore probes passed, 84 candidate/tracked project files and 15 web build files scanned with no sensitive matches; 67 protected files match 45e35e4. Fresh format/type/lint and 134 unit/backend tests passed. Stage 1's existing 13-browser-test/build evidence retained; not rerun in this checkpoint review. No new app/UI/recipe/provider/dependency behavior changed, original PRD/history preserved, no personal inventory or private files included. Validation task complete; final commit creation/ID/clean-tree result must be read from Git after exact staged-path/blob/secret gate. No real API, paid service, push or Stage 2 is authorized.

### MVP-28

Claimed Root Codex, 2026-12-08. Stage 2 only: canonical-v2 inventory entry/edit/display, all units and quantity states, conservative recipe matching with household serving expressions, safe deduction and regression checks. Preserve b6fc978, v1/v2 data, original PRD, allergy/expiry constraints and existing design style. No AI quantity recognition, batch review, bilingual UI, real provider requests, dependency upgrades, commits, push or deploy.

Stage 2 completion — Root Codex, 2026-12-08: MVP-28, MVP-19 and MVP-21 acceptance implemented. All twelve units, confirmed/estimated/unknown entry/edit/persistence, four-state safe matching, fifteen independent household recipe variants, serving scaling, contextual sufficiency confirmation and safe actual deductions are covered. Unknown remainder/all-used actions are explicit; no guessed conversions or precision upgrades. Original v1, custom spelling, stable IDs, allergy/expiration rules and metric recipe behavior preserved. Detailed scope/limitations: [STAGE2](STAGE2.md), decision D-011. Validation: typecheck, lint, build passed; 175 unit/backend tests and 19 browser tests passed with mock AI and synthetic storage. Final formatting/diff checks passed; 89 eligible project files and 15 web output files scanned without sensitive matches; protected PRD/foundation/provider/assets/dependency files unchanged. No Stage 3, real API, paid service, dependency changes, original PRD changes, commit/push/deployment. Baseline b6fc978 preserved. Await user manual testing; stop here. Earlier Stage 1-only boundaries above are historical and superseded only within the explicitly approved Stage 2 scope.

### MVP-29

Claimed Root Codex, 2026-12-08. Record ten user-confirmed Stage 2 browser passes, review the complete Stage 2 scope, run checkpoint validation, verify exclusions and scan candidate/staged blobs and web output before the authorized local commit. No Stage 3, real provider requests, paid services or push.

Checkpoint validation — 2026-12-08: ten user-confirmed Stage 2 manual passes recorded separately from automation. Fresh typecheck, lint, formatting and web build passed; 175 unit/backend tests and 19 browser journeys passed with mocked AI. Initial sandbox port-binding failures were resolved by approved outside-sandbox reruns without changing code or test expectations. Reviewed 26-file Stage 2 scope (21 modified, five new); original PRD, earlier checkpoints, provider, dependencies, assets and Stage 1 foundation preserved. Final candidate/staged blob and web-output scans plus exact staging scope gate precede the authorized local commit. No personal inventory fixtures, private configuration, generated output or local agent files may be staged. Git log/status are authoritative for commit outcome. Korean/Simplified Chinese requirements remain future MVP-23; stop after checkpoint, no Stage 3 or push.

Final checkpoint candidate gate (2026-12-08): exact 26-file scope verified; candidate contents and 15 exported web files scanned without sensitive matches or oversized candidates. All sixteen private/generated ignore probes passed, root AGENTS.md remains tracked, protected files match b6fc978 and all four earlier checkpoints remain ancestors. Final staged blob equality/scan is required immediately before committing. No credentials, private configuration, user inventory export or generated build files are included.

Stage 3 acceptance — Root Codex, 2026-12-08: MVP-18/MVP-20 complete within the authorized conservative scope. Editable count/unit suggestions default to estimates; uncertainty/overlap/multi-photo/duplicate aliases become unknown without summed counts. Explicit individual/batch review precedes one guarded save; invalid rows are not skipped, risks require acknowledgment and edits invalidate review. Optional validated AI evidence survives corrections, persistence and deductions; legacy projections reject lossy metadata. Existing Stage 2 matching/servings/deductions remain unchanged. Fresh type/lint/build checks passed, 198 unit/backend tests and 23 browser journeys passed with mock AI/synthetic data. Final formatting/diff checks and security gates are in STATUS; live new-schema accuracy and physical-device/user Stage 3 acceptance remain unverified. No paid service, real API, original PRD change, dependency upgrade, staging, commit, push, deployment or Stage 4. Baseline 03cba6e preserved. Korean/Simplified Chinese full switching and language preference remain MVP-23, not implemented. Stop and await user review/authorization; see STAGE3.md and decision D-012.

### MVP-30 — 2026-12-13 documentation and read-only planning

Root Codex completed MAN-S3-01–14 user-confirmed mock records, explicit separation from historical 198 unit/backend and 23 browser passes, outstanding live/risk-persistence/mobile scope, and the safe local-image mock correction. Read-only inspection confirms latest Stage 3 frontend bytes on 8081; old Dec 7 backend requires an authorized restart. Proposed live plan caps two one-photo generations, clear/obscured evidence, no retry, guest storage isolation and no inventory save; exact input tokens are not predicted and current API hides provider usageMetadata. No tests/provider calls/restarts/code changes/commits were performed for this documentation task. Prettier/diff checks passed, all 42 relative documentation links resolve and 79 non-document files match the pre-task hashes. HEAD remains 03cba6e with nothing staged. No application checks rerun for this documentation-only task. See STAGE3_LIVE_TEST_PLAN.md. Actual live testing remains pending explicit authorization, not done; no Stage 4. Full Korean/Simplified Chinese switching/persisted preference remains future MVP-23.

### MVP-31 — Stage 3 limited live validation

Completed test execution/reporting (not full accuracy acceptance) — Root Codex, 2026-12-14. User authorized backend restart and at most two single-photo real generations after confirming the matching key belongs to a free project with no billing account. Record user-executed live test 1 (1/2 used), revise the second photo to clear countable ingredients/unit recommendations, and guide preparation only. No extra request by agent, retries, inventory writes, source changes or Stage 4.

MVP-31 final evidence: LIVE-S3-01 and LIVE-S3-02 recorded; 2/2 real requests exhausted. Second photo four names correct, eggs 2/tomato 1 estimated prefills correct, potato unknown with overlap despite expected 1 (count criterion failed), cabbage unknown safe. HTTP 200 4.32 s; local preflight 204 28 ms. No raw JSON/token record, edits/save/retry. Functional/safe workflow passed with historical 198/23 automated checks and MAN-S3-01–14; live counting only partially passed, non-count household defaults not live-covered. No unconditional full Stage 3 live acceptance; user may conditionally accept a tracked limitation or retain the strict quality gate.

### MVP-32 — Investigate conservative overlap false positives (proposed follow-up)

Status: todo; no implementation or extra provider request authorized. Reproduce/assess the reported potato-on-cabbage missed count using approved non-sensitive evidence and mocked fixtures first. Distinguish contact/layering from actual hiding, and inspect raw-versus-sanitized count only with proper evidence/consent; do not add photo logging or weaken overlap safety blindly. Alternatives (prompt clarification, more granular evidence, photography guidance) remain proposals. Retain unknown for genuinely hidden/ambiguous items and test risk provenance, batch review, matching/deduction regressions. Any source fix or additional real call needs separate authorization; no Stage 4. Existing single-photo outcome is not general model accuracy or a proven prompt/compression bug. Current manual entry/edit fallback and data safety remain intact.

### MVP-33 — Stage 3 final checkpoint preparation

Done — Root Codex, 2026-12-14. User accepts core functionality/safety as passed and live counts as partially passed for the current MVP. Review all candidate paths, document accepted limitations, run mock-only regressions and sensitive-information/build gates, then report proposed scope/message. Do not stage or commit before further authorization; no live API, code changes, manual retests or Stage 4.

MVP-32 accepted deferred scope (2026-12-14): user explicitly retained potato missed-prefill, possibly over-conservative overlap, expanded automatic-count ingredient coverage, and specialized household-unit real validation as follow-up quality items. Status remains todo; no code/safety relaxation or real call authorized. User accepted Stage 3 core/safety passed, real counting partially passed as current MVP under D-013. MVP-18/MVP-20 completion describes implementation scope, not full visual accuracy. No Stage 4.

MVP-33 final gates: exact 25-file scope reviewed (21 modified/four new; eleven documentation, eleven implementation, three tests). Fresh type/lint/format/build passed; 198 unit/backend tests and 23 browser regressions passed with mocked providers/synthetic isolated inventory. Candidate/web exact-key/common-pattern scan: 93 project files plus 15 web files, zero matches; sixteen ignore probes passed; no photo/binary/large/symlink candidate. Protected original PRD/history/Stage 2 rules/dependencies/styles preserved, all 79 eligible non-document files match task-start hashes. Historical three moderate/one critical dependency advisories remain open, no fresh online audit or upgrades. No logic change, new API call, manual retest, staging/commit/push or Stage 4. Final scope and suggested message `Add AI quantity suggestions and batch confirmation` are in STATUS.md; wait for user's commit authorization, then recheck staged blobs/security before actual commit. This completes preparation only, not creation of a checkpoint.

### MVP-34 — Authorized Stage 3 checkpoint validation

Done (validation/scope gate) — Root Codex, 2026-12-14. User explicitly authorized staging only the reviewed 25 paths and a local commit `Add AI quantity suggestions and batch confirmation`. Recheck current branch/scope, candidate/staged exact-key and secret-pattern scan, staged blob equality, then create and inspect Git log/status. Preserve core/safety passed and live-count partially passed under D-013, previous history/private files and unresolved quality tasks. Prior final regression evidence remains valid with unchanged source; only handoff authorization text updated. No real API, logic change, push or Stage 4.

MVP-34 verification: exact 25 staged paths/blob equality and sensitive scan passed without secret output; cached diff clean. Only authorization/handoff docs changed since final regression. Repeat gate after final doc restaging and create the already authorized local commit. Commit ID and final clean status must be read from Git, not prefilled here. No real request, logic change, push or Stage 4.

### MVP-35 — Stage 4 Korean/Simplified Chinese localization

Done — Root Codex, 2026-12-14. MVP-23 implementation and automated verification complete. See [acceptance criteria](NEXT_PHASE_REQUIREMENTS.md#stage-4) and [results](STATUS.md). The unchanged allergy test passed individually and in the full suite after exposing checked state to browsers. User confirmed [MAN-S4-01–05](MANUAL_TESTING.md#stage-4-bilingual-acceptance) on 2026-12-14. MVP-10 and MVP-32 remain open.

### MVP-36 — Stage 4 checkpoint preparation

Done — Root Codex, 2026-12-14. Recorded user acceptance and verified sample presets. Reviewed 29 paths and reused 218 unit/backend and 32 browser passes. The subsequent Stage 4 local checkpoint is 95095e9.

### MVP-37 — Stage 5 classroom recipe library

Done — Root Codex, 2026-12-15. MVP-11 and MVP-22 completed under the narrowed classroom scope (D-015). All 15 original recipes retained. Local images, bilingual category navigation, safe filtering, missing stock and image fallback covered by [verification](STATUS.md). No expansion, search, favorites or planner. The user formally accepted all six [Stage 5 manual checks](MANUAL_TESTING.md#stage-5-classroom-acceptance).

### MVP-38 — Stage 5 acceptance and checkpoint preparation

Done — Root Codex, 2026-12-15. Recorded MAN-S5-01–06, verified the unchanged 34-file scope and reused the previous 256 automated passes. See [checkpoint review](STATUS.md#stage-5-checkpoint-review). The user later authorized the local checkpoint, completed as `f60bd07`.

### MVP-39 — Course documentation and presentation materials

Done — Root Codex, 2026-12-15. Refreshed the README, startup and recognition notes, [classroom guide](CLASS_DEMO.md), and nine browser screenshots for f60bd07. Reused the unchanged 256 automated results and six Stage 5 user passes. No new timed, live or physical-device acceptance. MVP-08 and MVP-24 remain open.

### MVP-40 — Stage 6 visual redesign

Done — Root Codex, 2026-12-15. Implemented D-016 across eight screens. 221 unit/backend and 37 browser cases passed. Four widths × two languages × eight screens checked. See STATUS. Original screenshots omitted from the public history. User acceptance tracked separately under MVP-12.

### MVP-41 — Stage 6 final styling

Done — Root Codex, 2026-12-15. D-017 applied across eight screens. 64 responsive states, 37 browser passes and 12 updated screenshots. Final visual approval recorded under MVP-12 and MAN-S6-01.

### MVP-42 — Stage 7 targeted hardening

Implementation and automated checks complete — Root Codex, 2026-12-15. Two compatible lock changes, stricter image processing and shared client environment isolation. See [security notes](SECURITY.md) for 267 checks, remaining three moderate findings and deferred mobile requirements. Done for the local Mac demo. The owner confirmed restrictions, free tier and successful backend restart (MAN-S7-01/02). No live provider verification. No publication.

### MVP-43 — Stage 8 real-use fixes

Implementation and automatic verification done — Root Codex, 2026-12-15. D-019 and the Stage 8 evidence in MANUAL_TESTING cover relevance, strict-mode guidance, look-alike prompt, AI identity review, two bilingual illustrated recipes and 276 passing checks. User accepted the recommendation fixes (MAN-S8-01–03). The original saved inventory was not inspected. Real-photo verification of the revised prompt and the three-minute timing check (MVP-08) remain open.

### MVP-44 — Stage 10.2 web build and home screen preparation

Done locally — Root Codex, 2026-12-15. Manifest, original icons, safe areas, public configuration allowlist, web export and key isolation checked. All 34 targeted cases passed (29 Vitest, 5 Chrome). User accepted the enlarged icon (MAN-S10-02). Focused checks passed for four PNGs including the separate 512 px maskable asset, references, safe zone and final web export. [Evidence and remaining gates](WEB_APP.md). MVP-24 remains open for Linux, Vercel, anonymous inventory, restricted real AI and physical phone acceptance.

### MVP-45 — Stage 10.3 anonymous cloud inventory

Done locally — Root Codex. Migration prepared, official SDK and explicit local/cloud separation integrated. 72 targeted Vitest checks and 7 mocked Chrome checks passed. See [evidence](SUPABASE.md). No remote acceptance claimed.

### MVP-46 — Supabase live acceptance

Done — Root Codex, 2026-12-16. Owner executed the migration and enabled anonymous Auth. Two isolated real anonymous identities passed refresh, access control, conditional writes, lost acknowledgment and read recovery. [Evidence](SUPABASE.md). Owner confirmed the dashboard settings without changes. No deployment or live AI.

### MVP-47 — Required CAPTCHA gate before public deployment

Production enforcement confirmed by the owner on 2026-12-16. Valid sign-in passed. Missing and invalid tokens returned `captcha_failed`. Expiry and local fallback have simulated coverage. Live expiry renewal is unverified.

### MVP-48 — Stage 10.4 restricted recognition and CAPTCHA

Done locally, owner accepted — Root Codex, 2026-12-16. [Recognition and CAPTCHA preparation](CLOUD_RECOGNITION.md). 108 targeted checks passed (98 Vitest and 10 intercepted browser cases). No live provider, SQL execution or dashboard changes.

### MVP-49 — Validate hosted recognition controls

Course demonstration passed. See [the Stage 10.5 checks](MANUAL_TESTING.md#stage-105-course-demonstration). Direct live Supabase networking with a fake provider was not separately tested. Production log inspection covered disabled recognition and rejected CAPTCHA only.

### MVP-50 — Stage 10.5 deployment lockfile compatibility

Done locally — Root Codex, 2026-12-16. Reproduced the three missing @emnapi paths with temporary npm 11.21.3. Repaired optional resolution without changing existing package versions. Clean Mac install, Sharp, typecheck, export and Linux x64 dry-run passed. Owner confirmed the Vercel build reached Ready. See MVP-51 for runtime checks.

### MVP-51 — Stage 10.5 function loading

Done locally — Root Codex, 2026-12-16. Reproduced missing cloudConfig.ts and cloudRecognition.ts with the Vercel Node builder. Fixed emitted JS paths and verified packaged handlers, Linux binary inclusion, typecheck, Web export and 51 targeted checks. Published as `779b584`. The owner reported recovery after the Vercel Node runtime setting. Follow-up diagnostics were removed in `f85dbec`.

### MVP-52 — Course submission and post-class review

Done locally — Root Codex, 2026-12-16. Recorded owner-confirmed classroom demonstration and phone recognition. Prepared the private RLS migration and [guarded restoration](POST_CLASS.md). Isolated checks cover rollback, exact recovery, unchanged data and repeat execution.

### MVP-53 — Post-class database verification

Done — Owner-confirmed production recovery and read-only verification, 2026-12-16. The temporary exception was removed, 10 requests per user per UTC day restored, no active grants or locks remained and all three private RLS flags passed. [Recorded results](POST_CLASS.md).

### MVP-54 — Course release

Submission review complete — Root Codex, 2026-12-16. Owner acceptance recorded under MVP-53. Ten Markdown files and two SQL files passed the scope and sensitive-data review. Publishing does not apply database changes.
