import { expect, test } from '@playwright/test';

test('local SVG failure leaves translated controls usable', async ({ page }) => {
  await page.route('**/figma/*.svg', (route) => route.abort());
  await page.goto('/');
  const camera = page.getByTestId('icon-fallback-camera');
  await expect(camera).toHaveText('사진 찍기');
  await page.getByRole('button', { name: '简体中文' }).click();
  await expect(camera).toHaveText('拍照');
  await page.getByRole('button', { name: '浏览全部菜谱' }).click();
  await expect(page.getByTestId('icon-fallback-back')).toHaveText('返回');
  await page.getByRole('button', { name: '返回', exact: true }).click();
  await expect(camera).toBeVisible();
});

test('show the first recommendation without manually scrolling on a small screen', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/');
  for (const name of [
    '샘플 식재료로 체험하기',
    '전체 확인 완료',
    '재고에 추가',
    '레시피 추천받기',
    '레시피 추천받기',
  ]) {
    await page.getByRole('button', { name, exact: true }).click();
  }
  await expect(page.getByText('추천 레시피', { exact: true })).toBeInViewport();
  await expect(page.getByRole('button', { name: '대파 달걀볶음 상세 보기' })).toBeInViewport({
    ratio: 0.9,
  });
});
