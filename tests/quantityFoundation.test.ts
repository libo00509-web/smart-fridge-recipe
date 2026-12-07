import { describe, expect, it } from 'vitest';
import {
  ingredientDefinitions,
  ingredientIdForName,
  isIngredientId,
  recommendedUnitIds,
} from '../src/domain/ingredients';
import { compareConfirmedQuantities, validateQuantity } from '../src/domain/quantities';
import { unitDefinitions, unitIds, unitsCompatible } from '../src/domain/units';
import {
  fromLegacyInventory,
  mergeLegacyInventory,
  parseInventoryV2,
  serializeInventoryV2,
  toLegacyInventory,
  validateInventoryV2,
} from '../src/domain/inventoryV2';
import { recommend, defaultPreferences } from '../src/domain/recipes';
import { applyDeductions, type Ingredient } from '../src/domain/inventory';

const known = (value = 4) => ({
  status: 'confirmed' as const,
  value,
  unitId: 'count' as const,
  basisId: null,
  source: 'manual' as const,
});
const original: Ingredient[] = [
  { id: 'eggs', name: '달걀', quantity: 4, unit: '개', expiresOn: null },
  { id: 'tofu', name: '두부', quantity: 300, unit: 'g', expiresOn: '2026-12-09' },
  { id: 'onion', name: '대파', quantity: 100, unit: 'g', expiresOn: '2026-12-09' },
];

describe('quantity states and comparison without guessed conversions', () => {
  it('keeps confirmed, estimated and unknown quantities distinct through storage', () => {
    const rows = fromLegacyInventory(original, 'manual');
    rows[1]!.quantity = { ...known(0.5), status: 'estimated', unitId: 'block' };
    rows[2]!.quantity = {
      status: 'unknown',
      value: null,
      unitId: 'stalk',
      basisId: null,
      source: 'manual',
    };
    expect(parseInventoryV2(serializeInventoryV2(rows))).toEqual(rows);
    expect(rows[1]?.quantity.status).toBe('estimated');
    expect(rows[2]?.quantity.value).toBeNull();
  });
  it.each([0, -1, NaN, Infinity, '4', null, undefined])(
    'rejects invalid known amount %s without coercing it',
    (value) => {
      expect(() => validateQuantity({ ...known(), value })).toThrow();
    },
  );
  it.each([
    { ...known(), status: 'unknown' },
    { ...known(), unitId: 'g' },
    { ...known(), source: 'ai' },
    { ...known(), status: 'exact' },
    { ...known(), expiresOn: '2026-01-01' },
    { ...known(), basisId: '' },
    { ...known(), status: 'unknown', value: null, unitId: null, basisId: 'made-up' },
  ])('rejects malformed quantity metadata: %j', (value) => {
    expect(() => validateQuantity(value)).toThrow();
  });
  it('permits explicitly unknown amounts with or without a preferred unit', () => {
    for (const unitId of [null, 'count'] as const) {
      expect(
        validateQuantity({
          status: 'unknown',
          value: null,
          unitId,
          basisId: null,
          source: 'manual',
        }).value,
      ).toBeNull();
    }
  });
  it('only compares confirmed compatible amounts and preserves fractions', () => {
    expect(compareConfirmedQuantities(known(1.5), known(0.5))).toEqual({
      status: 'comparable',
      difference: 1,
    });
    expect(compareConfirmedQuantities(known(), { ...known(), status: 'estimated' })).toEqual({
      status: 'unresolved',
      reason: 'estimated',
    });
    expect(
      compareConfirmedQuantities(known(), {
        status: 'unknown',
        value: null,
        unitId: null,
        basisId: null,
        source: 'manual',
      }),
    ).toEqual({ status: 'unresolved', reason: 'unknown' });
    expect(compareConfirmedQuantities(known(), { ...known(), unitId: 'gram' })).toEqual({
      status: 'unresolved',
      reason: 'unit',
    });
  });
});

describe('stable units and ingredient identities', () => {
  it('supports the twelve requested labels without storing labels as IDs', () => {
    expect(Object.values(unitDefinitions).map((u) => u.labelKo)).toEqual([
      '개',
      '모',
      '대',
      '봉',
      '팩',
      '줌',
      '조각',
      '컵',
      '큰술',
      '작은술',
      'g',
      'ml',
    ]);
    expect(unitIds).not.toContain('개');
  });
  it('does not infer block/gram, count/gram, cup/ml or spoon/ml relationships', () => {
    for (const [a, b] of [
      ['block', 'gram'],
      ['count', 'gram'],
      ['cup', 'milliliter'],
      ['tablespoon', 'milliliter'],
    ] as const)
      expect(unitsCompatible({ unitId: a, basisId: null }, { unitId: b, basisId: null })).toBe(
        false,
      );
    expect(
      unitsCompatible({ unitId: 'gram', basisId: null }, { unitId: 'gram', basisId: null }),
    ).toBe(true);
  });
  it.each([
    'block',
    'stalk',
    'bag',
    'pack',
    'handful',
    'piece',
    'cup',
    'tablespoon',
    'teaspoon',
  ] as const)('%s needs the same explicit basis before strict comparison', (unitId) => {
    expect(unitsCompatible({ unitId, basisId: null }, { unitId, basisId: null })).toBe(false);
    expect(unitsCompatible({ unitId, basisId: 'small' }, { unitId, basisId: 'large' })).toBe(false);
    expect(
      unitsCompatible(
        { unitId, basisId: 'agreed-definition' },
        { unitId, basisId: 'agreed-definition' },
      ),
    ).toBe(true);
  });
  it('resolves known aliases to stable IDs and keeps distinct foods distinct', () => {
    expect(ingredientIdForName('계란')).toBe('catalog:egg');
    expect(ingredientIdForName(' EGGS ')).toBe('catalog:egg');
    expect(ingredientIdForName('흰 쌀밥')).toBe('catalog:cooked_rice');
    expect(ingredientIdForName('적양파')).not.toBe(ingredientIdForName('양파'));
    expect(isIngredientId('catalog:toString')).toBe(false);
    expect(isIngredientId('catalog:nonexistent')).toBe(false);
    expect(isIngredientId('custom:hello')).toBe(false);
  });
  it('gives custom names repeatable collision-free IDs without losing original spelling', () => {
    for (const name of ['엄마표 소스', '自制酱料', '  My Secret Sauce  ', '🍄 Sauce', '\ud800']) {
      const row = fromLegacyInventory(
        [{ id: 'custom', name, quantity: 1, unit: '개', expiresOn: null }],
        'legacy',
      )[0]!;
      expect(isIngredientId(row.ingredientId)).toBe(true);
      expect(row.ingredientId).toBe(ingredientIdForName(name));
      expect(parseInventoryV2(serializeInventoryV2([row]))[0]?.name).toBe(name);
    }
    expect(ingredientIdForName('a')).not.toBe(ingredientIdForName('aa'));
  });
  it('provides type-specific preferences only, never inferred quantities', () => {
    expect(recommendedUnitIds('catalog:egg')).toEqual(['count']);
    expect(recommendedUnitIds('catalog:tofu')[0]).toBe('block');
    expect(recommendedUnitIds('catalog:green_onion')[0]).toBe('stalk');
    expect(recommendedUnitIds(ingredientIdForName('나만의 소스'))).toEqual([]);
    for (const definition of Object.values(ingredientDefinitions)) {
      for (const id of definition.recommendedUnits) expect(unitIds).toContain(id);
    }
  });
});

describe('lossless v2 model and strict legacy adapter', () => {
  it('preserves existing recipe matching, dated batches and deduction behavior', () => {
    const migrated = fromLegacyInventory(original, 'legacy');
    const legacy = toLegacyInventory(parseInventoryV2(serializeInventoryV2(migrated)));
    expect(legacy).toEqual(original);
    expect(recommend(legacy, defaultPreferences, undefined, '2026-12-07')).toEqual(
      recommend(original, defaultPreferences, undefined, '2026-12-07'),
    );
    expect(applyDeductions(legacy, [{ id: 'tofu', quantity: 100 }])).toEqual(
      applyDeductions(original, [{ id: 'tofu', quantity: 100 }]),
    );
  });
  it('preserves custom name/identity/provenance on unchanged legacy saves', () => {
    const rows = fromLegacyInventory([{ ...original[0]!, name: '  My Sauce  ' }], 'legacy');
    const projected = toLegacyInventory(rows);
    const unchanged = mergeLegacyInventory(rows, projected);
    expect(unchanged).toEqual(rows);
    const changedAmount = mergeLegacyInventory(rows, [{ ...projected[0]!, quantity: 2 }])[0]!;
    expect(changedAmount.name).toBe('  My Sauce  ');
    expect(changedAmount.ingredientId).toBe(rows[0]?.ingredientId);
    expect(changedAmount.quantity.source).toBe('manual');
    const renamed = mergeLegacyInventory(rows, [{ ...projected[0]!, name: '달걀' }])[0]!;
    expect(renamed.ingredientId).toBe('catalog:egg');
    expect(renamed.quantity.source).toBe('manual');
  });
  it.each(['unknown', 'estimated', 'household'] as const)(
    'rejects lossy projection and full-list overwrite of %s rows',
    (kind) => {
      const rows = fromLegacyInventory(original, 'legacy');
      rows[0]!.quantity =
        kind === 'unknown'
          ? { status: 'unknown', value: null, unitId: null, basisId: null, source: 'manual' }
          : {
              ...known(),
              ...(kind === 'estimated' ? { status: 'estimated' } : { unitId: 'block' }),
            };
      expect(() => toLegacyInventory(rows)).toThrow();
      expect(() => mergeLegacyInventory(rows, [])).toThrow();
    },
  );
  it('rejects duplicate batches, invalid IDs/dates and unknown fields rather than dropping them', () => {
    const rows = fromLegacyInventory(original, 'legacy');
    expect(() => validateInventoryV2([...rows, rows[0]])).toThrow();
    expect(() => validateInventoryV2([{ ...rows[0], ingredientId: 'catalog:absent' }])).toThrow();
    expect(() => validateInventoryV2([{ ...rows[0], ingredientId: 'catalog:tofu' }])).toThrow();
    expect(() => validateInventoryV2([{ ...rows[0], ingredientId: 'custom:0061' }])).toThrow();
    expect(() => validateInventoryV2([{ ...rows[0], expiresOn: '2026-02-30' }])).toThrow();
    expect(() => validateInventoryV2([{ ...rows[0], newField: 'do-not-drop' }])).toThrow();
    expect(() => parseInventoryV2('{"version":3,"inventory":[]}')).toThrow();
    expect(() => parseInventoryV2('{"version":2,"inventory":[],"future":true}')).toThrow();
  });
});

it.each(unitIds)('v2 round-trips %s without a label or weight conversion', (unitId) => {
  const rows = fromLegacyInventory(original, 'manual');
  rows[0]!.quantity = { status: 'estimated', value: 0.5, unitId, basisId: null, source: 'manual' };
  const parsed = parseInventoryV2(serializeInventoryV2(rows));
  expect(parsed[0]?.quantity).toEqual(rows[0]?.quantity);
  expect(parsed[0]?.id).toBe('eggs');
});
