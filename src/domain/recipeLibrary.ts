import { recipes } from './recipes';
import { fitsDiet, type RuntimePreferences } from './recipesV2';

export const categories = ['전체', '중식', '한식'] as const;
export type Category = (typeof categories)[number];
// Browsing labels only. Shared dishes need not claim a national origin.
export const cuisine: Readonly<Record<string, Exclude<Category, '전체'> | '가정식'>> = {
  'tomato-potato': '중식',
  'potato-pan': '한식',
  'tofu-leek': '중식',
  'egg-leek': '중식',
  'tofu-egg-soup': '한식',
  'potato-onion': '한식',
  'tomato-egg': '중식',
  'mushroom-tofu': '한식',
  zucchini: '한식',
  'cabbage-egg': '한식',
  'egg-rice': '중식',
  'carrot-rice': '중식',
  'potato-soup': '한식',
  'cucumber-tofu': '한식',
  broccoli: '중식',
  'milk-egg': '가정식',
  'chicken-cabbage': '중식',
};
export function browse(category: Category, preferences: RuntimePreferences) {
  const group = recipes.filter((r) => category === '전체' || cuisine[r.id] === category);
  const visible = group.filter((r) => fitsDiet(r, preferences));
  return { visible, filtered: visible.length < group.length };
}
