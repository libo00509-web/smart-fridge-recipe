# Manual browser testing

## User-reported results — recorded 2026-12-04 (Asia/Seoul)

Source: the user's confirmation that manual browser testing of the current MVP is complete for the scenarios below. These are user-reported passes, not tests rerun by the documenting agent. The exact execution dates, browser/OS versions, viewport, tested build identifier, detailed inputs, and screenshots for this round were not supplied.

| ID     | Scenario                                                     | Reported result |
| ------ | ------------------------------------------------------------ | --------------- |
| MAN-01 | Manual ingredient entry and inventory editing                | Pass            |
| MAN-02 | Expiration warnings and exclusion of expired ingredients     | Pass            |
| MAN-03 | Recipe matching and recommendations                          | Pass            |
| MAN-04 | Allergy and vegan diet filtering                             | Pass            |
| MAN-05 | Serving-size adjustments and inventory sufficiency checks    | Pass            |
| MAN-06 | Missing ingredient recommendations and quantity calculations | Pass            |
| MAN-07 | Prevention of deductions exceeding available stock           | Pass            |
| MAN-08 | Inventory deductions after cooking                           | Pass            |
| MAN-09 | Removal of zero-stock ingredients                            | Pass            |
| MAN-10 | Inventory persistence after refreshing the browser           | Pass            |

This supports the current manual-entry → inventory → recommendation → cooking → confirmed deduction browser workflow. It does not establish live AI recognition, real-device compatibility, recipe-photo completion, or absence of intermittent visual defects. Earlier TOP 0 observations were not assigned a confirmed root cause by this report; do not claim a specific code fix or resolution of that earlier cause.

## User-confirmed AI browser results — recorded 2026-12-07 (Asia/Seoul)

Source: the user's explicit confirmation that manual browser testing of real AI recognition succeeded. These are user-reported passes, not agent-rerun tests or a measured accuracy benchmark. Exact execution dates, browser/OS versions, photo contents, sample count, token usage, response times, build identifier and screenshots were not supplied for this round. No physical-device result is implied.

| ID        | Scenario                                                   | Reported result |
| --------- | ---------------------------------------------------------- | --------------- |
| MAN-AI-01 | Real food photos uploaded and recognized by Gemini         | Pass            |
| MAN-AI-02 | Multiple ingredient names returned in Korean               | Pass            |
| MAN-AI-03 | Quantities and units entered manually and confirmed        | Pass            |
| MAN-AI-04 | Ingredients saved without expiration dates                 | Pass            |
| MAN-AI-05 | Confirmed ingredients added to inventory                   | Pass            |
| MAN-AI-06 | All newly added ingredients retained after browser refresh | Pass            |

This supports the tested real-photo → Korean names → manual quantity/unit confirmation → optional-date save → refresh-persistence browser journey. It does not establish AI quantity/unit inference, batch confirmation, new measurement units, multilingual behavior, broad recognition accuracy or native/mobile compatibility. No expiration date is required for saving, and no inferred date or freshness is reported.

The earlier 2026-12-04 report above remains historical evidence: its lack of live-AI coverage is specific to that round. MVP-07 local-browser integration was independently implemented and agent-checked on 2026-12-06; see [STATUS](STATUS.md) for that separate evidence.

## Remaining work and next-phase requirements

See [next-phase requirements](NEXT_PHASE_REQUIREMENTS.md) for all nine requested outcomes, acceptance checks, unresolved choices and final-phase deferrals. These are documented future work, not implementation approval.

| Work                                              | Task           | Current boundary                                                                                                                             |
| ------------------------------------------------- | -------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Visible quantity/unit AI assistance               | MVP-18         | Future proposals require evidence, uncertainty and user review; current AI returns names only.                                               |
| Everyday units and compatible matching/deductions | MVP-19, MVP-21 | Stage 2 implements twelve units, quantity states and conservative matching/deductions; user-confirmed Stage 2 browser passes recorded below. |
| Simpler and batch confirmation                    | MVP-20         | Existing per-item confirmation remains; new flow is not implemented.                                                                         |
| Expanded recipes/menu and actual images           | MVP-22, MVP-11 | Existing fifteen recipes and placeholder images remain; exact expansion/menu scope pending.                                                  |
| Korean/Simplified Chinese localization            | MVP-23         | Full display coverage and persisted language preference pending; switching must not affect inventory or matching.                            |
| Template-based UI/UX improvements                 | MVP-12         | Suitable Figma templates, licensing and design scope not selected or implemented.                                                            |
| Intermittent missing icons                        | MVP-13         | Previously observed; root cause and affected environments remain unconfirmed.                                                                |
| Real mobile camera and recognition                | MVP-09         | Physical devices and secure mobile transport remain unverified; Mac browser passes do not close this task.                                   |
| Installation and deployment                       | MVP-24         | Final phase only; do not implement or deploy yet.                                                                                            |

MVP-08 remains open for overall acceptance: this round did not measure a full photo-to-cooking journey or three-minute target. MVP-10 dependency advisory review remains open.

## Scope of this documentation update

- Record results and outstanding tasks only; no application logic, visual design, inventory, or Figma changes.
- Do not connect paid services, create commits, or push to GitHub without the user's approval.
- No application tests or builds were rerun for this documentation-only update. Documentation formatting, links, Git state, and application-file integrity are checked separately in the handoff.

For future testing rounds, append a dated report with the evidence actually available. Keep user-reported results distinct from agent-executed checks and leave unverified environments explicit.

## 2026-12-08 — Stage 2 agent regression evidence

Agent-executed automated checks: 175 unit/backend tests and 19 browser journeys passed, using synthetic isolated inventory and mocked AI. New journeys cover household units, estimated disposal, unknown quantity/date/unit handling, serving-scaled cooking, contextual sufficiency verification and refresh persistence. This is not user-confirmed manual or physical-device testing. See [Stage 2 manual checklist](STAGE2.md); user manual acceptance remains pending. No real Gemini request or personal inventory access was used.

## 2026-12-08 — User-confirmed Stage 2 manual browser testing

Evidence: explicitly reported successful by the user after Stage 2 implementation; separate from agent-run automated tests. Tools did not inspect or export personal browser inventory. The numeric examples below are acceptance observations only, not a saved inventory fixture or data dump.

| ID        | User-verified result                                                                                    | Outcome |
| --------- | ------------------------------------------------------------------------------------------------------- | ------- |
| MAN-S2-01 | All twelve measurement units are available.                                                             | Pass    |
| MAN-S2-02 | Confirmed, estimated and unknown quantities can be recorded and saved.                                  | Pass    |
| MAN-S2-03 | Inventory persists after refreshing the browser.                                                        | Pass    |
| MAN-S2-04 | Household-unit recipe recommendations work correctly.                                                   | Pass    |
| MAN-S2-05 | Estimated quantities require user confirmation before cooking.                                          | Pass    |
| MAN-S2-06 | Cooking completion and inventory deduction work correctly.                                              | Pass    |
| MAN-S2-07 | Eggs decrease from 4 to 2.                                                                              | Pass    |
| MAN-S2-08 | Estimated green onions decrease from approximately 2 to approximately 1.75, retaining estimated status. | Pass    |
| MAN-S2-09 | Unused tofu and unknown-quantity onions remain unchanged.                                               | Pass    |
| MAN-S2-10 | All updated inventory persists after refreshing the browser.                                            | Pass    |

These observations establish the tested browser workflow, not physical-device compatibility, standardized household conversions, broad cooking validation or AI quantity inference. No new live provider test was requested or performed for this checkpoint. Korean and Simplified Chinese localization remains future work with stable IDs, persisted language choice and invariant inventory/matching; see NEXT_PHASE_REQUIREMENTS.md. Stage 3 still requires separate authorization.

## 2026-12-08 — Stage 3 agent evidence (not user-confirmed)

Stage 3 is implemented with mocked recognition only. Agent browser journeys cover editable count prefill, batch review before separate save, post-review invalidation, unknown overlap/alias duplicates, conservative multi-photo handling, existing-stock warnings, cancellation, refresh provenance, recipe sufficiency and actual estimated deductions. Existing nineteen journeys remain regressions. New unit/backend tests cover schema restrictions, bounded counts, unit recommendations, uncertainty/duplicate downgrades, full-batch validation, persistent provenance and Stage 2 rules. Final results: 198 unit/backend tests and 23 browser journeys passed; type/lint/format/build checks passed (see STATUS.md). no live quantity recognition or physical-device accuracy claim is made. User manual Stage 3 acceptance is pending; earlier user-confirmed Stage 2 passes above remain unchanged. Follow [mock-only manual instructions](STAGE3.md), including the no-Google browser interceptor, before clicking recognition. Korean/Simplified Chinese switching remains future work.

## 2026-12-13 — Stage 3 user-confirmed local mocked manual results

Recorded from the user's explicit confirmations in this session. Test execution occurred across the guided session; exact dates/build identifiers per action and full Chrome/OS versions were not supplied. Chrome incognito at http://127.0.0.1:8081 used local JavaScript fetch interception, not real Gemini inference. The user reported the outcomes; the documenting agent did not inspect/export their inventory. Numeric balances below are reported acceptance observations, not inventory fixtures. This supersedes earlier statements that all Stage 3 manual acceptance was pending, for the specific mocked scenarios only.

| ID        | User-confirmed scenario                                                                                                                                                                                                   | Outcome |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| MAN-S3-01 | Normal local mocked recognition returned ingredient drafts and valid quantity prefills.                                                                                                                                   | Pass    |
| MAN-S3-02 | Suggested quantities were manually editable.                                                                                                                                                                              | Pass    |
| MAN-S3-03 | Batch confirmation and explicit inventory save worked.                                                                                                                                                                    | Pass    |
| MAN-S3-04 | Saved quantities/inventory persisted after refresh.                                                                                                                                                                       | Pass    |
| MAN-S3-05 | Recipe matching worked with the saved suggested/edited quantities.                                                                                                                                                        | Pass    |
| MAN-S3-06 | Cooking deductions and post-deduction refresh persistence worked.                                                                                                                                                         | Pass    |
| MAN-S3-07 | Obscured tomato became unknown; eggs remained approximately four; risk review/batch controls worked.                                                                                                                      | Pass    |
| MAN-S3-08 | Uncertain tomato recognition became unknown; eggs remained approximately four; warning/review controls worked.                                                                                                            | Pass    |
| MAN-S3-09 | Two-photo duplicates collapsed into tomato/egg only, both unknown, without summing counts. Risk controls worked.                                                                                                          | Pass    |
| MAN-S3-10 | Canceling each risk-test draft left stock unchanged (tomato approximately one, eggs approximately two); no duplicate inventory appeared. AI history retention was explicitly reported for the obscured-case cancellation. | Pass    |
| MAN-S3-11 | After completed review, changing tomato to approximately two restored 확인 필요, disabled save and reset the batch-risk switch. No save occurred.                                                                         | Pass    |
| MAN-S3-12 | Quantity zero displayed the positive-number error; batch confirmation and save remained blocked even after risk acknowledgment.                                                                                           | Pass    |
| MAN-S3-13 | Deleted the invalid tomato draft and manually added tofu 1 모 with blank date; no validation error; batch review/save eligibility restored without saving.                                                                | Pass    |
| MAN-S3-14 | Simulated QUOTA/429 displayed the Korean free-limit notice; manual entry opened with working name/quantity/unit controls, no inventory save.                                                                              | Pass    |

The user also observed all individual confirmations permitting save while the separate batch-risk switch remained off. This matches the current two-path design: individual confirmations set each row's riskReviewed; the switch authorizes the batch action only, not an aggregate global review state. Agent independently verified one-row confirmation still blocks save and all-row confirmation enables it; the batch button remains disabled with its switch off. This is not a new UI redesign request.

### Separate automated/agent evidence

- Prior completed Stage 3 development run: 198 unit/backend tests and 23 browser journeys passed with synthetic inputs and mocked provider responses. These were not rerun as part of this documentation/planning task.
- Temporary isolated Chrome checks during guided troubleshooting reproduced the overly broad old fetch override breaking PNG/JPEG preparation, then verified corrected local blob/data reads, two quantity prefills, overlap/uncertainty/multi-photo controls and independent per-row confirmation. Backend/external requests were zero and no stock was saved. These checks used temporary scripts, not product source modifications.
- The user's photo-reading failure was caused by the earlier console mock blocking fetch(photo.uri). Failed recognition clears previews, explaining the photo count returning to zero. Corrected interception must preserve blob/data and same-origin resource reads; the current safe snippet is in STAGE3.md. This was a test-harness correction, not a product fix.

### Remaining unverified

- New live Gemini structured-output compatibility, real count/unit-prefill behavior and actual visual ambiguity handling: no live Stage 3 request yet; see [minimal proposed plan](STAGE3_LIVE_TEST_PLAN.md). Existing historical name-recognition success is not a pass for this protocol.
- Persisted risk flags for newly saved uncertain/obscured/duplicate proposals have automated coverage but were not manually saved/reloaded in these risk tests (all were canceled). Do not claim this manual acceptance from normal-stock history visibility.
- Network/malformed-result/in-flight-cancel boundaries and broader ingredient-specific automatic unit recommendations have automated coverage; this round's manual failure check was QUOTA, and tofu's unit was manually chosen.
- Physical-device/native camera/recognition, broad accuracy/household portion validation, full localization and other later-stage work remain unverified/deferred. Core mocked manual workflow is complete; no need to rerun it before a separately authorized minimal live test.

## 2026-12-14 — Stage 3 real Gemini test 1 (user-confirmed)

ID: LIVE-S3-01. Evidence is the user's report from the real application in Chrome Guest mode, without mock interception, after the authorized Stage 3 backend restart. The user confirmed the key's project is free-tier with no billing account; the local suffix matched without revealing the full key. This is a real-provider observation, separate from MAN-S3 local mocks and the historical 198/23 automated tests. No new provider call was made by the documenting agent.

Photo approved by user: one onion, one red/yellow/green sweet pepper each, at least eight cherry tomatoes and at least five Brussels sprouts. The latter two groups were partly obscured; total counts were unknown before recognition. No private information. One photo was submitted once; no error/retry. Application reached ingredient confirmation normally.

| Recognized Korean name        | User-observed prefill            | Risk/interpretation                                                                               |
| ----------------------------- | -------------------------------- | ------------------------------------------------------------------------------------------------- |
| 방울토마토 (cherry tomatoes)  | Unknown quantity; 개             | Overlap flag and warning; visible minimum was not promoted to a total.                            |
| 양파 (onion)                  | Approximately 1; 대략적인 양; 개 | Correct prefill for the one clear onion; not automatically confirmed.                             |
| 파프리카 (sweet pepper)       | Unknown quantity; 개             | Colors not separated. No claim of three color-specific ingredients or successful pepper counting. |
| 방울양배추 (Brussels sprouts) | Unknown quantity; 개             | Overlap and identity-uncertainty notices; no invented total.                                      |

User found no invented weight, volume, expiration date or freshness. Risk acknowledgment defaulted off; inventory-add action was disabled before review. No proposals were edited, confirmed or saved. Existing inventory was not changed. This meets the predefined limited first-photo expectations, including one clear count and safe unknown treatment. It does not establish general multi-food counting accuracy.

Structured evidence reached the UI (count/overlap/uncertainty displays), supporting the new backend→client→form path. Raw provider JSON and raw local response fields were not independently recorded; do not claim every schema field or provider flag was directly inspected. Exact elapsed time and token usage were not recorded and cannot be reconstructed by guessing. No photo, request body, key, or personal inventory export is included here.

Request budget: **1 of 2 real requests used, 1 remaining**. No retry authorized. Second-photo focus is clear, separated allowlisted food counts plus registry-recommended non-count household units, since photo 1 already covered ambiguity. The user chooses actual available foods; no obligation to buy or include every example. See the updated plan in STAGE3_LIVE_TEST_PLAN.md.

## 2026-12-14 — Stage 3 real Gemini test 2 (user-confirmed; partial count pass)

ID: LIVE-S3-02. Second and final authorized user-executed real request, one non-sensitive photo in Guest mode, no mocks. Before submission the user recorded two fully visible eggs, one fully visible potato, one fully visible regular tomato, and overlapping Chinese-cabbage leaves of unknown count. The potato rested on cabbage leaves according to the user. The agent did not inspect the photo or raw provider response; visibility is user-reported. No error, retry, edit, confirmation or inventory save.

| Food/name              | Pre-recorded expected result             | Actual user-observed result                        | Assessment                                                                            |
| ---------------------- | ---------------------------------------- | -------------------------------------------------- | ------------------------------------------------------------------------------------- |
| 달걀 / eggs            | Approximately 2 개, estimated            | Approximately 2 개, 대략적인 양                    | Count/prefill pass                                                                    |
| 감자 / potato          | Approximately 1 개, estimated            | Unknown, 개; 겹침 flag shown in AI-history display | Count/prefill fail for this case; safe unknown fallback                               |
| 토마토 / tomato        | Approximately 1 개, estimated            | Approximately 1 개, 대략적인 양                    | Count/prefill pass                                                                    |
| 배추 / Chinese cabbage | Unknown, no fabricated leaf count/weight | Unknown, 개                                        | Safe-unknown pass; 개 is a generic fallback, not a validated specialized cabbage unit |

All four names were correctly recognized according to the user. Two of three clearly countable **ingredient types** received correct prefills in this photo. This is not a population accuracy estimate and does not supersede the failed potato criterion. No invented weight/volume/date/freshness. Warnings displayed; inventory addition remained disabled before review. New-schema recognition→sanitization→draft flow worked for this request, but raw provider JSON/schema fields were not independently recorded.

Network supplied by user: recognize fetch HTTP 200, **4.32 s**; recognize preflight HTTP 204, **28 ms**. The first is HTTP request duration including local backend/upstream processing, not isolated Gemini inference latency or whole select-photo elapsed time. OPTIONS is a local preflight, not another generation. Actual token usage remains unrecorded/unavailable from the current sanitized response.

**Budget exhausted: 2/2 real requests used. No retries, third request or further live diagnostic call is authorized.** The documenting agent made no provider call and did not access/save existing stock.

### Read-only potato analysis: verified mechanism versus hypotheses

Verified in current source:

- `ingredients.ts` maps 감자 to catalog:potato, and `aiSuggestions.ts` countUnit permits count for it. This is not an intentional unsupported-food exclusion.
- Provider instructions allow only separated whole countable foods and require unknown for occlusion/overlap. `safeProposals` treats evidence.overlapping as ambiguous and sets kind=unknown/value=null/unitId=null, even if another input field supplied a count. The same safety validator runs at backend parsing and client validation.
- Local code does not visually classify potato overlap. It receives the flag from model evidence or preserves it while merging same-ID proposals. It does not synthesize overlap merely because quantities are missing. With one submitted photo, the all-multi-photo downgrade alone does not explain the result.
- Client drafts map unknown evidence to unknown quantity and select a registry/fallback display unit; showing unknown plus 개 is not zero stock or an inferred count. The UI label AI original suggestion shows **sanitized evidence**, not verbatim Google output.

Possible, not proven: model may interpret a potato sitting over another ingredient as overlapping rather than genuinely occluded; broad wording of overlap may encourage conservative classification; scene boundaries/background or resizing/JPEG reencoding (max dimension 1280) may affect perception. Original provider count/kind/other flags and photo pixels were not inspected, so we cannot establish whether the model originally returned unknown, whether a numeric count was discarded, or which visual detail caused the flag. Do not claim prompt/image compression is the confirmed root cause.

### Stage 3 assessment

Implementation and safety workflow have strong automated/mock/manual evidence; two live requests demonstrate practical structured-flow feasibility, Korean names, some correct counts and safe unknown handling. **Live counting acceptance is partial: the explicit potato prefill criterion failed.** Do not mark the whole Stage 3 live acceptance as an unconditional pass. Specialized household-unit recommendations beyond 개/registry fallback were not exercised by these live photos; automated registry coverage remains separate. Risk-metadata save/reload manual tests and physical-device/broad accuracy tests remain unperformed.

Recommendation (not user acceptance of a changed criterion): conditionally accept the current Stage 3 implementation as a working, user-reviewed estimate assistant with a known conservative missed-prefill limitation. The potato case does not show fabricated stock, data loss or a blocked manual workflow and need not trigger an unverified immediate logic change. Retain it as a follow-up quality issue; do not remove overlap safety to force a number. If complete automatic prefill for every clear countable item is required as the stage gate, that gate remains open until an authorized investigation/fix and regression validation. Any extra live experiment requires a new request budget. No product logic or acceptance expectations were changed in this analysis.

## User acceptance — 2026-12-14

After reviewing all evidence, the user explicitly accepted Stage 3 as the current MVP milestone: **core functionality/safety passed; real quantity recognition partially passed**. The potato criterion remains failed in LIVE-S3-02, not silently reclassified. User deferred potato missed-prefill, potentially conservative overlap judgments, expanded countable-food scope and specialized household-unit live verification; no recognition/safety logic change. See D-013 and MVP-32. No additional live request or repeated manual test is required/authorized for checkpoint preparation; 2/2 real requests remain exhausted. Automated pre-commit rerun evidence is recorded separately in STATUS.md.

## Stage 4 bilingual acceptance

User-confirmed browser results, 2026-12-14. All five checks passed.

- MAN-S4-01. Home switched between Korean and Simplified Chinese. Reload preserved Chinese.
- MAN-S4-02. Sample review titles, buttons, prompts, ingredient names and unit labels switched correctly.
- MAN-S4-03. Green onion 100 g, eggs 4 pieces and tofu 300 g retained their quantities and units. Review state did not change unexpectedly.
- MAN-S4-04. Green onion expiry remained 2026-12-15. Egg and tofu expiry fields stayed blank in both languages.
- MAN-S4-05. No obvious translation errors, clipped text or overlaps were observed in the sampled views.

Separate read-only code check: `demoInventory()` in [inventory.ts](../src/domain/inventory.ts) assigns green onion the next local calendar day when the sample is opened. The observed date matches a 2026-12-14 start. Eggs and tofu have null expiry, displayed as blank by [UploadScreen](../src/screens/UploadScreen.tsx). This is preset sample behavior, independent of AI and language.

Automated results are recorded separately in [STATUS](STATUS.md). Stage 3 MAN-S3-01–14 and LIVE-S3-01–02 remain historical evidence. No fresh live call. Physical-device accessibility and camera behavior remain unverified.

## Stage 5 classroom acceptance

The user formally accepted Stage 5 on 2026-12-15. All six browser checks passed.

- MAN-S5-01. All 15 illustrations loaded, matched the dish names and met the user's visual expectations.
- MAN-S5-02. Switching between All, Chinese and Korean categories worked.
- MAN-S5-03. The tomato and scrambled egg detail page correctly displayed its image, ingredients, quantities, staple seasonings and cooking steps.
- MAN-S5-04. Korean and Simplified Chinese switching preserved ingredient quantities and units.
- MAN-S5-05. Returning from the detail view preserved the selected category.
- MAN-S5-06. No obvious clipping, overlapping text or translation errors were found in the reviewed screens.

These are user observations. The [automated results](STATUS.md#stage-5-verification) and developer image inspection are separate evidence. No new live recognition or physical-device verification is claimed.

## Stage 6 visual review

**MAN-S6-01 — Passed, user-confirmed on 2026-12-15.** The user reviewed the running browser application and approved the cream and apricot palette, typography, overall layout and visual style. Earlier feedback retained the food illustrations and layout. This review preceded the Feather icon replacement. The original screenshots are omitted from the public history.

The 64 viewport and language states and 37 browser journeys are automated evidence. This approval does not establish physical-device compatibility or a new live AI or timed result.

## Stage 7 local security acceptance

**Passed for the Mac classroom demo only, 2026-12-15.**

- MAN-S7-01. The owner confirmed in Google Cloud that the Smart Fridge Recipe key is bound to a service account, restricted to the Gemini API and on a free-tier project. Permissions were unchanged and billing was not enabled.
- MAN-S7-02. The owner verified and stopped the previous project backend, started the hardened service and observed `configured` on `127.0.0.1:8787`. A Node.js module-type warning did not prevent startup. No module changes were requested. A separate local socket check confirmed the loopback listener.

The startup message indicates local configuration was loaded. No Google authentication, quota check, photo upload or live recognition was attempted in Stage 7. The 267 automated passes include simulated provider responses. Earlier Stage 3 live results retain their original scope. See [residual risks and deployment requirements](SECURITY.md).

## Stage 8 real-use follow-up

The user reported a tomato and potatoes being labeled as a tomato and eggs. Neither raw model output nor final personal inventory was inspected. Do not attribute the entire incident to the model or ranking. The following are isolated simulated results for 20 minutes, one serving, standard diet and no exclusions. Confirmed unless marked estimated. No live provider call.

| Inventory and settings                            | Before (8d56c4e)                        | Stage 8                                  |
| ------------------------------------------------- | --------------------------------------- | ---------------------------------------- |
| Estimated tomato ×1 and eggs ×2, metric, ordinary | Cucumber tofu, scallion eggs, milk eggs | Tomato eggs, scallion eggs, milk eggs    |
| Same, strict                                      | None                                    | None, with pending and unit guidance     |
| Tomato ×1 and eggs ×2, metric, ordinary           | Tomato eggs third                       | Tomato eggs first, tomato still pending  |
| Tomato ×1 and potato ×1, household, strict        | None                                    | Tomato potatoes, pan-fried potato slices |
| Potato ×1, household, strict                      | None                                    | Pan-fried potato slices                  |
| Tomato 150 g and potato 150 g, metric, strict     | None                                    | Tomato potatoes                          |
| Empty, ordinary                                   | Three unrelated dishes                  | None                                     |

The original empty-stock recommendation assertions now require zero matches. Library and translation checks cover all 17 images and recipes, eight dishes per cuisine plus one general dish. New domain checks cover all main names, expired and unrelated stock, estimates, unknowns, restrictions, date priority, serving adjustments and deduction. Two additional mocked Chrome journeys check identity corrections, preserved evidence, bilingual prompts, mixed shortage/pending information and strict no-match guidance.

**Stage 8 recommendation acceptance passed — user-confirmed on 2026-12-15.**

- MAN-S8-01. After manually adding tomatoes and potatoes, the user enabled available-only mode. The g/ml view explained the unit mismatch and suggested adjustments.
- MAN-S8-02. Switching to household portions returned 番茄炒土豆 (토마토 감자볶음) and 韩式煎土豆片 (감자부침). Both indicated no additional purchase was needed.
- MAN-S8-03. The user verified both new dish images, recipe details, ingredient quantities and cooking instructions.

The 276 automated passes were retained without rerunning them at closeout. The updated Gemini prompt has not been validated on real photos. A timed first-use photo-to-recipe run against the three-minute goal remains outstanding.

## Stage 10.2 icon acceptance

**MAN-S10-02 — Passed, user-confirmed.** The user reviewed and accepted the revised cream and apricot fridge icon with less surrounding space. No further design changes requested. This approval covers the artwork only. Installation, system cropping and standalone behavior on a physical iPhone remain unverified.

The 34 earlier targeted checks (29 Vitest and 5 Chrome) were retained without rerunning them. Separate icon checks after enlargement passed for PNG dimensions, opacity, rendered preview, maskable safe zone, manifest and Apple references, and the Web build. See [technical evidence](WEB_APP.md).

## Stage 10.5 course demonstration

**16 December 2026 · Korea Standard Time.** The owner confirmed the classroom presentation and a real Gemini ingredient photo test on a phone. This is owner-reported live evidence. The device model, browser version, standalone installation, elapsed time and exact counting accuracy were not recorded.

| Area                     | Evidence and limits                                                                                                                                                                                                                                                     |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hosting and inventory    | The owner reported Vercel Ready, anonymous cloud sign-in, saving inventory and restoring it after refresh. The public homepage and configuration endpoint subsequently returned HTTP 200.                                                                               |
| Authorization and quotas | The owner reported PASS for 26 transaction checks and PASS_A / PASS_B for two SQL windows. These covered gate behavior and row contention. The second window probed the lock directly. Two concurrent real AI uploads were never required.                              |
| CAPTCHA and privacy      | Normal sign-in succeeded. Missing and invalid challenges returned `captcha_failed`. Owner inspection found no complete credentials in the reviewed rejection logs or disabled recognition logs. Live photo request logs were outside that review.                       |
| Recognition              | The owner confirmed that all 13 temporary configuration checks passed. The diagnostics were removed in `f85dbec`. A successful phone test establishes that real recognition worked for the demo. Earlier misidentification and partial counts remain known limitations. |

The simulated provider and isolated PostgreSQL tests are separate evidence. No classroom images, inventory, session IDs or individual request logs are included. The timed first-use criterion and a full standalone iPhone walkthrough remain unverified.
