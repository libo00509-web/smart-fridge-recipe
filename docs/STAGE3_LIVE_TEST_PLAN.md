# Stage 3 minimal live Gemini test — authorized two-request limit

Recorded 2026-12-13 (Asia/Seoul). Preserve checkpoint `03cba6e`, original PRD, current inventory and all existing uncommitted implementation. The initial plan below was proposed on 2026-12-13. The user subsequently authorized up to two real single-photo requests after verifying the key project has no billing account. See the dated execution update below; the final execution report now records 2/2 used and no remaining request authorization. No application logic, dependency, paid service, deployment or Stage 4 changes.

## Read-only version verification

- Frontend: Python PID 74865, started 2026-12-02, serves current files from `dist/` on 127.0.0.1:8081. A static server need not restart after files change. GET index and script bytes match the latest local Stage 3 build: `index-3109764eea5e10ebb584d709f8cea116.js`. Disk export dated 2026-12-08 14:30:18. No frontend rebuild/restart is needed while source/build remain unchanged.
- Backend: Node PID 97591, started 2026-12-07 11:56:48; source `server/recognition.ts` changed on 2026-12-08 13:36:19 and shared validator at 14:30:12. This process predates Stage 3 and is not evidence of the new in-memory implementation. Restart is required before live testing. No version endpoint exists; do not use a successful old names-only response as proof of new-schema compatibility.
- Current model remains `gemini-3.5-flash-lite`, server-only key from `.env.local`. No provider endpoint was called, no key displayed and no process restarted during this review. Local inspection cannot establish the Google project's billing/free-tier status; user must confirm it remains unbilled in AI Studio before authorization.

## Exact authorization boundary

Request explicit authorization to (a) stop/restart the existing loopback backend and (b) send **at most two real Gemini generateContent requests**, each with one approved non-sensitive image and explicit UI consent, using the existing free/unbilled project only. Authorization must not include paid fallback, billing changes, automatic retries, extra connectivity/model-list/text requests, inventory saves or code changes. On any quota/authentication/schema/service error, stop and report; do not use the second image to retry the first. Any extra request or product fix requires separate approval.

The user chooses/approves the two images. Do not assume supplied photos are non-sensitive. Do not inspect or transmit unrelated personal files. At initial planning, permission was documentation/read-only only. Subsequent explicit authorization is recorded in the execution update; no extra request or retry is authorized.

## Preparation after authorization (zero Gemini requests)

1. Keep the normal browser and existing mock-test inventory untouched. Open Chrome **Guest mode** using the profile menu → Guest (访客). Ordinary incognito windows may share existing incognito storage; merely opening another incognito window is not sufficient isolation. Confirm the guest profile shows no existing inventory. Do not clear any user's storage.
2. In the terminal running the old recognition backend press Ctrl+C. If that terminal is unavailable, identify the exact process with `lsof -nP -iTCP:8787 -sTCP:LISTEN`; arrange a targeted graceful stop only after the restart authorization. Do not kill unrelated Node processes or start a second listener.
3. Start from the repository:

   ```sh
   cd ~/workspaces/smart-fridge-recipe
   npm run server
   ```

   Expect loopback 127.0.0.1:8787 and configured status, without a key value. If missing configuration, port conflict or runtime import error appears, stop; do not print `.env.local`. Verify the new process started after current source changes. Keep the already valid frontend on 8081; do not start Expo on the occupied port.

4. In Guest mode open `http://127.0.0.1:8081`. Use a fresh page with native fetch: do not paste mock snippets. Reopening a fresh guest session/page avoids the old overridden fetch. Keep DevTools Network open, clear its visible list and filter `/api/recognize`. Request/response bodies may contain photo data: do not export HAR, copy request payloads, or persist photos in project files. The app key never appears in browser requests.
5. Prepare two separate photos of the **same known arrangement**: four whole eggs, two whole tomatoes, one potato, one onion and a visible tofu block. A simpler assortment is acceptable if its expected counts are recorded first; reduce the number of food types if crowded. No people, addresses or private documents. Photo A shows the countable items separated and fully visible; photo B partially covers some tomatoes/onion with an opaque cloth or paper, retaining some identifiable food. No instruction text is needed. Do not ask the model to guess hidden totals. Submit each photo alone in a separate request, not as a multi-photo group (the application deliberately downgrades every multi-photo input).
6. Record AI Studio usage before testing if available; no extra API request is needed for this. The dashboard may update later. The historical user quota report is not a fresh verification or guarantee of remaining free quota.

## Request 1 — clear ingredients and new response contract

1. Select only Photo A. Confirm preview count is 1. Selection alone must not contact the backend.
2. Click AI 식재료 인식 시작, read the disclosure and click 동의하고 Google로 전송 **once**. Do not double-click or retry.
3. In Network record one POST status and duration. A CORS OPTIONS request is local preflight, not a Gemini generation. Inspect the response without copying image request content: expect proposals with evidence fields (`kind`, value, unitId, flags, photoIndices). Legacy names-only success is insufficient and must be reported as compatibility not established.
4. Expected Korean names include 달걀, 토마토, 감자, 양파 and 두부 where visibly identifiable. For a correct fully visible count, egg 4/count, tomato 2/count, potato 1/count and onion 1/count should reach the UI; a visible_count or reasonable estimated_count remains **estimated** in the UI, never automatically confirmed. If the model gives unknown or incorrect counts, record the actual output as inconclusive/miscount; do not change the expected answer after seeing it or repeat the request until correct.
5. Tofu quantity remains unknown. Expected household unit recommendations: 개 for the countable foods and 모 for tofu. These recommendations are registry/application behavior, not proof that the model measured a block or its weight. No grams/ml, dates or freshness should be invented. Inspect prefilled form values before any edits or confirmations; do not click 재고에 추가.
6. Record each expected/actual name, sanitized evidence kind/count/unit/flags, UI quantity state and prefill; no personal image or key in reports. Exit/cancel the draft without saving.

## Request 2 — obscured/uncertain input

Proceed only if request 1 has no blocking protocol/service failure and the second request remains authorized.

1. Select only Photo B, consent once and make one request. Record actual status/duration and evidence, as above.
2. Partly hidden/overlapping ingredients should carry unknown quantity with null value or be omitted when not identifiable; uncertain identity should be flagged. Hidden ground-truth totals must not be filled as exact numbers. Clearly visible unrelated items can still receive estimates. No exact weight/volume/expiry/freshness inference is allowed.
3. Structural validation can downgrade flagged overlaps/uncertainty but cannot prove visual truth if the provider incorrectly marks an obscured count certain. Such a case is a model failure/limitation, not an automatic pass. Do not require a specific uncertain food name when the image is not identifiable.
4. Confirm UI follows sanitized evidence (unknown is not zero; risks visible; no save before review), then cancel. Do not save, recook or repeat batch confirmation/persistence tests already passed with mocks.
5. Close the guest session. Existing normal/incognito inventory must remain untouched. Note backend remains running unless separately stopped; no automatic repeated calls occur.

## Usage budget and reporting

- Planned maximum: **two provider requests total**, one photo per request; first failure stops the sequence. No model discovery, connectivity text test, retry, countTokens request or multi-photo test.
- Model output ceiling in current code: 4096 tokens/request, thus at most 8192 configured output tokens over two requests. This is an output cap, not a promise of actual token usage, total cost or visual quality. Input/system/image tokens depend on the prepared images and provider accounting; image resizing is bounded at 1280×1280, not a fixed token count.
- Current backend returns sanitized proposals and does not expose usageMetadata. Browser Network supplies local end-to-end timing, not pure provider latency. Exact token usage cannot be asserted from this UI; use available dashboard metrics after they settle, explicitly noting aggregation/delay. Do not modify product logging or expose a key to obtain usage numbers.
- User must keep the existing project unbilled/free. The backend does not verify or enable billing; no paid fallback exists. If payment or billing activation is requested, stop. Two requests may still consume free quota, including unsuccessful/aborted processing; do not promise zero usage for failures.
- Report compatibility, visible-count results per food, units, ambiguity behavior, prefill, request count/status/timing and available usage evidence separately. Two photos establish limited feasibility only, not broad accuracy, model calibration or physical-device acceptance.

## Acceptance and stop condition

A useful limited pass requires the new structured protocol to work and the actual displayed values/states to match its safe interpretation, correct visible counts for the tested foods, appropriate app-recommended units, no fabricated measurements/dates and safe unknown/uncertain handling in Photo B. Any mismatch is recorded as failed/inconclusive and investigated separately without silently retrying or changing code. No existing inventory is written. Full bilingual requirements remain future MVP-23; no Stage 4, commit, push or deploy.

## Execution update — 2026-12-14 (supersedes the original photo order)

- User verified AI Studio free-tier project with no billing account and matched local key suffix without revealing a full key. Backend old PID 97591 was gracefully stopped; `npm run server` started Stage 3 PID 49887 on 127.0.0.1:8787 at 2026-12-14 09:46:57. Configured startup and local OPTIONS 204 with the permitted origin were checked. OPTIONS consumed no Gemini generation. Frontend latest Stage 3 export remains the existing static build; no product source changes.
- User approved and submitted one real photo of available foods (not the originally suggested fixed assortment). Request 1 succeeded: onion approximately one, obscured cherry tomatoes and Brussels sprouts unknown with risk flags, peppers grouped under 파프리카 and unknown. No invented measurements/dates/freshness; no edits/confirmation/save. See LIVE-S3-01 in MANUAL_TESTING.md. Timing and exact tokens unavailable; raw response fields not independently recorded.
- At the request-1 handoff, budget was 1/2 used. Do not repeat the successful obscured-photo test. The **second and final** request should emphasize clear separated counts and household-unit defaults instead. This is a test-input/scope refinement within the same two-request authorization, not a product change or additional quota authorization.

### Revised request 2 — preparation and expected observations

1. Cancel the current draft and return to the Guest-mode homepage; do not save. Keep mocks absent. Prepare one non-sensitive photo from foods actually available; no purchase or fixed assortment required.
2. Prefer two or more allowlisted clearly separated whole foods from eggs/달걀, regular tomatoes/토마토, potatoes/감자, onions/양파, carrots/당근, cucumbers/오이 or zucchini/애호박. Known visible whole green onions/대파 can also test 대. Keep all selected items fully visible and individually distinguishable. Cherry tomatoes, peppers and Brussels sprouts are not count-allowlisted as those exact recognized names; do not use them as the principal counting test or promise counts for them.
3. If available, add one clearly identifiable non-count food such as tofu/두부 or mushrooms/버섯 to inspect recommended 모 or 줌 (milk/우유 recommends 컵 but opaque packaging cannot prove contents). Unknown quantity is expected; no guessed blocks/handfuls/cups/grams/ml. These are application registry recommendations, not physical quantities measured by Gemini. Exact recognized-name/alias mapping affects the recommendation; record unexpected names/default units rather than forcing a pass.
4. Before sending, the user reports the selected foods and independently known counts, approves the photo and confirms preview shows exactly one image. No hidden count minima, folded stalk bundles or partially cut pieces. If only one countable type is available, record the reduced coverage rather than assert multiple-type counting passed.
5. After that preparation is checked, consent/click once for the remaining request. Optionally open DevTools Network beforehand and note the POST duration without copying/uploading request image contents. Provider request count stays capped at two; no additional timing-only request.
6. Before editing or confirming, compare prefilled Korean names, quantity values/states/units against the pre-recorded counts. Correct count defaults to estimated, not confirmed; no artificial measurement/date/freshness. New evidence in the local response can be inspected if desired without exporting the photo payload. Pure provider latency and precise tokens remain unavailable from this frontend.
7. Report actual results and any mismatch, then cancel without saving. Any error stops testing with no retry. After this request, budget is exhausted regardless of outcome; further requests require separate authorization. No repeated mocked flow/cooking/persistence check or Stage 4 work is needed for this narrow live round.

## Final execution result — 2026-12-14

Both authorized requests are complete; **remaining live budget zero**. LIVE-S3-01 passed its limited first-photo expectations. LIVE-S3-02 returned HTTP 200 (4.32 s) with local preflight 204 (28 ms): eggs approximately 2/count and tomato approximately 1/count correct, potato unknown/count unit with overlap flag rather than expected approximately 1, Chinese cabbage unknown/count fallback as expected. Four names correct per user; count prefills passed for two of three clear ingredient types in this second photo. No invented measurements/dates/freshness, no edits/confirmations/inventory saves. Exact tokens and raw provider JSON not recorded.

Outcome: structured browser flow and safe fallbacks demonstrated, **not a full live-count pass**. The original per-food potato expectation remains failed; do not relabel unknown as a successful count. No non-count registry household recommendation (e.g. tofu 모) was actually live-tested; Chinese cabbage generic 개 is not proof of that requirement. Read-only mechanism/hypotheses and conditional-acceptance recommendation are in MANUAL_TESTING.md. Keep possible overlap false positive as a tracked quality issue; no immediate safety-rule bypass, live retest, code change, commit or Stage 4. Additional requests require explicit new authorization.

## Round closed and accepted with limitations — 2026-12-14

User accepted the current MVP milestone with core/safety passed and live count recognition partially passed (D-013). This closes the authorized two-request round, not the outstanding quality issues. No further test photo submission, retry or provider call is permitted without new authorization. Proceed only with mock-only checkpoint verification, preserve all outcomes, and wait for Git commit approval. See MVP-32 for deferred missed-count/overlap/count-scope/unit-validation work.
