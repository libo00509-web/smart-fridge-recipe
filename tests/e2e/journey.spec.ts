import { expect, test } from '@playwright/test';

async function waitForIcons(page: import('@playwright/test').Page) {
  await expect
    .poll(() =>
      page.locator('[data-expoimage]').evaluateAll(
        (wrappers) =>
          wrappers.length > 0 &&
          wrappers.every((wrapper) => {
            const image = wrapper.querySelector('img');
            const bounds = image?.getBoundingClientRect();
            return (
              image?.complete &&
              image.naturalWidth > 0 &&
              bounds &&
              bounds.width > 0 &&
              bounds.height > 0
            );
          }),
      ),
    )
    .toBe(true);
}

test('sample inventory, recipe selection, confirmed cooking and refresh persistence', async ({
  page,
}, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await expect(page.getByRole('heading', { name: '식재료 사진 추가' })).toBeVisible();
  await waitForIcons(page);
  await page.screenshot({ path: testInfo.outputPath('01-upload.png') });
  await page.getByRole('button', { name: '샘플 식재료로 체험하기' }).click();
  await expect(page.getByRole('button', { name: '재고에 추가', exact: true })).toBeDisabled();
  for (let i = 0; i < 3; i++)
    await page.getByRole('button', { name: '확인 완료', exact: true }).first().click();
  await page.getByRole('button', { name: '재고에 추가', exact: true }).click();
  await expect(page.getByRole('heading', { name: '냉장고 식재료' })).toBeVisible();
  await expect(page.getByText('3종', { exact: true })).toBeVisible();
  await waitForIcons(page);
  await page.screenshot({ path: testInfo.outputPath('02-inventory.png') });
  await page.getByRole('button', { name: '레시피 추천받기', exact: true }).click();
  await page.getByRole('button', { name: '레시피 추천받기', exact: true }).click();
  await expect(page.getByRole('button', { name: '대파 두부볶음 상세 보기' })).toBeVisible();
  await waitForIcons(page);
  await page.screenshot({ path: testInfo.outputPath('03-recommendations.png') });
  await page.getByRole('button', { name: '대파 두부볶음 상세 보기' }).click();
  await expect(page.getByRole('heading', { name: '레시피 상세' })).toBeVisible();
  await page.getByText('조리 방법', { exact: true }).scrollIntoViewIfNeeded();
  await page.screenshot({ path: testInfo.outputPath('04-recipe.png') });
  await page.getByRole('button', { name: '조리 완료', exact: true }).click();
  await page.getByRole('textbox', { name: '두부 실제 사용량 (g)', exact: true }).fill('350');
  await expect(page.getByRole('button', { name: '재고 업데이트', exact: true })).toBeDisabled();
  await page.getByRole('textbox', { name: '두부 실제 사용량 (g)', exact: true }).fill('100');
  await page.screenshot({ path: testInfo.outputPath('05-confirm-usage.png') });
  await page.getByRole('button', { name: '재고 업데이트', exact: true }).click();
  await expect(page.getByText('재고가 업데이트되었어요.')).toBeVisible();
  await expect(page.getByText('200 g', { exact: true })).toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: '내 냉장고 보기', exact: true }).click();
  await expect(page.getByText('200 g', { exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});

test('manual input validates dates, cancels edits, and confirms partial disposal', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: '식재료 직접 입력', exact: true }).click();
  await expect(page.getByRole('button', { name: '재고에 추가', exact: true })).toBeDisabled();
  await page.getByRole('textbox', { name: '식재료 이름', exact: true }).fill('계란');
  await page.getByRole('textbox', { name: '수량', exact: true }).fill('4');
  await page.getByRole('textbox', { name: '유통기한', exact: true }).fill('2026-02-30');
  await expect(page.getByRole('button', { name: '재고에 추가', exact: true })).toBeDisabled();
  await page.getByRole('button', { name: '날짜 지우기', exact: true }).click();
  await page.getByRole('button', { name: '재고에 추가', exact: true }).click();
  await page.getByRole('button', { name: '달걀 수정', exact: true }).click();
  await page.getByRole('textbox', { name: '수량', exact: true }).fill('9');
  await page.getByRole('button', { name: '취소', exact: true }).click();
  await expect(page.getByText('4 개', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: '달걀 수정', exact: true }).click();
  await page.getByRole('button', { name: '폐기 처리', exact: true }).click();
  await page.getByRole('textbox', { name: '폐기한 수량', exact: true }).fill('5');
  await expect(page.getByRole('button', { name: '저장', exact: true })).toBeDisabled();
  await page.getByRole('textbox', { name: '폐기한 수량', exact: true }).fill('1');
  await page.getByRole('button', { name: '저장', exact: true }).click();
  await expect(page.getByText('3 개', { exact: true })).toBeVisible();
});

test('allergies and available-only conditions produce a clear empty result', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: '식재료 직접 입력', exact: true }).click();
  await page.getByRole('textbox', { name: '식재료 이름', exact: true }).fill('계란');
  await page.getByRole('textbox', { name: '수량', exact: true }).fill('4');
  await page.getByRole('button', { name: '재고에 추가', exact: true }).click();
  await page.getByRole('button', { name: '레시피 추천받기', exact: true }).click();
  await page.getByRole('button', { name: '알레르기 및 식단 설정', exact: true }).click();
  await page.getByRole('checkbox', { name: '달걀', exact: true }).click();
  await page.getByRole('button', { name: '저장', exact: true }).click();
  await page.getByRole('switch', { name: '보유 식재료만 사용' }).click();
  await page.getByRole('button', { name: '레시피 추천받기', exact: true }).click();
  await expect(page.getByText('조건에 맞는 레시피가 없어요.', { exact: true })).toBeVisible();
});

test('photo selection stays local and unconfigured recognition leaves manual entry usable', async ({
  page,
}) => {
  const externalRequests: string[] = [];
  page.on('request', (request) => {
    if (/^https?:/.test(request.url()) && !request.url().startsWith('http://127.0.0.1:8081'))
      externalRequests.push(request.url());
  });
  await page.goto('/');
  await expect(
    page.getByText('선택한 사진은 외부로 전송하지 않아요.', { exact: false }),
  ).toBeVisible();
  const chooser = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: '앨범에서 선택', exact: true }).click();
  await (
    await chooser
  ).setFiles({
    name: 'ingredient.png',
    mimeType: 'image/png',
    buffer: Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a0YQAAAAASUVORK5CYII=',
      'base64',
    ),
  });
  await expect(page.getByRole('heading', { name: '사진 확인' })).toBeVisible();
  await expect(page.getByRole('button', { name: '사진 1 삭제' })).toBeVisible();
  await page.getByRole('button', { name: 'AI 식재료 인식 시작', exact: true }).click();
  await expect(page.getByText('AI 서비스 연결이 필요해요.', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: '사진 1 삭제' })).toHaveCount(0);
  await page.getByRole('button', { name: '식재료 직접 입력', exact: true }).click();
  await expect(page.getByRole('textbox', { name: '식재료 이름', exact: true })).toBeVisible();
  expect(externalRequests).toEqual([]);
  expect(await page.evaluate(() => localStorage.getItem('smart-fridge.inventory.v1'))).toBeNull();
});

test('corrupted storage is preserved until the user explicitly resets it', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.setItem('smart-fridge.inventory.v1', '{broken'));
  await page.reload();
  await expect(page.getByText('저장된 재고를 열지 못했어요.', { exact: true })).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('smart-fridge.inventory.v1'))).toBe(
    '{broken',
  );
  await page.getByRole('button', { name: '기존 재고를 지우고 새로 시작', exact: true }).click();
  await expect(page.getByRole('heading', { name: '식재료 사진 추가' })).toBeVisible();
});
