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
