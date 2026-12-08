import { beforeEach, describe, expect, it, vi } from 'vitest';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  loadInventory,
  loadInventoryV2,
  migrateInventoryV1,
  parseInventory,
  resetInventory,
  saveInventory,
  saveInventoryV2,
  storageKey,
  storageKeyV2,
} from '../src/storage/inventoryStorage';
import {
  fromLegacyInventory,
  serializeInventoryV2,
  type InventoryItemV2,
} from '../src/domain/inventoryV2';
import type { Ingredient } from '../src/domain/inventory';
vi.mock('@react-native-async-storage/async-storage', () => ({
  default: { getItem: vi.fn(), setItem: vi.fn() },
}));
const inventory: Ingredient[] = [
  { id: 'a', name: '두부', quantity: 300, unit: 'g', expiresOn: null },
];
const rawV1 = JSON.stringify({ version: 1, inventory });
let data: Map<string, string>;
beforeEach(() => {
  vi.resetAllMocks();
  data = new Map();
  vi.mocked(AsyncStorage.getItem).mockImplementation(async (key) => data.get(key) ?? null);
  vi.mocked(AsyncStorage.setItem).mockImplementation(async (key, value) => {
    data.set(key, value);
  });
});

describe('legacy parser and migration', () => {
  it('retains the v1 parser contract and first-time empty behavior without writes', async () => {
    expect(parseInventory(null)).toEqual([]);
    expect(parseInventory(rawV1)).toEqual(inventory);
    expect(await loadInventory()).toEqual([]);
    expect(await loadInventoryV2()).toEqual([]);
    expect(AsyncStorage.setItem).not.toHaveBeenCalled();
  });
  it.each([
    '{invalid',
    'null',
    '{}',
    '{"version":2,"inventory":[]}',
    JSON.stringify({ version: 1, inventory: [...inventory, ...inventory] }),
    JSON.stringify({ version: 1, inventory: [{ ...inventory[0], quantity: -1 }] }),
    JSON.stringify({ version: 1, inventory: [{ ...inventory[0], unit: '모' }] }),
  ])('rejects corrupt v1 without any overwrite: %s', async (raw) => {
    expect(() => parseInventory(raw)).toThrow();
    data.set(storageKey, raw);
    await expect(loadInventory()).rejects.toThrow();
    expect(data.get(storageKey)).toBe(raw);
    expect(data.has(storageKeyV2)).toBe(false);
    expect(AsyncStorage.setItem).not.toHaveBeenCalled();
  });
  it('migrates exact original names/dates/IDs and never writes the original v1 bytes', async () => {
    const original = JSON.stringify(
      {
        version: 1,
        inventory: [
          ...inventory,
          {
            id: 'other',
            name: '  自制 Sauce  ',
            quantity: 0.5,
            unit: '개',
            expiresOn: '2026-12-09',
          },
          { ...inventory[0], id: 'another-date', expiresOn: '2026-12-10' },
        ],
      },
      null,
      2,
    );
    data.set(storageKey, original);
    const rows = await loadInventoryV2();
    expect(rows.map((r) => r.id)).toEqual(['a', 'other', 'another-date']);
    expect(rows[1]).toMatchObject({
      name: '  自制 Sauce  ',
      quantity: { status: 'confirmed', value: 0.5, unitId: 'count', source: 'legacy' },
      expiresOn: '2026-12-09',
    });
    expect(rows[0]?.ingredientId).toBe('catalog:tofu');
    expect(data.get(storageKey)).toBe(original);
    expect(await loadInventoryV2()).toEqual(rows);
    expect(await loadInventoryV2()).toEqual(rows);
    expect(vi.mocked(AsyncStorage.setItem).mock.calls).toHaveLength(1);
    expect(vi.mocked(AsyncStorage.setItem).mock.calls[0]?.[0]).toBe(storageKeyV2);
  });
  it('rejects extra v1 data rather than silently dropping it', async () => {
    for (const raw of [
      JSON.stringify({ version: 1, inventory, unexpected: true }),
      JSON.stringify({ version: 1, inventory: [{ ...inventory[0], notes: 'preserve' }] }),
    ]) {
      expect(() => migrateInventoryV1(raw)).toThrow();
      data.set(storageKey, raw);
      await expect(loadInventoryV2()).rejects.toThrow();
      expect(data.has(storageKeyV2)).toBe(false);
    }
  });
  it('uses valid empty v2 instead of resurrecting old or corrupt v1', async () => {
    data.set(storageKey, '{broken');
    data.set(storageKeyV2, serializeInventoryV2([]));
    expect(await loadInventory()).toEqual([]);
    expect(AsyncStorage.setItem).not.toHaveBeenCalled();
  });
  it.each(['{broken', '{"version":99,"inventory":[]}', '{"version":2,"inventory":[{}]}'])(
    'does not fall back to stale v1 when v2 is invalid: %s',
    async (raw) => {
      data.set(storageKey, rawV1);
      data.set(storageKeyV2, raw);
      await expect(loadInventoryV2()).rejects.toThrow();
      await expect(saveInventory([])).rejects.toThrow();
      expect(data.get(storageKeyV2)).toBe(raw);
      expect(AsyncStorage.setItem).not.toHaveBeenCalled();
    },
  );
  it('does not import edits made by old v1 clients after migration', async () => {
    data.set(storageKey, rawV1);
    const initial = await loadInventoryV2();
    data.set(storageKey, JSON.stringify({ version: 1, inventory: [] }));
    expect(await loadInventoryV2()).toEqual(initial);
  });
});

describe('safe storage operations and legacy compatibility', () => {
  it('writes only v2 for fresh inventory and preserves the existing screen-facing shape', async () => {
    await saveInventory(inventory);
    expect(await loadInventory()).toEqual(inventory);
    expect(await loadInventoryV2()).toEqual(fromLegacyInventory(inventory, 'manual'));
    expect(data.has(storageKey)).toBe(false);
  });
  it('preserves exact custom spelling/identity on legacy edits and preserves v1 on deletion', async () => {
    const raw = JSON.stringify({
      version: 1,
      inventory: [{ ...inventory[0], name: '  My Sauce  ' }],
    });
    data.set(storageKey, raw);
    const current = await loadInventory();
    expect(current[0]?.name).toBe('my sauce');
    const before = await loadInventoryV2();
    await saveInventory([{ ...current[0]!, quantity: 100 }]);
    const after = await loadInventoryV2();
    expect(after[0]?.name).toBe('  My Sauce  ');
    expect(after[0]?.ingredientId).toBe(before[0]?.ingredientId);
    await saveInventory([]);
    expect(await loadInventory()).toEqual([]);
    expect(data.get(storageKey)).toBe(raw);
  });
  it('round-trips rich v2 state and blocks lossy legacy writes even of an empty list', async () => {
    const rich = fromLegacyInventory(inventory, 'manual');
    rich[0]!.quantity = {
      status: 'unknown',
      value: null,
      unitId: 'block',
      basisId: null,
      source: 'manual',
    };
    await saveInventoryV2(rich);
    const raw = data.get(storageKeyV2);
    expect(await loadInventoryV2()).toEqual(rich);
    await expect(loadInventory()).rejects.toThrow();
    await expect(saveInventory([])).rejects.toThrow();
    expect(data.get(storageKeyV2)).toBe(raw);
  });
  it('defensively validates writes and never mutates stored data on invalid input', async () => {
    await saveInventory(inventory);
    const raw = data.get(storageKeyV2);
    await expect(saveInventory([{ ...inventory[0]!, quantity: -1 }])).rejects.toThrow();
    await expect(
      saveInventoryV2([
        { ...fromLegacyInventory(inventory, 'manual')[0], ingredientId: 'invalid' },
      ] as unknown as InventoryItemV2[]),
    ).rejects.toThrow();
    expect(data.get(storageKeyV2)).toBe(raw);
  });
  it('propagates read failures without overwriting data', async () => {
    data.set(storageKey, rawV1);
    vi.mocked(AsyncStorage.getItem).mockRejectedValueOnce(new Error('read failed'));
    await expect(loadInventory()).rejects.toThrow('read failed');
    expect(AsyncStorage.setItem).not.toHaveBeenCalled();
    expect(data.get(storageKey)).toBe(rawV1);
  });
  it('failed migration write can be retried without duplicate batches or changing v1', async () => {
    data.set(storageKey, rawV1);
    vi.mocked(AsyncStorage.setItem).mockRejectedValueOnce(new Error('full'));
    await expect(loadInventory()).rejects.toThrow('full');
    expect(data.get(storageKey)).toBe(rawV1);
    expect(await loadInventory()).toEqual(inventory);
    expect(await loadInventory()).toEqual(inventory);
    expect((await loadInventoryV2()).length).toBe(1);
  });
  it('failed read-back verification reports failure and retry does not append rows', async () => {
    data.set(storageKey, rawV1);
    const get = vi.mocked(AsyncStorage.getItem);
    get.mockImplementation(async (key) => {
      if (key === storageKeyV2 && data.has(storageKeyV2)) {
        get.mockImplementation(async (k) => data.get(k) ?? null);
        throw new Error('verification read failed');
      }
      return data.get(key) ?? null;
    });
    await expect(loadInventory()).rejects.toThrow('verification read failed');
    expect(data.get(storageKey)).toBe(rawV1);
    expect(await loadInventory()).toEqual(inventory);
  });
  it('rejects an unexpected read-back value instead of claiming the save succeeded', async () => {
    vi.mocked(AsyncStorage.setItem).mockImplementationOnce(async (key) => {
      data.set(key, serializeInventoryV2([]));
    });
    await expect(saveInventory(inventory)).rejects.toThrow('확인');
  });
  it('serializes simultaneous migration calls and does not poison the queue after errors', async () => {
    data.set(storageKey, rawV1);
    const results = await Promise.all([loadInventoryV2(), loadInventoryV2(), loadInventory()]);
    expect(results[0]).toEqual(results[1]);
    expect(results[2]).toEqual(inventory);
    expect(AsyncStorage.setItem).toHaveBeenCalledTimes(1);
  });
  it('detects a changed v1 source before committing migration', async () => {
    let reads = 0;
    data.set(storageKey, rawV1);
    vi.mocked(AsyncStorage.getItem).mockImplementation(async (key) => {
      if (key === storageKey && ++reads === 2) return JSON.stringify({ version: 1, inventory: [] });
      return data.get(key) ?? null;
    });
    await expect(loadInventoryV2()).rejects.toThrow('변경');
    expect(AsyncStorage.setItem).not.toHaveBeenCalled();
  });
  it('respects a v2 snapshot created by another writer during migration', async () => {
    let reads = 0;
    data.set(storageKey, rawV1);
    vi.mocked(AsyncStorage.getItem).mockImplementation(async (key) => {
      if (key === storageKeyV2 && ++reads === 2) return serializeInventoryV2([]);
      return data.get(key) ?? null;
    });
    expect(await loadInventoryV2()).toEqual([]);
    expect(AsyncStorage.setItem).not.toHaveBeenCalled();
  });
  it('only explicit reset can start empty after corruption, preserving original v1 bytes', async () => {
    data.set(storageKey, '{broken');
    data.set(storageKeyV2, '{also broken');
    await expect(saveInventory([])).rejects.toThrow();
    await resetInventory();
    expect(await loadInventory()).toEqual([]);
    expect(data.get(storageKey)).toBe('{broken');
  });
});

it('does not silently strip extra fields passed through a legacy full-list write', async () => {
  await saveInventory(inventory);
  const before = data.get(storageKeyV2);
  await expect(
    saveInventory([{ ...inventory[0], quantityStatus: 'estimated' }] as unknown as Ingredient[]),
  ).rejects.toThrow();
  expect(data.get(storageKeyV2)).toBe(before);
});

it('queues saves after in-flight migration and exposes the new snapshot on the next read', async () => {
  data.set(storageKey, rawV1);
  const [initial, , final] = await Promise.all([
    loadInventoryV2(),
    saveInventory([{ ...inventory[0]!, quantity: 250 }]),
    loadInventoryV2(),
  ]);
  expect(initial[0]?.quantity.value).toBe(300);
  expect(final[0]?.quantity.value).toBe(250);
  expect(final).toHaveLength(1);
  expect(data.get(storageKey)).toBe(rawV1);
});

it('canonical snapshot guard refuses stale full-list writes and keeps the latest data', async () => {
  const first = fromLegacyInventory(inventory, 'manual');
  await saveInventoryV2(first);
  const newer = fromLegacyInventory([{ ...inventory[0]!, quantity: 200 }], 'manual');
  await saveInventoryV2(newer, first);
  await expect(saveInventoryV2([], first)).rejects.toThrow('변경');
  expect(await loadInventoryV2()).toEqual(newer);
});

it('captures expected state before queuing so caller mutation cannot defeat stale-write protection', async () => {
  const old = fromLegacyInventory(inventory, 'manual');
  const newer = fromLegacyInventory([{ ...inventory[0]!, quantity: 200 }], 'manual');
  await saveInventoryV2(newer);
  const pending = saveInventoryV2([], old);
  old[0]!.quantity = { ...newer[0]!.quantity };
  await expect(pending).rejects.toThrow('변경');
  expect(await loadInventoryV2()).toEqual(newer);
});
