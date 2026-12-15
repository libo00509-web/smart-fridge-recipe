import {
  ingredientDefinitions,
  ingredientIdForName,
  type CatalogIngredientId,
} from '../domain/ingredients';
import { messages } from './messages';
import {
  confirmDrafts as confirmBase,
  reviewRisk as riskBase,
  fromDraft as fromBase,
  preferredUnits as preferredBase,
  type InventoryDraft,
} from '../domain/inventoryWorkflow';
import type { InventoryItemV2 } from '../domain/inventoryV2';
/** UI input adapter only: never change provider parsing or the canonical registry/old inventory. */
const aliases: Record<string, string> = {
  花生: '땅콩',
  大豆: '대두',
  小麦: '밀',
  甲壳类: '갑각류',
  鸡蛋: '달걀',
  蛋: '달걀',
  豆腐: '두부',
  大葱: '대파',
  土豆: '감자',
  马铃薯: '감자',
  番茄: '토마토',
  西红柿: '토마토',
  洋葱: '양파',
  红洋葱: '적양파',
  蘑菇: '버섯',
  西葫芦: '애호박',
  圆白菜: '양배추',
  卷心菜: '양배추',
  米饭: '밥',
  熟米饭: '밥',
  胡萝卜: '당근',
  黄瓜: '오이',
  西兰花: '브로콜리',
  大蒜: '마늘',
  蒜: '마늘',
  牛奶: '우유',
  鸡肉: '닭고기',
  水: '물',
  盐: '소금',
  食用油: '식용유',
};
export function canonicalInputName(name: string): string {
  return aliases[name.trim().replace(/\s+/g, ' ')] ?? name;
}
export function canonicalDraft(d: InventoryDraft): InventoryDraft {
  if (d.original && d.name === d.original.name) return d;
  const name = canonicalInputName(d.name);
  return name === d.name ? d : { ...d, name };
}
export function entryName(d: InventoryDraft, locale: 'ko' | 'zh-CN'): string {
  if (
    !d.name.trim() ||
    (d.original?.ingredientId.startsWith('custom:') && d.name === d.original.name)
  )
    return d.name;
  const canonical = canonicalInputName(d.name);
  const id = ingredientIdForName(canonical);
  if (!id.startsWith('catalog:')) return d.name;
  // Keep Korean/raw input spelling in Korean mode; Chinese display is independent of draft data.
  return locale === 'ko'
    ? d.name
    : (messages[ingredientDefinitions[id.slice(8) as CatalogIngredientId].nameKo] ?? d.name);
}
export const fromDraft = (d: InventoryDraft) => fromBase(canonicalDraft(d));
export const preferredUnits = (name: string) => preferredBase(canonicalInputName(name));
export const reviewRisk = (d: InventoryDraft, all: InventoryDraft[], stock: InventoryItemV2[]) =>
  riskBase(canonicalDraft(d), all.map(canonicalDraft), stock);
export const confirmDrafts = (all: InventoryDraft[], stock: InventoryItemV2[], ack: boolean) => {
  // Validate canonical identities, retain user's raw drafts/review history and stable IDs.
  confirmBase(all.map(canonicalDraft), stock, ack);
  return all.map((d) => ({ ...d, needsReview: false, riskReviewed: true }));
};
export function canonicalRestriction(name: string): string {
  const value = canonicalInputName(name);
  const id = ingredientIdForName(value);
  return id.startsWith('catalog:')
    ? ingredientDefinitions[id.slice(8) as CatalogIngredientId].nameKo
    : value;
}
