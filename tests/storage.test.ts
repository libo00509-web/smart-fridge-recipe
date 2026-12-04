import { describe, expect, it, vi } from 'vitest';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  loadInventory,
  parseInventory,
  saveInventory,
  storageKey,
} from '../src/storage/inventoryStorage';

vi.mock('@react-native-async-storage/async-storage', () => ({
  default: { getItem: vi.fn(), setItem: vi.fn() },
}));

const inventory = [{ id: 'a', name: '두부', quantity: 300, unit: 'g', expiresOn: null }];
describe('local storage', () => {
  it('round-trips versioned inventory and loads empty first-time storage', async () => {
    const raw = JSON.stringify({ version: 1, inventory });
    expect(parseInventory(null)).toEqual([]);
    expect(parseInventory(raw)).toEqual(inventory);
    vi.mocked(AsyncStorage.getItem).mockResolvedValue(raw);
    expect(await loadInventory()).toEqual(inventory);
    await saveInventory(inventory as Parameters<typeof saveInventory>[0]);
    expect(AsyncStorage.setItem).toHaveBeenCalledWith(storageKey, raw);
  });
  it.each([
    '{invalid',
    'null',
    '{}',
    '{"version":2,"inventory":[]}',
    JSON.stringify({ version: 1, inventory: [...inventory, ...inventory] }),
    JSON.stringify({ version: 1, inventory: [{ ...inventory[0], quantity: -1 }] }),
  ])('rejects malformed or unsupported data without overwriting it', (raw) => {
    expect(() => parseInventory(raw)).toThrow();
  });
  it('propagates read and save failures for the UI to handle', async () => {
    vi.mocked(AsyncStorage.getItem).mockRejectedValueOnce(new Error('Read failed'));
    await expect(loadInventory()).rejects.toThrow('Read failed');
    vi.mocked(AsyncStorage.setItem).mockRejectedValueOnce(new Error('Storage full'));
    await expect(saveInventory([])).rejects.toThrow('Storage full');
  });
});
