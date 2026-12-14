import {
  customIngredientIdForName,
  ingredientIdForName,
  isIngredientId,
  type IngredientId,
} from './ingredients';
import { normalizeName, validDate, type Ingredient } from './inventory';
import { validateQuantity, type Quantity, type QuantitySource } from './quantities';
import { legacyUnitIds } from './units';

export type InventoryItemV2 = {
  id: string;
  ingredientId: IngredientId;
  /** Preserve the original name, including custom names; never use a translation as identity. */
  name: string;
  quantity: Quantity;
  expiresOn: string | null;
};
const invalid = () => new Error('저장된 식재료를 확인해 주세요.');
export function validateInventoryV2(value: unknown): InventoryItemV2[] {
  if (!Array.isArray(value)) throw invalid();
  const ids = new Set<string>();
  return value.map((raw: unknown) => {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw invalid();
    const item = raw as Record<string, unknown>;
    if (
      Object.keys(item).some(
        (k) => !['id', 'ingredientId', 'name', 'quantity', 'expiresOn'].includes(k),
      ) ||
      typeof item.id !== 'string' ||
      !item.id ||
      ids.has(item.id) ||
      !isIngredientId(item.ingredientId) ||
      typeof item.name !== 'string' ||
      !item.name.trim() ||
      !(
        item.expiresOn === null ||
        (typeof item.expiresOn === 'string' && validDate(item.expiresOn))
      )
    )
      throw invalid();
    const expectedId = item.ingredientId.startsWith('custom:')
      ? customIngredientIdForName(item.name)
      : ingredientIdForName(item.name);
    if (item.ingredientId !== expectedId) throw invalid();
    ids.add(item.id);
    return {
      id: item.id,
      ingredientId: item.ingredientId,
      name: item.name,
      quantity: validateQuantity(item.quantity),
      expiresOn: item.expiresOn,
    };
  });
}
export function parseInventoryV2(raw: string): InventoryItemV2[] {
  const data: unknown = JSON.parse(raw);
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw invalid();
  const envelope = data as Record<string, unknown>;
  if (
    envelope.version !== 2 ||
    Object.keys(envelope).some((k) => !['version', 'inventory'].includes(k))
  )
    throw invalid();
  return validateInventoryV2(envelope.inventory);
}
export function serializeInventoryV2(inventory: InventoryItemV2[]): string {
  return JSON.stringify({ version: 2, inventory: validateInventoryV2(inventory) });
}
export function fromLegacyInventory(
  inventory: Ingredient[],
  source: QuantitySource,
): InventoryItemV2[] {
  return validateInventoryV2(
    inventory.map((item) => ({
      id: item.id,
      ingredientId: ingredientIdForName(item.name),
      name: item.name,
      quantity: {
        status: 'confirmed',
        value: item.quantity,
        unitId: legacyUnitIds[item.unit],
        basisId: null,
        source,
      },
      expiresOn: item.expiresOn,
    })),
  );
}
/** Never approximate, filter out rich rows, or coerce unknown quantities to 0/1. */
export function toLegacyInventory(inventory: InventoryItemV2[]): Ingredient[] {
  return validateInventoryV2(inventory).map((item) => {
    const q = item.quantity;
    const unit =
      q.unitId === 'count'
        ? '개'
        : q.unitId === 'gram'
          ? 'g'
          : q.unitId === 'milliliter'
            ? 'ml'
            : null;
    if (
      q.status !== 'confirmed' ||
      q.basisId !== null ||
      q.ai !== undefined ||
      q.source === 'ai' ||
      !unit
    )
      throw new Error('현재 화면에서 처리할 수 없는 재고가 있어요. 기존 데이터는 보존했어요.');
    return {
      id: item.id,
      name: normalizeName(item.name),
      quantity: q.value,
      unit,
      expiresOn: item.expiresOn,
    };
  });
}
/** Full-list legacy saves retain unchanged v2 identity, original spelling and provenance. */
export function mergeLegacyInventory(
  previous: InventoryItemV2[],
  next: Ingredient[],
): InventoryItemV2[] {
  const projected = toLegacyInventory(previous); // Fail closed even when next is empty.
  const converted = fromLegacyInventory(next, 'manual');
  return converted.map((item, i) => {
    const old = previous.find((row) => row.id === item.id);
    const display = projected.find((row) => row.id === item.id);
    const input = next[i]!;
    if (!old || !display) return item;
    const sameName = normalizeName(input.name) === display.name;
    return {
      ...item,
      ...(sameName ? { ingredientId: old.ingredientId, name: old.name } : {}),
      ...(sameName && input.quantity === display.quantity && input.unit === display.unit
        ? { quantity: old.quantity }
        : {}),
    };
  });
}
