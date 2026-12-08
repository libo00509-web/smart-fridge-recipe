# Stage 2 — Inventory, recipes, servings and usage

Scope: Stage 2 only, based on local checkpoint `b6fc978`. No AI quantity recognition, batch ingredient confirmation, full bilingual interface, recipe expansion, Figma/template redesign, real provider calls, paid services, dependency upgrades, push or deployment. A subsequent user-authorized local checkpoint records this completed scope after validation. Existing visual tokens, cards, controls and assets are reused.

## Inventory workflow

The app now calls canonical `loadInventoryV2` / `saveInventoryV2` instead of projecting into the Stage 1 legacy adapter. Original v1 bytes, v2 authoritative precedence, strict validation and repeatable migration are unchanged. Historical adapters remain available for legacy callers/tests but are not the screen data path.

The form offers Korean everyday labels for all twelve stored unit IDs: 개, 모, 대, 봉, 팩, 줌, 조각, 컵, 큰술, 작은술, g and ml. Recommended units depend on ingredient identity. A new blank manual name can select its preferred unit while the amount is blank; explicit user unit choices are preserved. Name-only AI proposals stay name-only, with blank quantities and existing per-item review; no numeric provider schema or prompt changed.

Natural-language quantity choices are **직접 입력**, **대략적인 양**, **수량 모름**. Unknown can have an explicitly unselected unit (**미선택**). Hidden input is never saved as the unknown amount; it is null. Known amounts require positive finite values; fractional amounts such as 0.25 are supported. Estimated inventory is prefixed 약 after editing, refresh and numeric deductions. Unknown entries display 수량 모름, not zero. Empty dates remain allowed. Known aliases display a normalized Korean name; custom names retain their original spelling/identity. Editing unchanged migrated fields preserves original names, IDs, dates and provenance.

Saving still requires explicit user action. AI rows retain individual review controls: no Stage 3 batch confirmation was added. Returning an item from unknown/estimated to directly entered quantity requires the user to explicitly change the quantity option and supply the number; recipe sufficiency confirmation never does this.

## Matching and restrictions

`domain/recipesV2.ts` matches stable ingredient IDs and returns four states per requirement:

| State        | Korean label | Meaning                                                                                                        |
| ------------ | ------------ | -------------------------------------------------------------------------------------------------------------- |
| sufficient   | 충분         | Compatible confirmed amount covers the need, or the user explicitly verified this recipe's sufficiency.        |
| insufficient | 부족         | Only comparable confirmed amounts exist and their sum is short; an exact shortage is available.                |
| verify       | 확인 필요    | Food is recorded, but unknown/estimated amounts or incompatible units prevent a reliable shortage calculation. |
| unavailable  | 재고 없음    | No usable batch exists; past-date batches do not count.                                                        |

Confirmed compatible stock can establish sufficiency even if other batches are unknown; estimates/unknown amounts are never added to the confirmed subtotal. Pending rows have null available/shortage values, not fake zero stock or an invented shopping quantity. Expired batches cannot be verified into usable inventory. There is no household↔grams/ml conversion, standard-cup assumption, or package-size inference.

Normal recommendations may include pending candidates and visibly mark the number needing verification. The existing at-most-two **definite** missing/insufficient ingredient-name limit remains; pending ingredients are tracked separately rather than mislabeled as purchases. Available-only mode excludes pending and definite shortages. Allergy/avoidance, dietary metadata and time limits remain hard exclusions, before scoring. Top-three deterministic ranking remains; confirmed coverage and valid use-soon contributions earn priority, not an unreviewed estimate. Compatible legacy metric inputs preserve existing recommendation results.

Detail switches let the user state that a pending ingredient is enough **for this recipe, serving count and inventory snapshot**. That changes qualitative eligibility only: no numeric quantity, precision, conversion or stock is written. The screen shows this distinction and blocks cooking completion while verification is pending. Definite shortages still require separate acquisition/stock edits; the switches cannot invent absent or expired food.

Verification is in memory only. It is invalidated by changes to inventory, servings or metric/household mode, and is lost on reload. It does not bypass allergy/diet/time filters. After confirming, return and request recommendations again if filtering in available-only mode.

## Reviewed fifteen-recipe household variants

Metric ingredients remain byte-for-byte unchanged in the original catalog. Household quantities below are separately authored one-serving cooking expressions, **not mathematical equivalents** of the metric list. Keep the two modes distinct. No new recipe IDs, photos or menu features were added. Food size, cut size, product blocks, handfuls and vessels vary; portions using them need the explicit verification above rather than automatic compatibility with null bases.

| Existing recipe   | Household expression for one serving                                      |
| ----------------- | ------------------------------------------------------------------------- |
| 대파 두부볶음     | 두부 0.5 모, 대파 0.5 대                                                  |
| 대파 달걀볶음     | 달걀 2 개, 대파 0.25 대                                                   |
| 두부 달걀국       | 두부 0.5 모, 달걀 1 개, 대파 0.25 대                                      |
| 감자 양파볶음     | 감자 1 개, 양파 0.25 개                                                   |
| 토마토 달걀볶음   | 토마토 1 개, 달걀 2 개                                                    |
| 두부 버섯볶음     | 두부 0.5 모, 버섯 1 줌                                                    |
| 애호박 양파볶음   | 애호박 0.5 개, 양파 0.25 개                                               |
| 양배추 달걀전     | 잘게 썬 양배추 1 컵, 달걀 2 개                                            |
| 달걀 볶음밥       | 익힌 밥 1 컵, 달걀 1 개, 대파 0.25 대                                     |
| 당근 양파 볶음밥  | 익힌 밥 1 컵, 당근 0.25 개, 양파 0.25 개                                  |
| 감자 대파국       | 감자 1 개, 대파 0.25 대                                                   |
| 오이 두부무침     | 오이 0.5 개, 두부 0.5 모                                                  |
| 브로콜리 마늘볶음 | 작게 나눈 브로콜리 1 컵, 마늘 2 조각 (한 쪽을 한 조각으로 셈)             |
| 우유 스크램블에그 | 달걀 2 개, 우유 2 큰술 (계량 도구 직접 확인)                              |
| 닭고기 양배추볶음 | 작게 썬 닭고기 1 줌, 썬 양배추 1 컵, 마늘 2 조각 (한 쪽을 한 조각으로 셈) |

Serving adjustment multiplies the chosen variant only, keeping fractions, not rounding up whole items or editing inventory. Step text, time/allergy/diet metadata, staples and original metric amounts are preserved. These household serving drafts are not nutrition/weight standards or a real cooking-validation claim; physical cooking/portion testing remains unverified. 봉/팩 and the other units are fully available for inventory even where a recipe does not require that expression.

## Usage, disposal and safety

- Confirmed compatible recipe amounts are proposed using earliest dated usable batches, without exceeding each batch or required quantity. Unknown, estimated and unmatched-unit batches receive no numeric consumption guess (unknown stays blank; other unresolved rows start at zero and require manual input).
- The user can enter actual usage in that **inventory batch's unit**, leave it unchanged, explicitly record the remaining amount as unknown, or select all used/discarded. No required-gram amount is silently converted into a count/package deduction.
- Numeric operations require finite nonnegative usage not exceeding recorded stock. Estimated arithmetic preserves estimated state. Unknown stock cannot undergo arithmetic; it can remain unknown or be explicitly marked all used. A known/estimated partial use with unmeasured remainder can explicitly become unknown instead of falsely retaining the original number.
- Only exact arithmetic depletion or the explicit all-used/discard action removes a batch. Small positive quantities are retained; unsafe/unrepresentable floating-point operations fail rather than store a nonfinite result or invent a remainder. Preview shows the expected remaining quantity and preserves approximate labels.
- Usage drafts include a batch snapshot. Duplicate IDs, absent/stale batches and invalid actions fail as a whole; inputs are not mutated. Back/cancel writes nothing. The controller retains the save lock and exits after successful cooking save, preventing repeated confirmation from deducting twice.
- Canonical saves capture an expected full snapshot before queueing; a mismatching current store is refused and asks for reload. This improves stale-write detection but is not a cross-tab compare-and-swap transaction. Migration/schema/backup policy remains Stage 1's; no v1 overwrite or automatic stale recovery.

## Manual browser testing (no AI calls needed)

Prefer a private/incognito browser context for test stock; do not reset or discard personal inventory. Startup remains in README: local backend if needed and web on port 8081, or regenerate dist and use the existing static preview. The following can all be tested with **식재료 직접 입력**; do not press the Google upload consent button for this test.

1. Enter 토마토 2 개 and 달걀 4 개 using 직접 입력, leaving dates blank. Recommend with 가정용 단위, 2인분 and 보유 식재료만 사용. Open 토마토 달걀볶음: needs should be 2 개 and 4 개. Finish cooking, change actual tomato usage to 1, save. Tomato should remain 1 개, eggs should be removed; reload and verify.
2. Add 두부 as 대략적인 양, 1 모. Edit → 폐기 처리 → enter 0.25. After save/reload it should show 약 0.75 모, not confirmed 0.75 or any gram equivalent.
3. Add a food with 수량 모름, optionally choosing 미선택 for the unit. Save with no date. It should show 수량 모름 and survive reload/edit. 사용 처리 must not offer arithmetic on an unknown amount. Keeping it preserves null; choosing 모두 사용 explicitly removes it.
4. For known stock, choose 남은 양 모름으로 기록 after partial use. The item remains with null value, not the obsolete exact balance. Try overuse/negative input separately: save must be blocked and stock unchanged.
5. With estimated tomato and confirmed eggs, use household mode in normal recommendations. The recipe must show 확인 필요, no exact tomato shortage, and block completion until the tomato sufficiency switch is checked. Change servings and return: confirmation must be requested again. At cooking, estimated tomato has no auto-guessed usage; enter actual use yourself and check the remainder still says 약.
6. Check allergy/vegan exclusions and a user-entered date before today: those batches must not become usable by a sufficiency switch. Check choosing another mode changes recipe expressions only, not stored amounts or unit IDs.
7. Original sample demonstration still needs each sample's 확인 완료; real AI integration remains names-only with individual review and manual fallback.

Automated evidence, any corrected test expectations and remaining limitations are recorded in STATUS.md. Physical devices, broad real-photo accuracy, actual household cooking/portion testing and full i18n remain outside this task.

## User acceptance

On 2026-12-08 the user confirmed all ten Stage 2 browser scenarios passed, including egg deduction 4→2, estimated green onion 2→1.75 with precision preserved, unchanged unused/unknown stock and refresh persistence. See MAN-S2-01–10 in [MANUAL_TESTING](MANUAL_TESTING.md). The checklist above remains a reproducible guide; physical-device testing and later AI/localization work remain deferred.
