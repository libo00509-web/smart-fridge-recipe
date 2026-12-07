import type { UnitId } from './units';
type Definition = {
  nameKo: string;
  aliases?: readonly string[];
  recommendedUnits: readonly UnitId[];
};
export const ingredientDefinitions = {
  egg: { nameKo: '달걀', aliases: ['계란', 'egg', 'eggs'], recommendedUnits: ['count'] },
  tofu: { nameKo: '두부', aliases: ['tofu'], recommendedUnits: ['block', 'gram'] },
  green_onion: { nameKo: '대파', aliases: ['파'], recommendedUnits: ['stalk', 'gram'] },
  potato: { nameKo: '감자', aliases: ['감자들'], recommendedUnits: ['count', 'gram'] },
  tomato: { nameKo: '토마토', recommendedUnits: ['count', 'gram'] },
  onion: { nameKo: '양파', recommendedUnits: ['count', 'gram'] },
  red_onion: { nameKo: '적양파', recommendedUnits: ['count', 'gram'] },
  mushroom: { nameKo: '버섯', recommendedUnits: ['handful', 'pack', 'gram'] },
  zucchini: { nameKo: '애호박', recommendedUnits: ['count', 'gram'] },
  cabbage: { nameKo: '양배추', recommendedUnits: ['piece', 'gram'] },
  cooked_rice: {
    nameKo: '밥',
    aliases: ['흰 쌀밥', '쌀밥', '흰밥'],
    recommendedUnits: ['cup', 'gram'],
  },
  carrot: { nameKo: '당근', recommendedUnits: ['count', 'gram'] },
  cucumber: { nameKo: '오이', recommendedUnits: ['count', 'gram'] },
  broccoli: { nameKo: '브로콜리', recommendedUnits: ['piece', 'gram'] },
  garlic: { nameKo: '마늘', recommendedUnits: ['piece', 'gram'] },
  milk: { nameKo: '우유', recommendedUnits: ['cup', 'milliliter'] },
  chicken: { nameKo: '닭고기', recommendedUnits: ['pack', 'gram'] },
  water: { nameKo: '물', recommendedUnits: ['cup', 'milliliter'] },
  salt: { nameKo: '소금', recommendedUnits: ['teaspoon', 'gram'] },
  cooking_oil: { nameKo: '식용유', recommendedUnits: ['tablespoon', 'teaspoon', 'milliliter'] },
} as const satisfies Record<string, Definition>;
export type CatalogIngredientId = keyof typeof ingredientDefinitions;
export type IngredientId = `catalog:${CatalogIngredientId}` | `custom:${string}`;
function lookupName(value: string) {
  return value.trim().replace(/\s+/g, ' ').toLowerCase();
}
export function ingredientIdForName(name: string): IngredientId {
  const normalized = lookupName(name);
  if (!normalized) throw new Error('식재료 이름을 입력해 주세요.');
  for (const [id, definition] of Object.entries(ingredientDefinitions)) {
    const entry: Definition = definition;
    if ([entry.nameKo, ...(entry.aliases ?? [])].some((alias) => lookupName(alias) === normalized))
      return `catalog:${id as CatalogIngredientId}`;
  }
  return customIngredientIdForName(name);
}
export function customIngredientIdForName(name: string): `custom:${string}` {
  const normalized = lookupName(name);
  if (!normalized) throw new Error('식재료 이름을 입력해 주세요.');
  // Collision-free for normalized names; preserve original display spelling separately.
  // UTF-16 handles every JS string, including unpaired surrogates.
  return `custom:${normalized
    .split('')
    .map((c) => c.charCodeAt(0).toString(16).padStart(4, '0'))
    .join('')}`;
}

export function isIngredientId(value: unknown): value is IngredientId {
  if (typeof value !== 'string') return false;
  if (value.startsWith('catalog:')) return Object.hasOwn(ingredientDefinitions, value.slice(8));
  return /^custom:(?:[0-9a-f]{4})+$/.test(value);
}
export function recommendedUnitIds(id: IngredientId): readonly UnitId[] {
  if (!id.startsWith('catalog:')) return [];
  return ingredientDefinitions[id.slice(8) as CatalogIngredientId]?.recommendedUnits ?? [];
}
