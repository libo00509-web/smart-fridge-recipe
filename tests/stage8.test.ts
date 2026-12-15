import { expect, it } from 'vitest';
import { defaultPreferences, recipes } from '../src/domain/recipes';
import { ingredientIdForName } from '../src/domain/ingredients';
import type { InventoryItemV2 } from '../src/domain/inventoryV2';
import {
  recommendV2,
  noMatchReason,
  mostlyHousehold,
  planUsage,
  type RuntimePreferences,
} from '../src/domain/recipesV2';
import { applyUsage } from '../src/domain/inventoryWorkflow';
import type { UnitId } from '../src/domain/units';
const today = '2026-12-15';
const food = (
  name: string,
  value = 1,
  unitId: UnitId = 'count',
  expiresOn: string | null = null,
): InventoryItemV2 => ({
  id: name,
  name,
  ingredientId: ingredientIdForName(name),
  expiresOn,
  quantity: { value, status: 'confirmed', source: 'manual', unitId, basisId: null },
});
const t = food('토마토'),
  p = food('감자'),
  e = food('달걀', 2);
const run = (stock: InventoryItemV2[], changes: Partial<RuntimePreferences> = {}) =>
  recommendV2(stock, { ...defaultPreferences, ...changes }, undefined, recipes, today);
const ids = (stock: InventoryItemV2[], changes: Partial<RuntimePreferences> = {}) =>
  run(stock, changes).map((m) => m.recipe.id);
const strict = { ...defaultPreferences, availableOnly: true };
const home = { ...strict, quantityMode: 'household' as const };
it('rejects empty, unrelated, staple-only and expired-only stock in all modes', () => {
  for (const stock of [
    [],
    [food('사과')],
    [food('물'), food('소금'), food('식용유')],
    [food('감자', 1, 'count', '2026-12-14')],
  ])
    for (const quantityMode of ['metric', 'household'] as const)
      for (const availableOnly of [false, true])
        expect(run(stock, { quantityMode, availableOnly })).toEqual([]);
  expect(noMatchReason([], strict, undefined, today).kind).toBe('empty');
  expect(noMatchReason([food('사과')], strict, undefined, today).kind).toBe('coverage');
});
it('requires a usable main ingredient for every result across the catalog', () => {
  for (const r of recipes)
    for (const i of r.ingredients) {
      const stock = [food(i.name), food('감자', 1, 'count', '2026-12-14')].map((x, n) => ({
        ...x,
        id: String(n),
      }));
      const results = run(stock, { minutes: 30 });
      expect(results.length).toBeGreaterThan(0);
      for (const m of results) {
        expect(
          m.requirements.some(
            (req) => req.ingredientId === stock[0]!.ingredientId && req.state !== 'unavailable',
          ),
        ).toBe(true);
        expect(m.missingCount).toBeLessThanOrEqual(2);
      }
    }
});
it.each(['unknown', 'estimated'] as const)(
  'ranks %s name matches without granting confirmed supply',
  (status) => {
    const stock = [t, e].map((x): InventoryItemV2 => ({
      ...x,
      quantity:
        status === 'unknown'
          ? { status, value: null, unitId: null, source: 'manual', basisId: null }
          : { status, value: x.quantity.value!, unitId: 'count', source: 'manual', basisId: null },
    }));
    for (const quantityMode of ['metric', 'household'] as const) {
      const results = run(stock, { quantityMode });
      expect(results.map((m) => m.recipe.id)).toEqual(['tomato-egg', 'egg-leek', 'milk-egg']);
      expect(results[0]).toMatchObject({ missingCount: 0, verificationCount: 2, score: 34 });
      expect(results[1]).toMatchObject({ missingCount: 1, verificationCount: 1, score: 7 });
      expect(run(stock, { quantityMode, availableOnly: true })).toEqual([]);
    }
  },
);
it('explains unit mismatch, pending quantities and inadequate stock separately', () => {
  expect(mostlyHousehold([p, t], today)).toBe(true);
  expect(ids([t, e], strict)).toEqual([]);
  expect(ids([t, e], home)).toEqual(['tomato-egg']);
  expect(ids([food('토마토', 150, 'gram'), e], strict)).toEqual(['tomato-egg']);
  expect(noMatchReason([t, e], strict, undefined, today)).toMatchObject({
    kind: 'closest',
    incompatible: true,
    alternative: 'household',
  });
  expect(noMatchReason([food('감자', 30, 'gram')], strict, undefined, today)).toMatchObject({
    kind: 'closest',
    incompatible: false,
    closest: { missingCount: 1, verificationCount: 0 },
  });
  expect(noMatchReason([e], { ...strict, allergies: ['달걀'] }, undefined, today).kind).toBe(
    'filters',
  );
  expect(ids([t, e], { ...home, servings: 2 })).toEqual([]);
});
it('uses independent potato portions and plans only compatible confirmed deductions', () => {
  expect(ids([p], home)).toEqual(['potato-pan']);
  expect(ids([p], strict)).toEqual([]);
  expect(ids([p, t], home)).toEqual(['tomato-potato', 'potato-pan']);
  expect(ids([p, t], strict)).toEqual([]);
  const stock = [food('토마토', 150, 'gram'), food('감자', 150, 'gram')];
  expect(ids(stock, strict)).toEqual(['tomato-potato']);
  expect(ids([food('감자', 180, 'gram')], strict)).toEqual(['potato-pan']);
  for (const items of [[p], [p, t], stock]) {
    const match = run(items, items === stock ? strict : home)[0]!;
    expect(applyUsage(items, planUsage(match, items, today))).toEqual([]);
  }
});
it('keeps dietary exclusions, time, availability and urgency ahead of ties', () => {
  expect(ids([p, t], { ...home, diet: '비건' })).toHaveLength(2);
  for (const limit of [
    { minutes: 10 },
    { avoid: ['감자'] },
    { allergies: ['감자'] },
    { allergies: ['식용유'] },
  ])
    expect(ids([p, t], limit)).toEqual(expect.not.arrayContaining(['tomato-potato']));
  expect(ids([p], { allergies: ['감자'] })).toEqual([]);
  expect(ids([e], { diet: '비건' })).toEqual([]);
  expect(ids([t, e, p], home)[0]).toBe('tomato-egg');
  const soon = food('감자', 1, 'count', '2026-12-16');
  expect(ids([t, e, soon], home)[0]).toBe('tomato-potato');
  expect(ids([t, e, { ...soon, expiresOn: '2026-12-14' }], home)).toEqual(['tomato-egg']);
});
