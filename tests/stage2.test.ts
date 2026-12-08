import { describe, expect, it } from 'vitest';
import {
  applyUsage,
  blankDraft,
  draftError,
  fromDraft,
  itemDraft,
  itemSignature,
  quantityLabel,
  unitIdForLabel,
  unitLabels,
  usageDraft,
  upgradeDraft,
} from '../src/domain/inventoryWorkflow';
import { fromLegacyInventory, type InventoryItemV2 } from '../src/domain/inventoryV2';
import { ingredientIdForName } from '../src/domain/ingredients';
import { recipes, recommend, defaultPreferences } from '../src/domain/recipes';
import {
  householdPortions,
  matchRecipeV2,
  planUsage,
  recommendV2,
  requirementsFor,
} from '../src/domain/recipesV2';
import { unitsCompatible, unitIds, type UnitId } from '../src/domain/units';
import type { Quantity } from '../src/domain/quantities';

const today = '2026-12-08';
const tofuLeek = recipes.find((r) => r.id === 'tofu-leek')!;
const tomatoEgg = recipes.find((r) => r.id === 'tomato-egg')!;
function item(
  name: string,
  value: number | null = 1,
  unitId: UnitId | null = 'count',
  status: Quantity['status'] = 'confirmed',
  id = name,
): InventoryItemV2 {
  return {
    id,
    name,
    ingredientId: ingredientIdForName(name),
    expiresOn: null,
    quantity:
      status === 'unknown'
        ? { status, value: null, unitId, basisId: null, source: 'manual' }
        : { status, value: value!, unitId: unitId!, basisId: null, source: 'manual' },
  };
}
const compatible = [item('두부', 300, 'gram'), item('대파', 100, 'gram')];

describe('canonical entry and editing', () => {
  it.each(unitIds)('registers and edits %s with stable IDs', (unitId) => {
    const d = {
      ...blankDraft(),
      name: '두부',
      quantity: '0.5',
      unit: unitLabels[unitIds.indexOf(unitId)]!,
    };
    expect(draftError(d)).toBeNull();
    const saved = fromDraft(d);
    expect(saved.quantity).toMatchObject({ value: 0.5, unitId, status: 'confirmed' });
    expect(fromDraft(itemDraft(saved))).toEqual(saved);
  });
  it('requires an explicit unknown choice; blank is not zero, and estimates persist as estimates', () => {
    const d = { ...blankDraft(), name: '토마토' };
    expect(draftError(d)).not.toBeNull();
    expect(fromDraft({ ...d, quantityStatus: 'unknown' }).quantity.value).toBeNull();
    const approximate = fromDraft({ ...d, quantity: '2', quantityStatus: 'estimated' });
    expect(quantityLabel(approximate.quantity)).toBe('약 2 개');
    expect(fromDraft(itemDraft(approximate)).quantity.status).toBe('estimated');
    expect(quantityLabel(item('두부', null, null, 'unknown').quantity)).toBe('수량 모름');
  });
  it('preserves exact custom names, existing null units, dates, IDs and provenance on unchanged edits', () => {
    const custom = item('  My Sauce  ', null, null, 'unknown');
    custom.expiresOn = '2026-12-20';
    expect(fromDraft(itemDraft(custom))).toEqual(custom);
    const newCustom = fromDraft({ ...blankDraft(), name: '  自制 Sauce  ', quantity: '1' });
    expect(newCustom.name).toBe('  自制 Sauce  ');
    const known = fromLegacyInventory(
      [{ id: 'original', name: '계란', quantity: 4, unit: '개', expiresOn: null }],
      'legacy',
    )[0]!;
    expect(fromDraft(itemDraft(known))).toEqual(known);
    expect(fromDraft({ ...itemDraft(known), name: '감자' }).quantity.source).toBe('manual');
  });
  it('keeps AI name-only proposals under per-item review without inventing quantities', () => {
    const d = upgradeDraft({
      id: 'ai',
      name: '달걀',
      quantity: '',
      unit: '개',
      expiresOn: '',
      needsReview: true,
      origin: 'ai',
    });
    expect(d.quantity).toBe('');
    expect(draftError({ ...d, quantity: '4' })).toContain('확인');
    expect(
      fromDraft({ ...d, quantityStatus: 'unknown', needsReview: false }).quantity.value,
    ).toBeNull();
  });
  it.each(['0', '-1', 'NaN', 'Infinity', ' '])('rejects invalid entry amount %s', (quantity) => {
    expect(draftError({ ...blankDraft(), name: '달걀', quantity })).not.toBeNull();
  });
  it('never accepts an unregistered unit label', () => {
    expect(() => unitIdForLabel('kg')).toThrow();
  });
});

describe('honest matching and household recipe variants', () => {
  it('distinguishes all four states and never reports unknown stock as zero', () => {
    const recipe = { ...tomatoEgg, ingredients: [tomatoEgg.ingredients[0]!] };
    const check = (inventory: InventoryItemV2[]) =>
      matchRecipeV2(recipe, inventory, 1, 'metric', new Set(), today).requirements[0]!;
    expect(check([item('토마토', 200, 'gram')]).state).toBe('sufficient');
    expect(check([item('토마토', 100, 'gram')])).toMatchObject({
      state: 'insufficient',
      missing: 50,
    });
    expect(check([item('토마토', null, 'gram', 'unknown')])).toMatchObject({
      state: 'verify',
      available: null,
      missing: null,
    });
    expect(check([item('토마토', 200, 'gram', 'estimated')])).toMatchObject({
      state: 'verify',
      missing: null,
    });
    expect(check([item('토마토', 1, 'count')])).toMatchObject({ state: 'verify', available: null });
    expect(check([])).toMatchObject({ state: 'unavailable', available: 0, missing: 150 });
  });
  it('does not combine incompatible units or estimates, but confirmed sufficient stock is sufficient', () => {
    const recipe = { ...tomatoEgg, ingredients: [tomatoEgg.ingredients[0]!] };
    const rows = [
      item('토마토', 100, 'gram', 'confirmed', 'a'),
      item('토마토', 100, 'gram', 'estimated', 'b'),
    ];
    expect(matchRecipeV2(recipe, rows, 1).requirements[0]).toMatchObject({
      state: 'verify',
      confirmedAvailable: 100,
      missing: null,
    });
    rows[0]!.quantity = { ...rows[0]!.quantity, value: 200 } as Quantity;
    expect(matchRecipeV2(recipe, rows, 1).requirements[0]?.state).toBe('sufficient');
  });
  it('excludes past-date batches and never gives them urgency credit', () => {
    const rows = [{ ...compatible[0]!, expiresOn: '2026-12-07' }, compatible[1]!];
    const match = matchRecipeV2(tofuLeek, rows, 1, 'metric', new Set(), today);
    expect(match.requirements[0]?.state).toBe('unavailable');
    expect(match.soonNames).not.toContain('두부');
    expect(planUsage(match, rows, today).some((d) => d.id === '두부')).toBe(false);
  });
  it('covers exactly the existing fifteen recipes with independent household expressions', () => {
    expect(recipes).toHaveLength(15);
    expect(Object.keys(householdPortions).sort()).toEqual(recipes.map((r) => r.id).sort());
    for (const recipe of recipes) {
      const household = requirementsFor(recipe, 2, 'household');
      expect(household).toHaveLength(recipe.ingredients.length);
      household.forEach((r) => {
        expect(r.quantity).toBeGreaterThan(0);
        expect(unitIds).toContain(r.unitId);
      });
    }
    expect(requirementsFor(tofuLeek, 2, 'household')[0]).toMatchObject({
      quantity: 1,
      unitId: 'block',
    });
    expect(requirementsFor(tofuLeek, 2, 'metric')[0]).toMatchObject({
      quantity: 300,
      unitId: 'gram',
    });
    expect(
      unitsCompatible({ unitId: 'block', basisId: null }, { unitId: 'gram', basisId: null }),
    ).toBe(false);
  });
  it('scales fractional counts without rounding up or changing inventory', () => {
    const before = JSON.stringify(compatible);
    expect(requirementsFor(tomatoEgg, 3, 'household')[0]?.quantity).toBe(3);
    expect(requirementsFor(tofuLeek, 1, 'household')[0]?.quantity).toBe(0.5);
    matchRecipeV2(tofuLeek, compatible, 3);
    expect(JSON.stringify(compatible)).toBe(before);
  });
  it('qualitative verification does not upgrade precision or invent a numeric available balance', () => {
    const rows = [item('두부', null, 'block', 'unknown'), item('대파', 0.5, 'stalk', 'estimated')];
    const verified = new Set(rows.map((i) => i.ingredientId));
    const match = matchRecipeV2(tofuLeek, rows, 1, 'household', verified, today);
    expect(match.verificationCount).toBe(0);
    expect(
      match.requirements.every(
        (r) => r.state === 'sufficient' && r.available === null && r.verified,
      ),
    ).toBe(true);
    expect(rows[0]?.quantity.value).toBeNull();
    expect(rows[1]?.quantity.status).toBe('estimated');
    expect(
      planUsage(match, rows, today).every((d) => d.quantity === '' || d.quantity === '0'),
    ).toBe(true);
  });
  it('retains allergy/diet/time/avoid filters even with qualitative verification', () => {
    const rows = [item('달걀', 4), item('토마토', 2)];
    const base = { ...defaultPreferences, quantityMode: 'household' as const };
    expect(
      recommendV2(rows, { ...base, allergies: ['달걀'] }, () => new Set(), [tomatoEgg], today),
    ).toEqual([]);
    expect(
      recommendV2(rows, { ...base, diet: '비건' }, () => new Set(), [tomatoEgg], today),
    ).toEqual([]);
    expect(
      recommendV2(rows, { ...base, minutes: 10 }, () => new Set(), [tomatoEgg], today),
    ).toEqual([]);
    expect(
      recommendV2(rows, { ...base, avoid: ['토마토'] }, () => new Set(), [tomatoEgg], today),
    ).toEqual([]);
    expect(
      recommendV2(rows, base, () => new Set(), [{ ...tomatoEgg, allergens: null }], today),
    ).toEqual([]);
  });
  it('available-only excludes pending estimates/unknown while normal candidates are clearly pending', () => {
    const rows = [item('두부', 1, 'block'), item('대파', 1, 'stalk')];
    expect(
      recommendV2(
        rows,
        { ...defaultPreferences, quantityMode: 'household', availableOnly: true },
        () => new Set(),
        [tofuLeek],
        today,
      ),
    ).toEqual([]);
    expect(
      recommendV2(
        rows,
        { ...defaultPreferences, quantityMode: 'household' },
        () => new Set(),
        [tofuLeek],
        today,
      )[0]?.verificationCount,
    ).toBe(2);
    expect(
      recommendV2(
        rows,
        { ...defaultPreferences, quantityMode: 'household', availableOnly: true },
        () => new Set(rows.map((i) => i.ingredientId)),
        [tofuLeek],
        today,
      ),
    ).toHaveLength(1);
  });
  it('keeps the existing top-three, missing-item and deterministic ordering rules for known quantities', () => {
    const result = recommendV2(compatible, defaultPreferences, () => new Set(), recipes, today);
    expect(result.length).toBeLessThanOrEqual(3);
    expect(result.every((m) => m.missingCount <= 2)).toBe(true);
    expect(recommendV2(compatible, defaultPreferences, () => new Set(), recipes, today)).toEqual(
      result,
    );
    expect(recommendV2(compatible, { ...defaultPreferences, servings: NaN })).toEqual([]);
  });
});

describe('atomic and state-preserving usage', () => {
  it('proposes only compatible confirmed deductions using earliest usable batches', () => {
    const rows = [
      { ...compatible[0]!, id: 'late', expiresOn: '2026-12-20' },
      {
        ...compatible[0]!,
        id: 'early',
        expiresOn: '2026-12-09',
        quantity: { ...compatible[0]!.quantity, value: 100 } as Quantity,
      },
      compatible[1]!,
    ];
    const plan = planUsage(
      matchRecipeV2(tofuLeek, rows, 1, 'metric', new Set(), today),
      rows,
      today,
    );
    expect(plan.slice(0, 2).map((d) => [d.id, d.quantity])).toEqual([
      ['early', '100'],
      ['late', '50'],
    ]);
    const result = applyUsage(rows, plan);
    expect(result.some((i) => i.id === 'early')).toBe(false);
    expect(result.find((i) => i.id === 'late')?.quantity.value).toBe(250);
    expect(rows[0]?.quantity.value).toBe(300);
  });
  it('preserves estimates and handles partial household usage in the recorded batch unit', () => {
    const row = item('두부', 1, 'block', 'estimated');
    const result = applyUsage([row], [{ ...usageDraft(row), quantity: '0.25' }]);
    expect(result[0]?.quantity).toMatchObject({
      status: 'estimated',
      value: 0.75,
      unitId: 'block',
    });
  });
  it('unknown stock is preserved until an explicit all-used action, never arithmetic', () => {
    const row = item('두부', null, null, 'unknown');
    expect(applyUsage([row], [usageDraft(row)])).toEqual([row]);
    expect(() =>
      applyUsage([row], [{ ...usageDraft(row), action: 'subtract', quantity: '1' }]),
    ).toThrow();
    expect(applyUsage([row], [{ ...usageDraft(row), action: 'all' }])).toEqual([]);
  });
  it('rejects overuse, negatives, nonfinite values, duplicate IDs and stale plans without partial mutation', () => {
    const row = item('달걀', 4);
    const d = usageDraft(row);
    for (const quantity of ['5', '-1', 'NaN', 'Infinity', ''])
      expect(() => applyUsage([row], [{ ...d, quantity }])).toThrow();
    expect(() =>
      applyUsage(
        [row],
        [
          { ...d, quantity: '1' },
          { ...d, quantity: '1' },
        ],
      ),
    ).toThrow();
    expect(() =>
      applyUsage(
        [{ ...row, quantity: { ...row.quantity, value: 3 } as Quantity }],
        [{ ...d, quantity: '1' }],
      ),
    ).toThrow();
    expect(row.quantity.value).toBe(4);
    expect(itemSignature(row)).toBe(d.expected);
  });
  it('does not erase very small positive stock or silently round fractional serving use up', () => {
    const row = item('우유', 0.0004, 'milliliter');
    expect(applyUsage([row], [{ ...usageDraft(row), quantity: '0.0001' }])[0]?.quantity.value).toBe(
      0.0003,
    );
  });
});

it('keeps an explicitly unselected unknown unit null and never silently chooses count', () => {
  const draft = {
    ...blankDraft(),
    name: '두부',
    quantityStatus: 'unknown' as const,
    unit: '미선택',
  };
  expect(draftError(draft)).toBeNull();
  const row = fromDraft(draft);
  expect(row.quantity).toMatchObject({ status: 'unknown', value: null, unitId: null });
  expect(itemDraft(row).unit).toBe('미선택');
  expect(draftError({ ...draft, quantityStatus: 'confirmed', quantity: '1' })).not.toBeNull();
});

it('matches legacy metric recommendations for compatible existing inventory across serving/diet filters', () => {
  const legacy = [
    { id: 'tofu', name: '두부', quantity: 300, unit: 'g' as const, expiresOn: '2026-12-09' },
    { id: 'leek', name: '대파', quantity: 100, unit: 'g' as const, expiresOn: null },
    { id: 'eggs', name: '달걀', quantity: 4, unit: '개' as const, expiresOn: null },
  ];
  const canonical = fromLegacyInventory(legacy, 'legacy');
  for (const servings of [1, 2, 3, 4])
    for (const availableOnly of [true, false])
      for (const diet of ['일반식', '비건'] as const) {
        const preferences = { ...defaultPreferences, servings, availableOnly, diet };
        expect(
          recommendV2(canonical, preferences, () => new Set(), recipes, today).map(
            (m) => m.recipe.id,
          ),
        ).toEqual(recommend(legacy, preferences, recipes, today).map((m) => m.recipe.id));
      }
});

it('explicitly marking the remaining amount unknown never keeps an obsolete exact balance', () => {
  const before = item('달걀', 4);
  const after = applyUsage([before], [{ ...usageDraft(before), action: 'unknown' }]);
  expect(after[0]?.quantity).toEqual({
    status: 'unknown',
    value: null,
    unitId: 'count',
    basisId: null,
    source: 'manual',
  });
  expect(after[0]?.id).toBe(before.id);
  expect(before.quantity.value).toBe(4);
});

it('never returns a nonfinite computed inventory balance or aggregate', () => {
  const row = item('토마토', Number.MAX_VALUE, 'gram');
  const match = matchRecipeV2(tomatoEgg, [row, { ...row, id: 'another' }], 1);
  expect(Number.isFinite(match.requirements[0]?.confirmedAvailable)).toBe(true);
  expect(() => applyUsage([row], [{ ...usageDraft(row), quantity: '1' }])).toThrow();
  expect(row.quantity.value).toBe(Number.MAX_VALUE);
});
