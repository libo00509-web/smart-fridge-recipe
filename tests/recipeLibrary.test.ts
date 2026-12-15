import { readFileSync, readdirSync } from 'node:fs';
import sharp from 'sharp';
import { expect, test } from 'vitest';
import { defaultPreferences, recipes } from '../src/domain/recipes';
import { browse, cuisine } from '../src/domain/recipeLibrary';
import { recommendV2 } from '../src/domain/recipesV2';

test('every stable recipe has a distinct local decodable attributed illustration and category', async () => {
  const folder = 'assets/recipes/';
  const manifest = JSON.parse(readFileSync(folder + 'manifest.json', 'utf8'));
  const ids = recipes.map((r) => r.id).sort();
  expect(ids).toHaveLength(17);
  expect(Object.keys(cuisine).sort()).toEqual(ids);
  expect(Object.keys(manifest.files).sort()).toEqual(ids);
  expect(manifest.source).toContain('OpenAI');
  expect(manifest.terms).toMatch(/^https:/);
  expect(manifest.usage).toContain('public project');
  expect(
    readdirSync(folder)
      .filter((n) => n.endsWith('.webp'))
      .sort(),
  ).toEqual(ids.map((id) => id + '.webp').sort());
  const images = new Set<string>();
  for (const id of ids) {
    expect(manifest.files[id]).toBe(id + '.webp');
    const data = readFileSync(folder + id + '.webp');
    expect(data.length).toBeLessThan(205000);
    images.add(data.toString('base64'));
    const img = sharp(data);
    expect(await img.metadata()).toMatchObject({ width: 800, height: 600, format: 'webp' });
    await img.stats();
  }
  expect(images.size).toBe(17);
});
test('browsing ignores time, stock and rank while recommendations remain limited', () => {
  const prefs = { ...defaultPreferences, minutes: 10, availableOnly: true };
  expect(browse('전체', prefs).visible).toEqual(recipes);
  expect(browse('중식', prefs).visible).toHaveLength(8);
  expect(browse('한식', prefs).visible).toHaveLength(8);
  expect(recommendV2([], prefs)).toEqual([]);
  expect(recommendV2([], defaultPreferences)).toEqual([]);
});
test('library honors allergy, vegan, staples and avoided ingredients even within categories', () => {
  const p = { ...defaultPreferences, allergies: ['달걀', '대두'], avoid: ['양파'] };
  expect(browse('중식', p).filtered).toBe(true);
  expect(browse('전체', p).visible.map((r) => r.id)).toEqual([
    'potato-soup',
    'broccoli',
    'chicken-cabbage',
    'tomato-potato',
    'potato-pan',
  ]);
  expect(browse('전체', { ...p, diet: '비건' }).visible.map((r) => r.id)).toEqual([
    'potato-soup',
    'broccoli',
    'tomato-potato',
    'potato-pan',
  ]);
  expect(browse('한식', { ...p, avoid: ['소금'] }).visible).toHaveLength(0);
});
