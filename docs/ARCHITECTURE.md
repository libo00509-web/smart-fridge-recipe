# Code structure

The current app is local and uses no backend. Keep inventory and recipe rules independent of the UI so another client or future backend can reuse them.

| Location                          | Responsibility                                                            |
| --------------------------------- | ------------------------------------------------------------------------- |
| `index.ts`                        | Register the Expo root                                                    |
| `src/App.tsx`                     | Safe-area/keyboard shell and active-screen selection                      |
| `src/state/useFridge.ts`          | Navigation, photo selection, drafts, serialized saves, device back action |
| `src/screens/`                    | Individual workflow screens and app-level modals                          |
| `src/ui/components.tsx`           | Buttons, fields, selects, sheets, screen layout, local icons              |
| `src/ui/theme.ts`                 | Shared colors, typography, spacing, cards                                 |
| `src/ui/IngredientForm.tsx`       | Reusable ingredient validation/editing fields                             |
| `src/ui/DietSettings.tsx`         | Dietary settings; changes apply after Save                                |
| `src/domain/inventory.ts`         | Types, normalization, date logic, validation, atomic deductions           |
| `src/domain/recipes.ts`           | Curated recipes, hard filters, ranking, scaling, deduction plans          |
| `src/storage/inventoryStorage.ts` | Versioned AsyncStorage serialization and read validation                  |
| `assets/figma/`                   | Feather icons and MIT license                                             |
| `tests/*.test.ts`                 | Domain rules and mocked storage tests                                     |
| `tests/e2e/`                      | Mobile-browser workflows using sample/synthetic data                      |

## Data flow

1. Load and validate versioned inventory from AsyncStorage. On web, this uses local browser storage.
2. Manual entry or sample review creates temporary drafts; edits do not change inventory.
3. Save validates drafts, writes the next inventory, then updates memory. Failed saves keep the editor open and show an error.
4. Recommendation filters apply allergy/diet/time restrictions first, then check scaled availability. Eligible recipes are ranked deterministically and limited to three.
5. Cooking completion creates an editable deduction plan by batch. Only confirmation writes inventory; cancellation discards the proposed change.

## Important boundaries

- Entries are separate batches with IDs, quantities, compatible units, and optional dates. Do not merge entries just because names match. Never infer count/weight/volume conversions.
- Date comparisons use local calendar days. Past-date stock stays visible but is unavailable for matching; unknown dates receive no urgency boost.
- Ranking: mean ingredient coverage × 100, plus 15 per matched use-soon ingredient name, minus 10 per missing ingredient name. Tie-break by time, then recipe ID. Hard filters always precede ranking.
- Only water, salt, and cooking oil are assumed staples. Other ingredients must match inventory or be listed as missing.
- Photo selection is local UI only. No provider adapter or server exists yet. Leaving/canceling clears application references; this is not deletion of originals or OS-managed photo files.
- Dietary settings last for the app session; inventory persists. Cross-tab conflict resolution, sync, accounts, and storage migrations beyond version 1 are not implemented.
- The controller prevents simultaneous writes in the current app instance. Do not imply cross-device or cross-tab consistency.

## Adding recognition

MVP-07 is unfinished. Select a provider, disclose its actual retention policy before submission, and add a server endpoint with server-only credentials. Validate output into editable drafts with review flags. Do not infer expiry dates or silently turn uncertain quantities into usable inventory. Keep uploads out of persistent app storage and manual entry available on failure. Add mocked failure/timeout checks and separately record live-provider verification.
