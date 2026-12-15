import { expect, test, type Page } from '@playwright/test';
import { recipes } from '../../src/domain/recipes';
const stock = (page: Page) =>
  page.evaluate(() => localStorage.getItem('smart-fridge.inventory.v2'));
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
test.beforeEach(async ({ page }) => {
  await page.route('**/api/recognize', (r) => r.abort());
  await page.goto('/');
});
test('all 17 bundled images and details work without stock; bilingual categories survive back', async ({
  page,
}) => {
  const before = await stock(page);
  await button(page, '전체 레시피 보기').click();
  const cards = page.getByRole('button', { name: / 상세 보기$/ });
  await expect(cards).toHaveCount(17);
  for (const recipe of recipes) {
    const photo = button(page, recipe.name + ' 상세 보기').locator('img[src*=".webp"]');
    await photo.scrollIntoViewIfNeeded();
    await expect(photo).toHaveAttribute('src', new RegExp('/recipes/' + recipe.id + '[.]'));
    await expect.poll(() => photo.evaluate((e) => (e as HTMLImageElement).naturalWidth)).toBe(800);
  }
  await button(page, '简体中文').click();
  await page.getByRole('radio', { name: '菜品分类 中餐' }).click();
  await expect(page.getByRole('button', { name: /详情$/ })).toHaveCount(8);
  await page.screenshot({ path: 'test-results/stage5-library.png' });
  await button(page, '查看番茄炒鸡蛋详情').click();
  await expect(page.locator('img[src*="/recipes/tomato-egg."]')).toBeVisible();
  await expect(button(page, '烹饪完成')).toBeDisabled();
  await expect(page.getByText('推荐原因', { exact: true })).toHaveCount(0);
  await expect(page.getByText(/库存不足，仍可查看菜谱/)).toBeVisible();
  await page.screenshot({ path: 'test-results/stage5-detail.png' });
  await button(page, '한국어').click();
  await button(page, '뒤로 가기').click();
  await expect(cards).toHaveCount(8);
  await expect(button(page, '토마토 달걀볶음 상세 보기')).toBeVisible();
  await page.getByRole('radio', { name: '요리 분류 한식' }).click();
  await expect(button(page, '감자 대파국 상세 보기')).toBeVisible();
  await expect(button(page, '토마토 달걀볶음 상세 보기')).toHaveCount(0);
  await button(page, '뒤로 가기').click();
  expect(await stock(page)).toBe(before);
});
test('failed dish image falls back and details remain reachable', async ({ page }) => {
  await page.route('**/recipes/tofu-leek.*.webp', (r) => r.abort());
  await button(page, '전체 레시피 보기').click();
  await expect(page.getByTestId('recipe-fallback-tofu-leek')).toBeVisible();
  await button(page, '대파 두부볶음 상세 보기').click();
  await expect(page.getByTestId('recipe-fallback-tofu-leek')).toBeVisible();
  await expect(page.getByRole('heading', { name: '레시피 상세' })).toBeVisible();
});
test('recommended image, allergy exclusions and stock bytes survive library navigation', async ({
  page,
}) => {
  await button(page, '샘플 식재료로 체험하기').click();
  for (let i = 0; i < 3; i++) await button(page, '확인 완료').first().click();
  await button(page, '재고에 추가').click();
  await button(page, '레시피 추천받기').click();
  const before = await stock(page);
  await button(page, '알레르기 및 식단 설정').click();
  await page.getByRole('checkbox', { name: '달걀' }).click();
  await button(page, '저장').click();
  await button(page, '레시피 추천받기').click();
  await expect(
    button(page, '대파 두부볶음 상세 보기').locator('img[src*="/recipes/tofu-leek."]'),
  ).toBeVisible();
  await button(page, '뒤로 가기').click();
  await button(page, '식재료 추가').click();
  await button(page, '전체 레시피 보기').click();
  await expect(button(page, '토마토 달걀볶음 상세 보기')).toHaveCount(0);
  await expect(page.getByText(/일부 레시피를 숨겼어요/)).toBeVisible();
  await button(page, '대파 두부볶음 상세 보기').click();
  await expect(button(page, '조리 완료')).toBeEnabled();
  await button(page, '조리 완료').click();
  await button(page, '뒤로 가기').click();
  await button(page, '뒤로 가기').click();
  await expect(page.getByRole('heading', { name: '전체 레시피' })).toBeVisible();
  expect(await stock(page)).toBe(before);
});
