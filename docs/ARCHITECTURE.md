# Code structure

Inventory remains local. A loopback-only Node recognition backend forwards explicitly consented photos to Gemini; it does not own inventory. Keep inventory and recipe rules independent of the UI so another client or future backend can reuse them.

| Location                          | Responsibility                                                                             |
| --------------------------------- | ------------------------------------------------------------------------------------------ |
| `index.ts`                        | Register the Expo root                                                                     |
| `src/App.tsx`                     | Safe-area/keyboard shell and active-screen selection                                       |
| `src/state/useFridge.ts`          | Navigation, photo selection, drafts, serialized saves, device back action                  |
| `src/screens/`                    | Individual workflow screens and app-level modals                                           |
| `src/ui/components.tsx`           | Buttons, fields, selects, sheets, screen layout, local icons                               |
| `src/ui/theme.ts`                 | Shared colors, typography, spacing, cards                                                  |
| `src/ui/IngredientForm.tsx`       | Reusable ingredient validation/editing fields                                              |
| `src/ui/DietSettings.tsx`         | Dietary settings; changes apply after Save                                                 |
| `src/domain/inventory.ts`         | Types, normalization, date logic, validation, atomic deductions                            |
| `src/domain/recipes.ts`           | Curated recipes, hard filters, ranking, scaling, deduction plans                           |
| `src/storage/inventoryStorage.ts` | Versioned AsyncStorage serialization, v1→v2 migration, legacy adapters and read validation |
| `assets/figma/`                   | Feather icons and MIT license                                                              |
| `server/`                         | Node HTTP boundary, image reencoding, Gemini adapter; server-only credentials              |
| `src/recognition/`                | Web image preparation, typed proposals, client error mapping, privacy disclosure           |
| `tests/*.test.ts`                 | Domain rules and mocked storage tests                                                      |
| `tests/e2e/`                      | Mobile-browser workflows using sample/synthetic data                                       |

## Data flow

1. Load and validate versioned inventory from AsyncStorage. On web, this uses local browser storage.
2. Manual entry, sample review, or consented AI recognition creates temporary drafts; edits do not change inventory.
3. Save validates drafts, writes the next inventory, then updates memory. Failed saves keep the editor open and show an error.
4. Recommendation filters apply allergy/diet/time restrictions first, then check scaled availability. Eligible recipes are ranked deterministically and limited to three.
5. Cooking completion creates an editable deduction plan by batch. Only confirmation writes inventory; cancellation discards the proposed change.

## Important boundaries

- Entries are separate batches with IDs, quantities, compatible units, and optional dates. Do not merge entries just because names match. Never infer count/weight/volume conversions.
- Date comparisons use local calendar days. Past-date stock stays visible but is unavailable for matching; unknown dates receive no urgency boost.
- Ranking: mean ingredient coverage × 100, plus 15 per matched use-soon ingredient name, minus 10 per missing requirement and 10 per requirement needing verification. Tie-break by time, then recipe ID. Hard filters always precede ranking.
- Only water, salt, and cooking oil are assumed staples. Other ingredients must match inventory or be listed as missing.
- Photo selection stays local until explicit consent. Web canvas and server Sharp reencode images without metadata. Processing/cancellation clears preview references and revokes browser blob URLs; this does not delete originals or OS-managed photo files. The server holds images in bounded request memory, never disk/storage/logs. Native recognition is deliberately unavailable while the backend is loopback-only.
- Dietary settings last for the app session; inventory persists. The v1→v2 migration retains the original data. Cross-tab conflict resolution, sync, accounts and reverse migration are not implemented.
- The controller prevents simultaneous writes in the current app instance. Do not imply cross-device or cross-tab consistency.

## Recognition

See [recognition guide](RECOGNITION.md) for endpoint, limits, privacy policy, startup, error handling, and verification boundaries. The server and client validate Korean proposals and count evidence. Suggestions require review. Quantities can remain unknown. No AI field can write inventory directly.

## Stage 1 canonical inventory foundation

At Stage 1 the screen-facing `domain/inventory.ts` and deterministic recipes remain unchanged. Canonical types live in `domain/inventoryV2.ts`, `quantities.ts`, `units.ts`, and `ingredients.ts`. Storage exposes v2 APIs plus a strict legacy adapter; richer states cannot leak into numeric-only matching/deduction. See [INVENTORY_V2](INVENTORY_V2.md) for schemas, provenance, basis rules, custom identities, migration failure handling and the Stage 2 boundary. The only controller/screen plumbing change routes the existing explicit recovery reset to the separate empty-v2 operation; no visual or review-flow change.

## Stage 2 canonical runtime

Screens/controller now use InventoryItemV2 with loadInventoryV2/saveInventoryV2. `domain/inventoryWorkflow.ts` handles form drafts, labels and atomic snapshot-validated usage; `domain/recipesV2.ts` handles stable-ID matching, four availability states, the fifteen household variants and confirmed-only usage proposals. Historical `domain/inventory.ts` / `recipes.ts` remain unchanged for metric catalog/legacy callers and regression parity, not the active numeric-only matcher. `ui/UsageForm.tsx` reuses shared controls for usage/disposal and remainder preview. The controller binds qualitative recipe verification to inventory/servings/mode and retains individual AI review/save locks. See STAGE2.md and D-011.

Stage 3: `domain/aiSuggestions.ts` is the shared dependency-light backend/client validation boundary for count evidence and conservative alias/multi-photo deduplication. It imports stable ingredient identities using a `.ts` suffix so Node's existing strip-types runtime can load it without bundling. `recognition/client.ts` creates editable canonical drafts; the workflow module performs pure batch validation and preserves optional quantity provenance. EntryScreen controls explicit batch/individual review and separate guarded save. Quantity metadata remains independent of presentation labels; language switching followed in Stage 4. See STAGE3.md and decision D-012.

## Bilingual library and display

`src/i18n/` maps known input aliases and renders localized labels. `src/storage/languageStorage.ts` stores the preference independently of inventory. The controller keeps category and detail origin so that returning from a recipe restores the previous list.

`src/domain/recipeLibrary.ts` groups the existing catalog and shares `fitsDiet` with recommendations. Browsing does not apply the time, available-only or top-three constraints. Library details guard against missing and unverified stock. `src/ui/RecipeImage.tsx` maps stable IDs to local illustrations with an icon fallback. See D-014 and D-015.
