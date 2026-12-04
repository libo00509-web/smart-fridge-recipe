import AsyncStorage from '@react-native-async-storage/async-storage';
import { normalizeName, units, validDate, type Ingredient } from '../domain/inventory';

export const storageKey = 'smart-fridge.inventory.v1';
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
export async function loadInventory(): Promise<Ingredient[]> {
  return parseInventory(await AsyncStorage.getItem(storageKey));
}
export async function saveInventory(inventory: Ingredient[]): Promise<void> {
  await AsyncStorage.setItem(storageKey, JSON.stringify({ version: 1, inventory }));
}
