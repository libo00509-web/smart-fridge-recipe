# Inventory foundation — Stage 1

Foundation introduced against checkpoint `45e35e4` and saved as `b6fc978`. The Stage 1 sections below describe that historical adapter boundary; Stage 2 now uses canonical APIs directly as explained in the final section. This is a data/storage foundation, not new AI quantity recognition, batch review, household-unit UI, full localization, new recipes or deployment. Original PRD and prior commits remain unchanged.

## Public model and stable identifiers

- `src/domain/units.ts`: twelve IDs: count/개, block/모, stalk/대, bag/봉, pack/팩, handful/줌, piece/조각, cup/컵, tablespoon/큰술, teaspoon/작은술, gram/g, milliliter/ml. Labels are presentation, never storage identity. No weight/volume/household conversion table exists.
- `src/domain/ingredients.ts`: stable `catalog:*` IDs for current recipe ingredients and basic staples; type-specific recommended unit IDs, not inferred quantities. Known aliases resolve to one catalog ID. Red onion remains distinct from onion. No automatic substitution or new Chinese translation behavior.
- Custom names receive deterministic `custom:*` IDs encoding their normalized UTF-16 spelling; the **original name is preserved separately**, including capitalization, spaces, non-Latin text and emoji. Names equivalent under existing case/space normalization share an ingredient identity but retain separate inventory batch IDs and original labels. If a future catalog recognizes a former custom name, existing custom IDs remain valid; do not silently reclassify them.
- `src/domain/quantities.ts`: confirmed and estimated have a positive finite numeric value and unit ID; unknown has `value: null` and optional unit. Every quantity has `basisId: string | null` and source `manual | legacy`. No AI numeric source is implemented. Review consent is separate from numeric precision; accepting an estimate must not turn it into a confirmed exact amount.
- A confirmed legacy quantity means previously user-recorded, not newly measured or independently verified. Unknown is not zero, an empty item, infinity or one guessed package. Fractions are retained without rounding in migration.
- `src/domain/inventoryV2.ts`: `{ id, ingredientId, name, quantity, expiresOn }` per batch, wrapped by `{ version: 2, inventory }`. Strict validation rejects duplicate batch IDs, ID/name inconsistencies, invalid dates, unknown fields and unsupported schema versions rather than dropping information. Multiple batches may share an ingredient ID.

The initial catalog/labels are Korean; full Korean/Simplified Chinese UI and language preference are not implemented. Future translations must change display labels only, not stored identities or matching semantics.

## Compatibility is not conversion

`unitsCompatible` requires identical unit IDs and identical basis IDs. Count, grams and milliliters can compare with null bases. Household portions/packages/utensils require an explicit shared basis (including block/stalk sizes); merely sharing a label such as 팩 is insufficient. A basis names an agreed definition, not a manufactured gram equivalent. Nothing here creates or verifies a basis from a photo.

`compareConfirmedQuantities` returns either a numeric difference for confirmed compatible quantities or an unresolved reason (unknown/estimated/unit). Callers must first establish the same ingredient identity; comparing units does not make different ingredients interchangeable. These helpers are not connected to recipe matching yet. No physical conversions are inferred even when a basis is supplied; cup↔ml and block↔g remain incompatible.

## Safe v1 → v2 migration

The original key remains `smart-fridge.inventory.v1` (`storageKey` export retained). New authoritative storage is `smart-fridge.inventory.v2` (`storageKeyV2`).

1. If v2 exists, validate and use it. A valid empty list is authoritative. Corrupt/unsupported v2 raises an error; never silently recover a stale v1 snapshot.
2. Only if v2 is absent, read and fully validate v1. Unknown v1 fields fail closed, not partially migrate. Missing storage means a new empty session with no automatic write.
3. Preserve every original batch ID, exact original name, numeric value, legacy unit meaning and optional date. Populate stable identity, confirmed state, null basis and legacy source. No batch merge, count inflation or gram conversion.
4. Recheck for another v2 writer and a changed v1 source before writing. Write one complete v2 value and verify exact read-back. Never set/remove/overwrite v1.
5. Repeat loads prefer v2, so migration cannot append duplicates. Failed writes/read-back propagate to the existing error UI; original v1 remains available. A write may have completed before a verification read fails: retry validates the existing v2, not append a second migration.
6. Operations are serialized within this module/app instance; failures do not poison the queue. AsyncStorage has no compare-and-swap: this is **not** a cross-tab/device transaction or sync system.

Old-version clients may still write their own v1 key; after migration those edits are not imported into authoritative v2. Avoid simultaneous old/new clients. Rolling back to 45e35e4 shows the preserved v1 snapshot, not v2 additions. Do not promise reverse compatibility or delete either key as an automatic rollback procedure.

## Adapters keep the existing experience

`loadInventoryV2`/`saveInventoryV2` provide the complete model. Current screens continue calling `loadInventory`/`saveInventory`, with the unchanged legacy `Ingredient` type and 개/g/ml choices. The legacy adapter accepts only confirmed amounts in count/gram/milliliter with null basis. It does not filter out richer rows or coerce estimates/unknown amounts into numbers.

If future/imported v2 contains unknown/estimated/household-unit data, the old screen path blocks loading/writing through its existing recovery screen; **data remains intact**. Even `saveInventory([])` cannot silently erase such rows. Rendering/editing these rows is a later Stage 2 task; do not seed them in a personal browser expecting a new UI in Stage 1.

On legacy saves, unchanged identity/original name/quantity provenance survive. Changed amounts or renamed foods acquire manual quantity provenance. Deliberately removed batches stay removed in v2, while v1 remains the original snapshot. Current normalization, recipe matching, scaling, numeric deductions and UI labels/styles remain unchanged.

The existing explicit **기존 재고를 지우고 새로 시작** action now calls a separate `resetInventory` path to write empty v2, including after corrupt data. This is an intentional user reset, not automatic recovery; it can discard current v2, but never overwrites original v1. No new UI controls or classifications are exposed. No migration from rich v2 back into the legacy data shape is attempted.

## Verification and handoff

Unit tests cover schema rejection, all twelve units, confirmed/estimated/unknown separation, no guessed conversions, basis compatibility, stable aliases/custom names, original bytes, precedence of empty/corrupt v2, read/write/read-back failures, source-change detection, concurrent migration reads, legacy edits and loss-prevention guards. Browser tests use isolated synthetic storage to verify migration, editing, repeated refresh, explicit recovery and unsupported-rich-data preservation, alongside all previous workflows. Provider responses remain mocked.

Actual results are in STATUS.md. No personal inventory was opened or edited by tests; migration executes when a user runs the updated app in their browser. Stage 2 must add complete model-aware inventory/matching/deduction and UI adapters before exposing unknown/household quantity entry. AI quantity suggestions and batch confirmation remain later work.

## Stage 2 runtime supersedes the old-screen boundary — 2026-12-08

The app now loads/saves canonical v2 and can render/edit all twelve units plus confirmed/estimated/unknown states; the old-screen rejection described above is retained only in exported legacy adapters and their tests. No schema change or v1 backup rewrite is needed. `saveInventoryV2(next, expected)` optionally captures/compares the full expected snapshot before queueing; the controller uses this to reject stale writes. It is still not cross-tab transactional CAS. Current custom-name display preserves original case rather than the former legacy lowercase projection. Original names/IDs/source are retained on unchanged edits. See [STAGE2.md](STAGE2.md) for active matching/deduction rules; AI numeric recognition and batch ingredient confirmation remain deferred.

## Stage 3 optional provenance — 2026-12-08

Canonical quantity source also accepts `ai`, with validated optional `ai` metadata: original recognized Korean name, sanitized count kind/value/unit and uncertainty/overlap/duplicate flags plus request-local photo indices. No pixels/URLs/EXIF are retained. Unchanged accepted suggestions remain estimated/unknown with ai source; manual corrections/usage retain original evidence with manual source. Old v1/v2 data needs no rewrite. Stage 2 readers cannot parse new evidence/source and fail closed; no reverse migration or safe old-client round trip is claimed. The original v1 backup and stable IDs are preserved. See [STAGE3](STAGE3.md).
