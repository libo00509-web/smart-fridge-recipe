import { dateStatus, localDate, normalizeName } from './inventory';
import { ingredientIdForName, type IngredientId } from './ingredients';
import { validateInventoryV2, type InventoryItemV2 } from './inventoryV2';
import { unitLabel, usageDraft, type UsageDraft } from './inventoryWorkflow';
import { unitsCompatible, legacyUnitIds, type UnitId } from './units';
import { compareMatches, relevance, recipes, type Preferences, type Recipe } from './recipes';
export type QuantityMode = 'metric' | 'household';
export type RuntimePreferences = Preferences & { quantityMode?: QuantityMode };
export type RequirementV2 = {
  ingredientId: IngredientId;
  name: string;
  quantity: number;
  unitId: UnitId;
  basisId: string | null;
  note?: string;
};
type Portion = readonly [UnitId, number, string?];
/** Authored household serving variants, NOT equivalences or conversions of the metric recipe. */
export const householdPortions: Record<string, readonly Portion[]> = {
  'tomato-potato': [
    ['count', 1],
    ['count', 1],
  ],
  'potato-pan': [['count', 1]],
  'tofu-leek': [
    ['block', 0.5],
    ['stalk', 0.5],
  ],
  'egg-leek': [
    ['count', 2],
    ['stalk', 0.25],
  ],
  'tofu-egg-soup': [
    ['block', 0.5],
    ['count', 1],
    ['stalk', 0.25],
  ],
  'potato-onion': [
    ['count', 1],
    ['count', 0.25],
  ],
  'tomato-egg': [
    ['count', 1],
    ['count', 2],
  ],
  'mushroom-tofu': [
    ['block', 0.5],
    ['handful', 1],
  ],
  zucchini: [
    ['count', 0.5],
    ['count', 0.25],
  ],
  'cabbage-egg': [
    ['cup', 1, '잘게 썬 양배추'],
    ['count', 2],
  ],
  'egg-rice': [
    ['cup', 1, '익힌 밥'],
    ['count', 1],
    ['stalk', 0.25],
  ],
  'carrot-rice': [
    ['cup', 1, '익힌 밥'],
    ['count', 0.25],
    ['count', 0.25],
  ],
  'potato-soup': [
    ['count', 1],
    ['stalk', 0.25],
  ],
  'cucumber-tofu': [
    ['count', 0.5],
    ['block', 0.5],
  ],
  broccoli: [
    ['cup', 1, '작게 나눈 브로콜리'],
    ['piece', 2, '마늘 한 쪽을 한 조각으로 센 양'],
  ],
  'milk-egg': [
    ['count', 2],
    ['tablespoon', 2, '우유를 담은 계량 큰술'],
  ],
  'chicken-cabbage': [
    ['handful', 1, '작게 썬 닭고기'],
    ['cup', 1, '썬 양배추'],
    ['piece', 2, '마늘 한 쪽을 한 조각으로 센 양'],
  ],
};
export function requirementsFor(
  recipe: Recipe,
  servings: number,
  mode: QuantityMode,
): RequirementV2[] {
  if (
    !Number.isFinite(servings) ||
    servings <= 0 ||
    !Number.isFinite(recipe.servings) ||
    recipe.servings <= 0
  )
    throw new Error('인원수를 확인해 주세요.');
  return recipe.ingredients.map((r, index) => {
    const portion = mode === 'household' ? householdPortions[recipe.id]?.[index] : undefined;
    if (mode === 'household' && !portion) throw new Error('가정용 분량이 준비되지 않았어요.');
    const quantity = Number(
      (((portion?.[1] ?? r.quantity) * servings) / recipe.servings).toPrecision(12),
    );
    if (!Number.isFinite(quantity) || quantity <= 0)
      throw new Error('레시피 분량을 확인해 주세요.');
    return {
      ingredientId: ingredientIdForName(r.name),
      name: r.name,
      quantity,
      unitId: portion?.[0] ?? legacyUnitIds[r.unit],
      basisId: null,
      note: portion?.[2],
    };
  });
}
export type Availability = 'sufficient' | 'insufficient' | 'verify' | 'unavailable';
export const availabilityLabels: Record<Availability, string> = {
  sufficient: '충분',
  insufficient: '부족',
  verify: '확인 필요',
  unavailable: '재고 없음',
};
export type MatchedRequirement = RequirementV2 & {
  state: Availability;
  available: number | null;
  confirmedAvailable: number;
  missing: number | null;
  verified: boolean;
};
export type MatchV2 = {
  recipe: Recipe;
  requirements: MatchedRequirement[];
  missingCount: number;
  verificationCount: number;
  soonNames: string[];
  score: number;
};
export function matchRecipeV2(
  recipe: Recipe,
  inventory: InventoryItemV2[],
  servings: number,
  mode: QuantityMode = 'metric',
  verified: ReadonlySet<string> = new Set(),
  today = localDate(),
): MatchV2 {
  const usable = validateInventoryV2(inventory).filter(
    (i) => dateStatus(i.expiresOn, today) !== 'past',
  );
  const requirements = requirementsFor(recipe, servings, mode).map((r) => {
    const named = usable.filter((i) => i.ingredientId === r.ingredientId);
    const eligible = named.filter(
      (i) =>
        i.quantity.status === 'confirmed' &&
        i.quantity.unitId !== null &&
        unitsCompatible({ unitId: i.quantity.unitId, basisId: i.quantity.basisId }, r),
    );
    const total = eligible.reduce(
      (sum, i) => Math.min(Number.MAX_VALUE, sum + i.quantity.value!),
      0,
    );
    const unresolved = named.some((i) => !eligible.includes(i));
    const base: Availability =
      total >= r.quantity
        ? 'sufficient'
        : !named.length
          ? 'unavailable'
          : unresolved
            ? 'verify'
            : 'insufficient';
    const checked = base === 'verify' && verified.has(r.ingredientId);
    const state: Availability = checked ? 'sufficient' : base;
    return {
      ...r,
      state,
      verified: checked,
      confirmedAvailable: total,
      available: base === 'verify' ? null : total,
      missing: base === 'verify' ? null : Math.max(0, Number((r.quantity - total).toPrecision(12))),
    };
  });
  const missingCount = requirements.filter(
    (r) => r.state === 'insufficient' || r.state === 'unavailable',
  ).length;
  const verificationCount = requirements.filter((r) => r.state === 'verify').length;
  const soonNames = requirements
    .filter(
      (r) =>
        (r.confirmedAvailable > 0 || r.verified) &&
        usable.some(
          (i) =>
            i.ingredientId === r.ingredientId &&
            dateStatus(i.expiresOn, today) === 'soon' &&
            (r.verified ||
              (i.quantity.status === 'confirmed' &&
                i.quantity.unitId !== null &&
                unitsCompatible({ unitId: i.quantity.unitId, basisId: i.quantity.basisId }, r))),
        ),
    )
    .map((r) => r.name);
  const coverage =
    requirements.reduce(
      (sum, r) =>
        sum +
        (r.state === 'sufficient'
          ? 1
          : r.state === 'insufficient'
            ? Math.min(r.confirmedAvailable / r.quantity, 1)
            : 0),
      0,
    ) / requirements.length;
  return {
    recipe,
    requirements,
    missingCount,
    verificationCount,
    soonNames,
    score: relevance(
      coverage,
      requirements.filter((r) => r.state !== 'unavailable').length,
      requirements.length,
      soonNames.length,
      missingCount,
      verificationCount,
    ),
  };
}
export function eligibleRecipe(recipe: Recipe, preferences: RuntimePreferences): boolean {
  if (recipe.minutes > preferences.minutes) return false;
  return fitsDiet(recipe, preferences);
}
export function fitsDiet(recipe: Recipe, preferences: RuntimePreferences): boolean {
  if (!recipe.allergens || !recipe.diets?.includes(preferences.diet)) return false;
  const names = [...recipe.ingredients.map((r) => r.name), ...recipe.staples];
  const same = (a: string, b: string) => ingredientIdForName(a) === ingredientIdForName(b);
  return (
    !preferences.allergies
      .filter((a) => a.trim())
      .some(
        (a) =>
          recipe.allergens!.some((b) => normalizeName(a) === normalizeName(b)) ||
          names.some((n) => same(a, n)),
      ) && !preferences.avoid.filter((a) => a.trim()).some((a) => names.some((n) => same(a, n)))
  );
}
export function recommendV2(
  inventory: InventoryItemV2[],
  preferences: RuntimePreferences,
  getVerified: (id: string) => ReadonlySet<string> = () => new Set(),
  catalog = recipes,
  today = localDate(),
): MatchV2[] {
  if (
    !Number.isFinite(preferences.servings) ||
    preferences.servings <= 0 ||
    !Number.isFinite(preferences.minutes) ||
    preferences.minutes <= 0
  )
    return [];
  return catalog
    .filter((r) => eligibleRecipe(r, preferences))
    .map((r) =>
      matchRecipeV2(
        r,
        inventory,
        preferences.servings,
        preferences.quantityMode ?? 'metric',
        getVerified(r.id),
        today,
      ),
    )
    .filter((m) => m.requirements.some((r) => r.state !== 'unavailable'))
    .filter((m) =>
      preferences.availableOnly
        ? m.missingCount === 0 && m.verificationCount === 0
        : m.missingCount <= 2,
    )
    .sort(compareMatches)
    .slice(0, 3);
}
export function mostlyHousehold(inventory: InventoryItemV2[], today = localDate()) {
  const units = inventory.filter(
    (i) => dateStatus(i.expiresOn, today) !== 'past' && i.quantity.unitId !== null,
  );
  return (
    units.filter((i) => i.quantity.unitId !== 'gram' && i.quantity.unitId !== 'milliliter').length *
      2 >
    units.length
  );
}

// Explain one close alternative, never return it as an eligible strict result.
export function noMatchReason(
  inventory: InventoryItemV2[],
  preferences: RuntimePreferences,
  getVerified: (id: string) => ReadonlySet<string> = () => new Set(),
  today = localDate(),
) {
  const usable = inventory.filter((i) => dateStatus(i.expiresOn, today) !== 'past');
  if (!usable.length) return { kind: 'empty' } as const;
  const related = recipes.filter((r) =>
    r.ingredients.some((x) => usable.some((i) => i.ingredientId === ingredientIdForName(x.name))),
  );
  if (!related.length) return { kind: 'coverage' } as const;
  const allowed = related.filter((r) => eligibleRecipe(r, preferences));
  if (!allowed.length) return { kind: 'filters' } as const;
  const mode = preferences.quantityMode ?? 'metric';
  const closest = allowed
    .map((r) => matchRecipeV2(r, usable, preferences.servings, mode, getVerified(r.id), today))
    .sort((a, b) => a.missingCount - b.missingCount || compareMatches(a, b))[0]!;
  const incompatible = closest.requirements.some(
    (r) =>
      r.state === 'verify' &&
      usable.some(
        (i) =>
          i.ingredientId === r.ingredientId &&
          i.quantity.unitId !== null &&
          !unitsCompatible({ unitId: i.quantity.unitId, basisId: i.quantity.basisId }, r),
      ),
  );
  const alternate = mode === 'metric' ? 'household' : 'metric';
  const other = matchRecipeV2(
    closest.recipe,
    usable,
    preferences.servings,
    alternate,
    new Set(),
    today,
  );
  return {
    kind: 'closest',
    closest,
    incompatible,
    alternative: !other.missingCount && !other.verificationCount ? alternate : null,
  } as const;
}

export function planUsage(
  match: MatchV2,
  inventory: InventoryItemV2[],
  today = localDate(),
): UsageDraft[] {
  const output: UsageDraft[] = [];
  for (const r of match.requirements) {
    let remaining = r.quantity;
    const batches = inventory
      .filter((i) => i.ingredientId === r.ingredientId && dateStatus(i.expiresOn, today) !== 'past')
      .sort(
        (a, b) =>
          (a.expiresOn ?? '9999').localeCompare(b.expiresOn ?? '9999') || a.id.localeCompare(b.id),
      );
    for (const batch of batches) {
      const q = batch.quantity;
      const automatic =
        q.status === 'confirmed' &&
        q.unitId !== null &&
        unitsCompatible({ unitId: q.unitId, basisId: q.basisId }, r);
      const amount = automatic ? Math.min(q.value!, remaining) : 0;
      if (amount > 0 || !automatic) output.push(usageDraft(batch, String(amount)));
      if (automatic) remaining = Math.max(0, Number((remaining - amount).toPrecision(12)));
    }
  }
  return output;
}
export function requiredLabel(r: RequirementV2): string {
  return `${r.quantity} ${unitLabel(r.unitId)}`;
}
