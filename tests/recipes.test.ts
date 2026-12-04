import { describe, expect, it } from 'vitest';
import {
  matchRecipe,
  planDeductions,
  recommend,
  recipes,
  defaultPreferences,
  type Preferences,
} from '../src/domain/recipes';
import { applyDeductions, type Ingredient } from '../src/domain/inventory';

const today = '2026-11-25';
const tofu = recipes.find((r) => r.id === 'tofu-leek')!;
const inventory: Ingredient[] = [
  { id: 'tofu-later', name: '두부', quantity: 100, unit: 'g', expiresOn: '2026-12-01' },
  { id: 'tofu-soon', name: '두부', quantity: 100, unit: 'g', expiresOn: '2026-11-26' },
  { id: 'tofu-unknown', name: '두부', quantity: 100, unit: 'g', expiresOn: null },
  { id: 'leek', name: '대파', quantity: 100, unit: 'g', expiresOn: null },
  { id: 'eggs', name: '달걀', quantity: 4, unit: '개', expiresOn: null },
];
const prefs = (overrides: Partial<Preferences> = {}): Preferences => ({
  ...defaultPreferences,
  ...overrides,
});
const find = (preferences = prefs(), stock = inventory) =>
  recommend(stock, preferences, [tofu], today);

describe('recipe data', () => {
  it('contains at least 15 unique complete Korean recipes with known compatibility', () => {
    expect(recipes.length).toBeGreaterThanOrEqual(15);
    expect(new Set(recipes.map((r) => r.id)).size).toBe(recipes.length);
    for (const recipe of recipes) {
      expect(recipe.steps.length).toBeGreaterThanOrEqual(3);
      expect(recipe.diets?.length).toBeGreaterThan(0);
      expect(recipe.allergens).not.toBeNull();
      expect(recipe.staples.every((s) => ['물', '소금', '식용유'].includes(s))).toBe(true);
      expect(new Set(recipe.ingredients.map((i) => i.name)).size).toBe(recipe.ingredients.length);
      expect(recipe.ingredients.every((i) => i.quantity > 0)).toBe(true);
    }
  });
});

describe('hard eligibility filters', () => {
  it('excludes allergen conflicts including ingredient aliases', () => {
    expect(find(prefs({ allergies: ['대두'] }))).toHaveLength(0);
    const eggRecipes = recipes.filter((r) => r.allergens?.includes('달걀'));
    expect(recommend(inventory, prefs({ allergies: ['계란'] }), eggRecipes, today)).toHaveLength(0);
  });
  it('excludes custom allergies, avoided ingredients and avoided staples', () => {
    expect(find(prefs({ allergies: ['대파'] }))).toHaveLength(0);
    expect(find(prefs({ avoid: ['두부'] }))).toHaveLength(0);
    expect(find(prefs({ avoid: ['소금'] }))).toHaveLength(0);
  });
  it('enforces diet and time without relaxing filters', () => {
    const animalRecipes = recipes.filter((r) => r.id === 'chicken-cabbage' || r.id === 'milk-egg');
    expect(
      recommend(inventory, prefs({ diet: '비건', minutes: 30 }), animalRecipes, today),
    ).toHaveLength(0);
    expect(find(prefs({ minutes: 10 }))).toHaveLength(0);
    expect(find(prefs({ minutes: 15 }))).toHaveLength(1);
  });
  it('excludes recipes with unknown compatibility even without selected restrictions', () => {
    expect(recommend(inventory, prefs(), [{ ...tofu, allergens: null }], today)).toHaveLength(0);
    expect(recommend(inventory, prefs(), [{ ...tofu, diets: null }], today)).toHaveLength(0);
  });
});

describe('availability and serving sizes', () => {
  it('combines compatible batches and scales all recipe quantities', () => {
    const match = matchRecipe(tofu, inventory, 2, today);
    expect(match.requirements[0]).toMatchObject({ quantity: 300, available: 300, missing: 0 });
    expect(match.requirements[1]?.quantity).toBe(100);
    expect(find(prefs({ servings: 2, availableOnly: true }))).toHaveLength(1);
    expect(find(prefs({ servings: 3, availableOnly: true }))).toHaveLength(0);
  });
  it('treats insufficient quantities as missing', () => {
    expect(matchRecipe(tofu, inventory, 3, today).requirements[0]?.missing).toBe(150);
  });
  it('never converts count to grams or milliliters', () => {
    const stock: Ingredient[] = [
      { id: 'block', name: '두부', quantity: 10, unit: '개', expiresOn: null },
    ];
    const match = matchRecipe(tofu, stock, 1, today);
    expect(match.requirements[0]).toMatchObject({ available: 0, missing: 150, incompatible: true });
    expect(find(prefs({ availableOnly: true }), stock)).toHaveLength(0);
  });
  it('excludes expired stock, allows unknown dates, and boosts only soon stock', () => {
    const old = inventory.map((i) => ({ ...i, expiresOn: '2026-11-24' }));
    expect(find(prefs({ availableOnly: true }), old)).toHaveLength(0);
    const unknown = inventory.map((i) => ({ ...i, expiresOn: null }));
    expect(find(prefs({ availableOnly: true }), unknown)).toHaveLength(1);
    expect(matchRecipe(tofu, unknown, 1, today).soonNames).toEqual([]);
    expect(matchRecipe(tofu, inventory, 1, today).soonNames).toEqual(['두부']);
  });
  it('allows at most two missing names and none in available-only mode', () => {
    expect(find(prefs(), [])).toHaveLength(1);
    const three = recipes.find((r) => r.id === 'tofu-egg-soup')!;
    expect(recommend([], prefs(), [three], today)).toHaveLength(0);
    expect(find(prefs({ availableOnly: true }), [])).toHaveLength(0);
  });
  it('returns up to three stable results and clear empty results', () => {
    const a = recommend(inventory, prefs(), recipes, today);
    expect(a).toHaveLength(3);
    expect(a).toEqual(recommend(inventory, prefs(), [...recipes].reverse(), today));
    expect(find(prefs({ minutes: 1 }))).toEqual([]);
    expect(find(prefs({ servings: NaN }))).toEqual([]);
  });
  it('ranks soon ingredient usage higher after eligibility filtering', () => {
    const urgent = matchRecipe(tofu, inventory, 1, today);
    const unknown = matchRecipe(
      tofu,
      inventory.map((i) => ({ ...i, expiresOn: null })),
      1,
      today,
    );
    expect(urgent.score).toBeGreaterThan(unknown.score);
    expect(find(prefs({ allergies: ['대두'] }))).toEqual([]);
  });
});

describe('cooking confirmation plan', () => {
  it('plans earliest dated batches first and leaves inventory unchanged until confirmation', () => {
    const match = matchRecipe(tofu, inventory, 1, today);
    const plan = planDeductions(match, inventory, today);
    expect(plan).toEqual([
      { id: 'tofu-soon', quantity: 100 },
      { id: 'tofu-later', quantity: 50 },
      { id: 'leek', quantity: 50 },
    ]);
    expect(inventory[1]?.quantity).toBe(100);
    const result = applyDeductions(inventory, plan);
    expect(result.find((i) => i.id === 'tofu-later')?.quantity).toBe(50);
    expect(result.find((i) => i.id === 'tofu-unknown')?.quantity).toBe(100);
    expect(() => applyDeductions(result, plan)).toThrow();
  });
  it('never deducts missing, expired or incompatible stock', () => {
    const bad: Ingredient[] = [
      { id: 'past', name: '두부', quantity: 300, unit: 'g', expiresOn: '2026-11-24' },
      { id: 'wrong', name: '大파', quantity: 50, unit: 'ml', expiresOn: null },
    ];
    expect(planDeductions(matchRecipe(tofu, bad, 1, today), bad, today)).toEqual([]);
  });
});
