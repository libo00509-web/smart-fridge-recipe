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

## Remaining work

| Work                           | Task   | Current boundary                                                                                                                                          |
| ------------------------------ | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Real AI ingredient recognition | MVP-07 | Provider/server integration, actual retention disclosure, and live recognition verification remain unfinished.                                            |
| Actual recipe images           | MVP-11 | Recipe images remain placeholders; actual image assets have not been delivered or verified.                                                               |
| UI and UX improvements         | MVP-12 | Record and prioritize improvements before changing the interface. Passing functional scenarios is not completion of UX review.                            |
| Intermittent missing icons     | MVP-13 | Previously observed; frequency, affected environments, and root cause are unconfirmed. Earlier successful icon checks do not close an intermittent issue. |
| Physical mobile-device testing | MVP-09 | Actual iOS/Android hardware checks remain outstanding; browser results must not be labeled as native-device passes.                                       |

MVP-08 remains open for final acceptance, including the real photo-recognition journey. The pre-existing dependency advisory review (MVP-10) also remains open.

## Scope of this documentation update

- Record results and outstanding tasks only; no application logic, visual design, inventory, or Figma changes.
- Do not connect paid services, create commits, or push to GitHub without the user's approval.
- No application tests or builds were rerun for this documentation-only update. Documentation formatting, links, Git state, and application-file integrity are checked separately in the handoff.

For future testing rounds, append a dated report with the evidence actually available. Keep user-reported results distinct from agent-executed checks and leave unverified environments explicit.
