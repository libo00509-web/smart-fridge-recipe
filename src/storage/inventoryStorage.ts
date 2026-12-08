import AsyncStorage from '@react-native-async-storage/async-storage';
import { normalizeName, units, validDate, type Ingredient } from '../domain/inventory';

import {
  fromLegacyInventory,
  mergeLegacyInventory,
  parseInventoryV2,
  serializeInventoryV2,
  toLegacyInventory,
  validateInventoryV2,
  type InventoryItemV2,
} from '../domain/inventoryV2';

/** Historical key retained as an immutable migration source. */
export const storageKey = 'smart-fridge.inventory.v1';
export const storageKeyV2 = 'smart-fridge.inventory.v2';
export function parseInventory(raw: string | null): Ingredient[] {
  if (raw === null) return [];
  const data: unknown = JSON.parse(raw);
  if (
    !data ||
    typeof data !== 'object' ||
    !('version' in data) ||
    data.version !== 1 ||
    !('inventory' in data) ||
    !Array.isArray(data.inventory)
  )
    throw new Error('저장된 재고 형식을 읽을 수 없어요.');
  const ids = new Set<string>();
  return data.inventory.map((item: unknown) => {
    if (!item || typeof item !== 'object') throw new Error('저장된 식재료를 확인해 주세요.');
    const value = item as Ingredient;
    if (
      typeof value.id !== 'string' ||
      !value.id ||
      ids.has(value.id) ||
      typeof value.name !== 'string' ||
      !normalizeName(value.name) ||
      !Number.isFinite(value.quantity) ||
      value.quantity <= 0 ||
      !units.includes(value.unit) ||
      !(
        value.expiresOn === null ||
        (typeof value.expiresOn === 'string' && validDate(value.expiresOn))
      )
    )
      throw new Error('저장된 식재료를 확인해 주세요.');
    ids.add(value.id);
    return {
      id: value.id,
      name: normalizeName(value.name),
      quantity: value.quantity,
      unit: value.unit,
      expiresOn: value.expiresOn,
    };
  });
}
/** Pure migration preserves names exactly; unknown v1 fields fail instead of disappearing. */
function strictLegacyItems(raw: string): Ingredient[] {
  parseInventory(raw); // Preserve the public v1 parser's existing normalization contract.
  const data = JSON.parse(raw) as { version: number; inventory: Ingredient[] };
  if (
    Object.keys(data).some((k) => !['version', 'inventory'].includes(k)) ||
    data.inventory.some((item) =>
      Object.keys(item).some((k) => !['id', 'name', 'quantity', 'unit', 'expiresOn'].includes(k)),
    )
  )
    throw new Error('저장된 재고에 지원되지 않는 정보가 있어요. 기존 데이터는 보존했어요.');
  return data.inventory;
}
export function migrateInventoryV1(raw: string): InventoryItemV2[] {
  return fromLegacyInventory(strictLegacyItems(raw), 'legacy');
}

// Serialize this app instance's read/migrate/write operations; not a cross-tab transaction.
let pending: Promise<unknown> = Promise.resolve();
function serialized<T>(action: () => Promise<T>): Promise<T> {
  const result = pending.then(action);
  pending = result.catch(() => {});
  return result;
}
async function writeV2(inventory: InventoryItemV2[]): Promise<void> {
  const raw = serializeInventoryV2(inventory);
  await AsyncStorage.setItem(storageKeyV2, raw);
  if ((await AsyncStorage.getItem(storageKeyV2)) !== raw)
    throw new Error('재고 저장을 확인하지 못했어요. 다시 불러와 주세요.');
}
async function readV2(): Promise<InventoryItemV2[]> {
  const current = await AsyncStorage.getItem(storageKeyV2);
  if (current !== null) return parseInventoryV2(current); // Empty is authoritative; corrupt is an error.
  const original = await AsyncStorage.getItem(storageKey);
  if (original === null) return [];
  const migrated = migrateInventoryV1(original);
  // Detect another writer where possible; AsyncStorage has no compare-and-swap.
  const concurrent = await AsyncStorage.getItem(storageKeyV2);
  if (concurrent !== null) return parseInventoryV2(concurrent);
  if ((await AsyncStorage.getItem(storageKey)) !== original)
    throw new Error('재고가 변경됐어요. 다시 불러와 주세요.');
  await writeV2(migrated);
  return migrated;
}
export function loadInventoryV2(): Promise<InventoryItemV2[]> {
  return serialized(readV2);
}
export async function saveInventoryV2(
  inventory: InventoryItemV2[],
  expected?: InventoryItemV2[],
): Promise<void> {
  const validated = validateInventoryV2(inventory);
  const expectedRaw = expected ? serializeInventoryV2(expected) : undefined;
  return serialized(async () => {
    const current = await readV2();
    if (expectedRaw !== undefined && serializeInventoryV2(current) !== expectedRaw)
      throw new Error('재고가 변경됐어요. 다시 불러와 주세요.');
    await writeV2(validated);
  });
}
export function loadInventory(): Promise<Ingredient[]> {
  return serialized(async () => toLegacyInventory(await readV2()));
}
export async function saveInventory(inventory: Ingredient[]): Promise<void> {
  const validated = strictLegacyItems(JSON.stringify({ version: 1, inventory }));
  return serialized(async () => {
    await writeV2(mergeLegacyInventory(await readV2(), validated));
  });
}
/** Only the existing explicit user reset action bypasses corrupt-data validation. v1 stays untouched. */
export function resetInventory(): Promise<void> {
  return serialized(() => writeV2([]));
}
