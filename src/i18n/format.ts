import { messages } from './messages';
import {
  ingredientDefinitions,
  ingredientIdForName,
  type CatalogIngredientId,
} from '../domain/ingredients';
import { normalizeName, dateLabel } from '../domain/inventory';
import { quantityLabel, displayName, unitLabel } from '../domain/inventoryWorkflow';
import type { InventoryItemV2 } from '../domain/inventoryV2';
import type { Quantity } from '../domain/quantities';
import type { UnitId } from '../domain/units';
export type Locale = 'ko' | 'zh-CN';
export function translator(locale: Locale) {
  return (source: string | number | null | undefined, params: readonly unknown[] = []): string => {
    if (source === null || source === undefined) return '';
    const text = String(source);
    const key = text.replace(/\s+/g, ' ').trim();
    let translated = locale === 'zh-CN' ? messages[key] : undefined;
    if (locale === 'zh-CN' && translated === undefined && !params.length) {
      for (const [pattern, target] of Object.entries(messages)) {
        if (!/\{\d+\}/.test(pattern)) continue;
        const indices: string[] = [];
        const escaped = pattern
          .split(/(\{\d+\})/)
          .map((part) => {
            if (/^\{\d+\}$/.test(part)) {
              indices.push(part.slice(1, -1));
              return '(.+?)';
            }
            return part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          })
          .join('');
        const match = key.match(new RegExp('^' + escaped + '$'));
        if (match) {
          translated = target.replace(/\{(\d+)\}/g, (token, index) => {
            const found = indices.indexOf(index);
            const value = match[found + 1];
            return found < 0 ? token : (messages[value ?? ''] ?? value ?? '');
          });
          break;
        }
      }
    }
    const result =
      translated === undefined
        ? text
        : (text.match(/^\s*/)?.[0] ?? '') + translated + (text.match(/\s*$/)?.[0] ?? '');
    return result.replace(/\{(\d+)\}/g, (match, index) =>
      index in params ? String(params[Number(index)] ?? '') : match,
    );
  };
}
export function ingredientName(name: string, locale: Locale): string {
  if (!name.trim()) return name;
  const id = ingredientIdForName(name);
  if (!id.startsWith('catalog:')) return name;
  const canonical = ingredientDefinitions[id.slice(8) as CatalogIngredientId].nameKo;
  return locale === 'ko' ? normalizeName(name) : translator(locale)(canonical);
}
export function itemName(item: InventoryItemV2, locale: Locale): string {
  if (item.ingredientId.startsWith('custom:')) return item.name.trim();
  return locale === 'ko'
    ? displayName(item)
    : translator(locale)(
        ingredientDefinitions[item.ingredientId.slice(8) as CatalogIngredientId].nameKo,
      );
}
export function unitName(id: UnitId | null, locale: Locale): string {
  return translator(locale)(unitLabel(id));
}
export function quantityText(q: Quantity, locale: Locale): string {
  if (locale === 'ko') return quantityLabel(q);
  const unit = unitName(q.unitId, locale);
  return q.status === 'unknown'
    ? `数量未知${unit ? `（${unit}）` : ''}`
    : `${q.status === 'estimated' ? '约 ' : ''}${q.value} ${unit}`;
}
export function dateText(value: string | null, locale: Locale): string {
  const original = dateLabel(value);
  if (locale === 'ko') return original;
  if (original === '유통기한 미입력') return '未填写有效期';
  if (original.startsWith('기록된 날짜 지남')) return `记录日期已过 · ${value}`;
  return original.replace('D-day', '今天到期').replace('우선 사용', '优先使用');
}
