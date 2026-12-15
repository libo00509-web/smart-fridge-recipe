# Stage 3 — Reviewed AI count suggestions and batch confirmation

> Historical Stage 3 record. The two live trials closed on 2026-12-14. Stage 4 later delivered bilingual switching and Stage 5 added the illustrated library. See [current status](STATUS.md) for present scope.

Implemented scope: MVP-18/MVP-20, based on local checkpoint `03cba6e`. No Stage 4, full bilingual UI, design/template changes, recipe expansion, deployment or new dependencies. No live Gemini call or paid service was used during development. Original PRD and earlier history remain unchanged.

## Quantity contract and conservative behavior

The same loopback backend/model now asks for a structured `proposals` array. Each item has a Korean name, identity uncertainty and `evidence`: kind (`visible_count`, `estimated_count`, `unknown`), integer value or null, count/stalk unit or null, uncertainty/overlap/possible-duplicate flags and request-local photo indices. Backend and frontend independently validate and sanitize this shared contract. Arbitrary weights, volumes, dates, freshness, extra fields, out-of-range indices and invalid counts are not accepted. Counts are positive integers at most 100; larger/invalid outputs fail safely rather than silently clamp.

- Allowlisted whole, separated ingredients: eggs, potatoes, tomatoes, onions/red onions, carrots, cucumbers and zucchini use 개; whole green onions use 대. Cut pieces/hidden package contents must not be inferred. Other foods receive unknown quantity and a recommended editable unit from the ingredient registry (e.g. tofu 모, milk 컵). Custom foods fall back to editable 개 without assigning a number.
- Visible counts and approximate separated counts prefill **estimated**, not confirmed, quantities. Accepting a proposal preserves its estimated precision. Users can edit values/units, choose unknown, or explicitly select directly entered/confirmed after checking themselves. No automatic household-to-weight conversion exists.
- Identity uncertainty, overlap or potential repeats downgrade numeric suggestions to unknown. **Every multi-photo request is conservatively treated as potential duplication**, even if the provider fails to flag it; quantities are unknown. This sacrifices some convenience to avoid inventing a total. No spatial object tracking/cross-photo identity proof is claimed.
- Same stable ingredient IDs/known aliases are collapsed into a single proposal with unknown quantity and combined risk flags/photo indices, never summed. Different varieties keep distinct IDs. Same-name existing inventory is not merged or deducted: warn and require explicit review; delete a duplicate proposal or confirm it is a separate batch.
- Old names-only backend responses remain supported: blank manually entered amounts, explicit review and unknown evidence. They are a compatibility path, not proof that the new backend/prompt is running. Restart the backend only when real testing is separately authorized.

## Review and inventory

Cards retain per-item confirmation and add **전체 확인 완료**. Batch confirmation validates all rows; invalid fields cannot be skipped. Uncertain/overlap/duplicate risks require an explicit **주의 항목 일괄 확인** acknowledgment. Individual confirmation also states that warning items and separate-stock identity must be checked. Removing/adding/correcting ingredients remains available. Editing reviewed fields invalidates review, including date-only edits. Confirmation alone writes nothing: **재고에 추가** performs one guarded whole-list save using the existing lock/snapshot protection. Cancel writes nothing; saving failure retains proposals for correction/retry. There is no silent save of an unreviewed AI proposal.

Quantity `source` now also accepts `ai`; optional `quantity.ai` retains the sanitized original suggested kind/count/unit, recognized Korean name, uncertainty/overlap/duplicate flags and request-local photo indices. No image, image URL, EXIF or secret is stored. An unchanged accepted suggestion has source ai; manual corrections/usage have source manual while retaining AI history. Existing quantities without this optional metadata remain valid. Editing, serialization, unknown-remainder changes and numeric deductions preserve AI history. Estimated deduction remains estimated; unknown is never zero.

Stage 2 matching/serving/deduction rules are unchanged. Saved AI estimates still require recipe sufficiency verification; batch review never bypasses allergy/diet/expiry or changes units/precision. Stable ingredient/unit IDs remain the domain identity. Korean/Simplified Chinese switching, all text translations and persisted language preference remain future MVP-23 requirements.

## Storage/rollback boundary

No new storage key or destructive migration is needed: old v2 and original v1 backups are preserved. Optional quantity metadata extends v2. **Earlier checkpoints cannot read the new ai source/evidence** and will fail closed rather than drop it. Do not run an old client on a browser containing new AI-provenance inventory expecting rollback compatibility; retain the current data and separately plan recovery. Cross-tab atomic transactions/sync remain unavailable, as in Stage 2. User-reported past tests remain historical evidence, not proof of Stage 3 live AI accuracy.

## Startup and mock-only manual browser testing

Use a private browser window so your personal inventory is unaffected. `npm run build` then `python3 -m http.server 8081 --bind 127.0.0.1 --directory dist`, or `npm run web -- --port 8081`, following README. Do not start a duplicate server on an occupied port. **No recognition backend is needed for the mock procedure below. Do not make a real Google request until separately authorized.**

The automated visible-browser option is `npm run test:e2e -- --headed -g 'AI counts batch review'`; it intercepts the recognition request and uses synthetic pixels. To click through manually without Google, open `http://127.0.0.1:8081`, then the browser developer console and paste this local-only interceptor:

```js
(() => {
  const nativeFetch = window.fetch.bind(window);
  const proposal = (name, value) => ({
    name,
    uncertain: false,
    evidence: {
      kind: 'visible_count',
      value,
      unitId: 'count',
      uncertain: false,
      overlapping: false,
      possibleDuplicate: false,
      photoIndices: [0],
    },
  });
  window.fridgeMock = [proposal('토마토', 2), proposal('달걀', 4)];
  window.fridgeMockStats = { mocked: 0, local: 0, blocked: 0 };
  window.fetch = async (input, options) => {
    const raw = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    const url = new URL(raw, location.href);
    if (url.origin === 'http://127.0.0.1:8787' && url.pathname === '/api/recognize') {
      window.fridgeMockStats.mocked++;
      return new Response(JSON.stringify({ proposals: window.fridgeMock }), {
        headers: { 'Content-Type': 'application/json' },
      });
    }
    if (url.protocol === 'blob:' || url.protocol === 'data:' || url.origin === location.origin) {
      window.fridgeMockStats.local++;
      return nativeFetch(input, options);
    }
    window.fridgeMockStats.blocked++;
    throw new Error('Mock mode: external request blocked');
  };
  console.info(
    'LOCAL MOCK ACTIVE: local images allowed; recognition mocked; external fetch blocked.',
  );
})();
```

This changes only the current private-window runtime, not application/project files or production logic. With the mock installed, the existing Google consent control is still shown but fetch is intercepted before transmission. Check Network: no request to the backend/Google is sent. **Reload removes interception**, so after refreshing test saved inventory only, or reinstall the snippet before recognition. Do not paste an API key into the console.

1. Choose a non-sensitive synthetic/plain test image using 앨범에서 선택, then AI 식재료 인식 시작 and the consent button. Expect 토마토 약 2 개 and 달걀 약 4 개 in editable draft fields, blank expiration dates, and disabled 재고에 추가.
2. Click 전체 확인 완료: save becomes available but nothing is stored yet. Change tomato to 3: review must become required again. Confirm again, then 재고에 추가. Expect estimated stock, AI history, no invented dates; refresh and inspect the same inventory.
3. Use normal recommendations (available-only excludes unverified estimates), household units, two servings. Stage 2 top-three ranking is unchanged and gives unchecked estimates no confirmed-coverage credit, so a desired recipe may not appear immediately. For a deterministic tomato/egg test, set 피하고 싶은 식재료 to `오이, 대파, 우유, 양파, 버섯, 양배추, 마늘`, then recommend. tomato/eggs need contextual sufficiency confirmation before cooking. Actual usage starts at zero for estimates; enter tomato 1 and eggs 2. Save, refresh: tomato 약 2 and eggs 약 2 remain, with original AI suggestions retained in edit/history. Allergy/expired-stock restrictions must still apply.
4. Reinstall the interceptor after refresh. To test uncertainty, set `window.fridgeMock[0].evidence.overlapping = true` (or `uncertain = true` on the item). Recognize again: amount becomes unknown. Batch confirmation requires the warning acknowledgment. Editing after acknowledgment invalidates it. Unknown must never show zero or an exact shortage.
5. For duplicate testing, use two identical photos, or add a proposal for 계란 alongside 달걀. Expect one unknown egg proposal rather than a summed count. Existing same-name stock triggers review. Delete a duplicate proposal, or explicitly confirm a truly separate batch; original stock must remain unchanged.
6. Remove a proposal, add a manual ingredient, try zero/negative/non-numeric amounts and invalid dates. Batch confirmation must not skip invalid rows. Back/cancel must leave inventory unchanged. Individual confirmation and labeled original sample mode remain usable.
7. Mock quota/network/malformed results are covered by automated regressions; manual fallback must remain available. Browser automation also verifies v1 migration/refresh, serving/deduction and uncertainty compatibility. No live quantity accuracy or physical-device acceptance is claimed.

## Verification and limitations

Actual command results are maintained in STATUS.md and agent evidence in MANUAL_TESTING.md. A live model may miscount or ignore prompt instructions; structural checks cannot establish visual truth. Quantities must be reviewed. Multi-photo numeric inference is intentionally disabled; approximate separated counts only are allowed. Actual Google structured-output compatibility/count accuracy, physical phones/native images and broad household cooking tests remain unverified. Existing dependency advisories are unchanged; no unrelated upgrades or fresh online audit was performed.

## User-confirmed mock acceptance and proposed live follow-up — 2026-12-13

MAN-S3-01–14 in [MANUAL_TESTING](MANUAL_TESTING.md) record completed normal/risk/edit-validation/cancel/quota-fallback user tests, distinct from the earlier 198/23 automated results. The safe console interceptor above now explicitly permits local blob/data and same-origin resources while blocking other fetch calls, avoiding the earlier overbroad test-script failure. Refresh removes it; install only once after refresh, not repeatedly over an existing wrapper. No product code changed to resolve that failure.

At the mock-only checkpoint, live Stage 3 accuracy/protocol testing had not yet been authorized or performed. The [minimal two-request plan](STAGE3_LIVE_TEST_PLAN.md) documents current frontend/backend versions, safe restart, guest-profile isolation, expected usage and explicit approval scope. Household unit recommendations are app registry behavior; do not attribute them to image-based weight measurement. Korean/Simplified Chinese requirements remain unchanged future work.

## Limited live evidence — 2026-12-14

The separately authorized two-request live round is finished (2/2, no retry or further authorization). LIVE-S3-01–02 in MANUAL_TESTING.md show working Korean structured-flow prefills and safe unknowns; the second photo has one failed potato count prefill under an overlap flag, despite user-reported full visibility. Eggs/tomato counts passed. This is partial live counting acceptance, not a full accuracy pass. The shared overlap→unknown rule is verified; why the model flagged this scene remains unproven. Recommendation is conditional phase acceptance with tracked MVP-32 quality follow-up, without changing safety rules or original test expectations. Non-count household recommendations beyond generic/count units remain live-unverified. No inventory was saved in either real test; automated/mock/user evidence stays separately attributed. Full Korean/Simplified Chinese language support remains future work, and no Stage 4 is authorized.

## Accepted MVP checkpoint scope — 2026-12-14

User accepted core/safety pass and partial real-count pass as a Stage 3 milestone (D-013). The acceptance does not erase LIVE-S3-02's potato failure or claim specialized household-unit live coverage. Track missed counts, potentially conservative overlap, expanded food scope and real household-unit validation under MVP-32; retain safety rules. Final checkpoint preparation runs mocked regressions/security checks only and stops for separate commit authorization. No further live request, manual retest, product logic change or Stage 4.
