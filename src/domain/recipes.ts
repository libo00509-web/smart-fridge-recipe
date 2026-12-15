import {
  dateStatus,
  localDate,
  normalizeName,
  roundQuantity,
  type Ingredient,
  type Deduction,
  type Unit,
} from './inventory';

export type Diet = '일반식' | '채식' | '비건';
export const allergyOptions = ['달걀', '우유', '땅콩', '대두', '밀', '갑각류'] as const;
export type Requirement = { name: string; quantity: number; unit: Unit };
export type Recipe = {
  id: string;
  name: string;
  minutes: number;
  servings: number;
  ingredients: Requirement[];
  allergens: string[] | null;
  diets: Diet[] | null;
  staples: string[];
  steps: string[];
};
export type Preferences = {
  minutes: number;
  servings: number;
  allergies: string[];
  avoid: string[];
  diet: Diet;
  availableOnly: boolean;
};
export const defaultPreferences: Preferences = {
  minutes: 20,
  servings: 1,
  allergies: [],
  avoid: [],
  diet: '일반식',
  availableOnly: false,
};
const allDiets: Diet[] = ['일반식', '채식', '비건'];
const vegDiets: Diet[] = ['일반식', '채식'];
const g = (name: string, quantity: number): Requirement => ({ name, quantity, unit: 'g' });
const count = (name: string, quantity: number): Requirement => ({ name, quantity, unit: '개' });
function recipe(
  id: string,
  name: string,
  minutes: number,
  ingredients: Requirement[],
  allergens: string[],
  diets: Diet[],
  staples: string[],
  steps: string[],
): Recipe {
  return { id, name, minutes, servings: 1, ingredients, allergens, diets, staples, steps };
}

// Original, small-batch recipes. Only water, salt and cooking oil are assumed staples.
export const recipes: Recipe[] = [
  recipe(
    'tofu-leek',
    '대파 두부볶음',
    15,
    [g('두부', 150), g('대파', 50)],
    ['대두'],
    allDiets,
    ['식용유', '소금'],
    [
      '두부의 물기를 제거하고 먹기 좋은 크기로 썰어 주세요.',
      '대파를 깨끗이 씻고 적당한 크기로 썰어 주세요.',
      '팬에 식용유를 두르고 두부와 대파를 볶아 주세요.',
      '두부를 충분히 익힌 후 소금으로 간을 맞춰 주세요.',
    ],
  ),
  recipe(
    'egg-leek',
    '대파 달걀볶음',
    10,
    [count('달걀', 2), g('대파', 30)],
    ['달걀'],
    vegDiets,
    ['식용유', '소금'],
    [
      '대파를 씻어 잘게 썰고 달걀을 풀어 주세요.',
      '팬에 식용유를 두르고 대파를 볶아 주세요.',
      '달걀을 넣고 저어 완전히 익힌 뒤 소금으로 간해 주세요.',
    ],
  ),
  recipe(
    'tofu-egg-soup',
    '두부 달걀국',
    20,
    [g('두부', 100), count('달걀', 1), g('대파', 20)],
    ['대두', '달걀'],
    vegDiets,
    ['물', '소금'],
    [
      '두부와 대파를 씻어 썰어 주세요.',
      '냄비에 물을 넣어 끓이고 두부를 넣어 주세요.',
      '끓는 국에 푼 달걀과 대파를 넣고 달걀이 완전히 익을 때까지 끓여 주세요.',
      '소금으로 간을 맞춰 주세요.',
    ],
  ),
  recipe(
    'potato-onion',
    '감자 양파볶음',
    20,
    [g('감자', 150), g('양파', 50)],
    [],
    allDiets,
    ['식용유', '소금'],
    [
      '감자와 양파를 씻어 가늘게 채 썰어 주세요.',
      '팬에 식용유를 두르고 감자를 먼저 볶아 주세요.',
      '양파를 넣고 감자가 속까지 익을 때까지 볶은 뒤 소금으로 간해 주세요.',
    ],
  ),
  recipe(
    'tomato-egg',
    '토마토 달걀볶음',
    15,
    [g('토마토', 150), count('달걀', 2)],
    ['달걀'],
    vegDiets,
    ['식용유', '소금'],
    [
      '토마토를 씻어 썰고 달걀을 풀어 주세요.',
      '기름을 두른 팬에서 달걀을 완전히 익혀 덜어 주세요.',
      '토마토를 부드러워질 때까지 볶고 달걀을 다시 넣어 소금으로 간해 주세요.',
    ],
  ),
  recipe(
    'mushroom-tofu',
    '두부 버섯볶음',
    15,
    [g('두부', 150), g('버섯', 100)],
    ['대두'],
    allDiets,
    ['식용유', '소금'],
    [
      '두부는 물기를 제거해 썰고 버섯은 손질해 주세요.',
      '기름을 두른 팬에 두부를 넣고 노릇하게 구워 주세요.',
      '버섯을 넣어 충분히 익힌 뒤 소금으로 간해 주세요.',
    ],
  ),
  recipe(
    'zucchini',
    '애호박 양파볶음',
    15,
    [g('애호박', 150), g('양파', 50)],
    [],
    allDiets,
    ['식용유', '소금'],
    [
      '애호박과 양파를 씻어 얇게 썰어 주세요.',
      '기름을 두른 팬에 양파를 먼저 볶아 주세요.',
      '애호박을 넣어 부드럽게 익힌 뒤 소금으로 간해 주세요.',
    ],
  ),
  recipe(
    'cabbage-egg',
    '양배추 달걀전',
    20,
    [g('양배추', 100), count('달걀', 2)],
    ['달걀'],
    vegDiets,
    ['식용유', '소금'],
    [
      '양배추를 씻어 잘게 채 썰어 주세요.',
      '달걀을 풀어 양배추와 소금을 섞어 주세요.',
      '기름을 두른 팬에 얇게 펼쳐 양면과 속을 완전히 익혀 주세요.',
    ],
  ),
  recipe(
    'egg-rice',
    '달걀 볶음밥',
    15,
    [g('밥', 200), count('달걀', 1), g('대파', 20)],
    ['달걀'],
    vegDiets,
    ['식용유', '소금'],
    [
      '대파를 씻어 잘게 썰어 주세요.',
      '기름을 두른 팬에서 대파와 푼 달걀을 볶아 주세요.',
      '밥을 넣고 덩어리를 풀면서 충분히 뜨겁게 볶은 뒤 소금으로 간해 주세요.',
    ],
  ),
  recipe(
    'carrot-rice',
    '당근 양파 볶음밥',
    20,
    [g('밥', 200), g('당근', 50), g('양파', 50)],
    [],
    allDiets,
    ['식용유', '소금'],
    [
      '당근과 양파를 씻어 잘게 다져 주세요.',
      '기름을 두른 팬에서 채소를 충분히 볶아 주세요.',
      '밥을 넣고 충분히 뜨겁게 볶은 뒤 소금으로 간해 주세요.',
    ],
  ),
  recipe(
    'potato-soup',
    '감자 대파국',
    25,
    [g('감자', 150), g('대파', 30)],
    [],
    allDiets,
    ['물', '소금'],
    [
      '감자와 대파를 씻어 먹기 좋게 썰어 주세요.',
      '냄비에 물과 감자를 넣고 끓여 주세요.',
      '감자가 속까지 익으면 대파를 넣고 한소끔 끓인 뒤 소금으로 간해 주세요.',
    ],
  ),
  recipe(
    'cucumber-tofu',
    '오이 두부무침',
    10,
    [g('오이', 100), g('두부', 100)],
    ['대두'],
    allDiets,
    ['소금'],
    [
      '두부를 끓는 물에 충분히 데친 뒤 식혀 물기를 빼 주세요.',
      '오이를 씻어 얇게 썰어 주세요.',
      '으깬 두부와 오이를 섞고 소금으로 간한 뒤 바로 드세요.',
    ],
  ),
  recipe(
    'broccoli',
    '브로콜리 마늘볶음',
    15,
    [g('브로콜리', 150), g('마늘', 10)],
    [],
    allDiets,
    ['식용유', '소금', '물'],
    [
      '브로콜리와 마늘을 손질해 씻어 주세요.',
      '브로콜리를 끓는 물에 데친 뒤 물기를 빼 주세요.',
      '기름을 두른 팬에 썬 마늘과 브로콜리를 볶고 소금으로 간해 주세요.',
    ],
  ),
  recipe(
    'milk-egg',
    '우유 스크램블에그',
    10,
    [count('달걀', 2), { name: '우유', quantity: 30, unit: 'ml' }],
    ['달걀', '우유'],
    vegDiets,
    ['식용유', '소금'],
    [
      '달걀과 우유, 소금을 고루 섞어 주세요.',
      '기름을 두른 팬에 달걀물을 부어 주세요.',
      '약한 불에서 저으며 흐르는 달걀물이 없도록 완전히 익혀 주세요.',
    ],
  ),
  recipe(
    'chicken-cabbage',
    '닭고기 양배추볶음',
    25,
    [g('닭고기', 150), g('양배추', 100), g('마늘', 10)],
    [],
    ['일반식'],
    ['식용유', '소금'],
    [
      '양배추와 마늘을 씻어 썰고 닭고기는 별도 도마에서 작게 썰어 주세요.',
      '기름을 두른 팬에 닭고기를 넣어 볶아 주세요.',
      '채소를 넣고 닭고기 중심부가 75°C 이상에서 1분 이상 익도록 충분히 가열한 뒤 소금으로 간해 주세요.',
    ],
  ),
  recipe(
    'tomato-potato',
    '토마토 감자볶음',
    15,
    [g('토마토', 150), g('감자', 150)],
    [],
    allDiets,
    ['식용유', '소금'],
    [
      '감자는 껍질을 벗겨 얇게 반달 모양으로 썰고 토마토는 한입 크기로 썰어 주세요.',
      '팬에 기름을 두르고 중불에서 감자가 거의 익을 때까지 볶아 주세요.',
      '토마토를 넣고 감자가 부드러워질 때까지 볶은 뒤 소금으로 간해 주세요.',
    ],
  ),
  recipe(
    'potato-pan',
    '감자부침',
    18,
    [g('감자', 180)],
    [],
    allDiets,
    ['식용유', '소금'],
    [
      '감자는 껍질을 벗기고 3mm 두께로 둥글게 썰어 물기를 닦아 주세요.',
      '팬에 기름을 두르고 감자를 겹치지 않게 한 겹으로 놓아 주세요.',
      '중약불에서 뒤집어 가며 양면이 노릇하고 속까지 부드럽게 익으면 소금을 살짝 뿌려 주세요.',
    ],
  ),
];

// Recipe ingredients are the main requirements. Assumed staples live separately.
export function relevance(
  coverage: number,
  present: number,
  total: number,
  soon: number,
  missing: number,
  pending: number,
) {
  return 60 * coverage + (40 * present) / total + 15 * soon - 10 * missing - 3 * pending;
}
type Ranked = { recipe: Recipe; score: number; missingCount: number; verificationCount?: number };
export function compareMatches(a: Ranked, b: Ranked) {
  const ready = (m: Ranked) => Number(!m.missingCount && !m.verificationCount);
  return (
    ready(b) - ready(a) ||
    b.score - a.score ||
    a.missingCount - b.missingCount ||
    a.recipe.minutes - b.recipe.minutes ||
    a.recipe.id.localeCompare(b.recipe.id)
  );
}

export type Match = {
  recipe: Recipe;
  requirements: (Requirement & { available: number; missing: number; incompatible: boolean })[];
  missingCount: number;
  soonNames: string[];
  score: number;
};

export function matchRecipe(
  recipe: Recipe,
  inventory: Ingredient[],
  servings: number,
  today = localDate(),
): Match {
  const usable = inventory.filter(
    (item) => dateStatus(item.expiresOn, today) !== 'past' && item.quantity > 0,
  );
  const requirements = recipe.ingredients.map((ingredient) => {
    const quantity = roundQuantity((ingredient.quantity * servings) / recipe.servings);
    const named = usable.filter(
      (item) => normalizeName(item.name) === normalizeName(ingredient.name),
    );
    const available = roundQuantity(
      named
        .filter((item) => item.unit === ingredient.unit)
        .reduce((total, item) => total + item.quantity, 0),
    );
    return {
      ...ingredient,
      quantity,
      available,
      missing: roundQuantity(Math.max(0, quantity - available)),
      incompatible: named.some((item) => item.unit !== ingredient.unit),
    };
  });
  const soonNames = requirements
    .filter((required) =>
      usable.some(
        (item) =>
          normalizeName(item.name) === normalizeName(required.name) &&
          item.unit === required.unit &&
          dateStatus(item.expiresOn, today) === 'soon',
      ),
    )
    .map((item) => item.name);
  const missingCount = requirements.filter((item) => item.missing > 0).length;
  const coverage =
    requirements.reduce((sum, item) => sum + Math.min(item.available / item.quantity, 1), 0) /
    requirements.length;
  // Eligibility is checked separately; scoring never overrides exclusions.
  return {
    recipe,
    requirements,
    missingCount,
    soonNames,
    score: relevance(
      coverage,
      requirements.filter((i) => i.available > 0 || i.incompatible).length,
      requirements.length,
      soonNames.length,
      missingCount,
      0,
    ),
  };
}

export function recommend(
  inventory: Ingredient[],
  preferences: Preferences,
  catalog = recipes,
  today = localDate(),
): Match[] {
  if (
    !Number.isFinite(preferences.servings) ||
    preferences.servings <= 0 ||
    !Number.isFinite(preferences.minutes) ||
    preferences.minutes <= 0
  )
    return [];
  const allergies = preferences.allergies.map(normalizeName).filter(Boolean);
  const avoid = preferences.avoid.map(normalizeName).filter(Boolean);
  return catalog
    .filter((recipe) => {
      if (
        recipe.minutes > preferences.minutes ||
        !recipe.allergens ||
        !recipe.diets ||
        !recipe.diets.includes(preferences.diet)
      )
        return false;
      const names = [...recipe.ingredients.map((i) => i.name), ...recipe.staples].map(
        normalizeName,
      );
      return (
        !allergies.some(
          (allergy) =>
            recipe.allergens!.map(normalizeName).includes(allergy) || names.includes(allergy),
        ) && !avoid.some((name) => names.includes(name))
      );
    })
    .map((recipe) => matchRecipe(recipe, inventory, preferences.servings, today))
    .filter((match) => match.requirements.some((i) => i.available > 0 || i.incompatible))
    .filter((match) => match.missingCount <= (preferences.availableOnly ? 0 : 2))
    .sort(compareMatches)
    .slice(0, 3);
}

export function planDeductions(
  match: Match,
  inventory: Ingredient[],
  today = localDate(),
): Deduction[] {
  const deductions: Deduction[] = [];
  for (const requirement of match.requirements) {
    let remaining = requirement.quantity;
    const batches = inventory
      .filter(
        (item) =>
          normalizeName(item.name) === normalizeName(requirement.name) &&
          item.unit === requirement.unit &&
          dateStatus(item.expiresOn, today) !== 'past',
      )
      .sort(
        (a, b) =>
          (a.expiresOn ?? '9999-12-31').localeCompare(b.expiresOn ?? '9999-12-31') ||
          a.id.localeCompare(b.id),
      );
    for (const batch of batches) {
      const quantity = roundQuantity(Math.min(batch.quantity, remaining));
      if (quantity > 0) deductions.push({ id: batch.id, quantity });
      remaining = roundQuantity(remaining - quantity);
    }
  }
  return deductions;
}
