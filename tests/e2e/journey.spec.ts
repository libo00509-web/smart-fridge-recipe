import sharp from 'sharp';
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

async function selectPhoto(page: import('@playwright/test').Page, label = '앨범에서 선택') {
  const chooser = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: label, exact: true }).click();
  await (
    await chooser
  ).setFiles({
    name: 'synthetic.png',
    mimeType: 'image/png',
    buffer: await sharp({ create: { width: 12, height: 12, channels: 3, background: 'red' } })
      .png()
      .toBuffer(),
  });
  await expect(page.getByRole('heading', { name: '사진 확인' })).toBeVisible();
}

test('photo upload needs explicit consent and quota failure preserves manual entry', async ({
  page,
}) => {
  let submissions = 0;
  await page.route('**/api/recognize', async (route) => {
    submissions++;
    await route.fulfill({
      status: 429,
      contentType: 'application/json',
      headers: { 'Access-Control-Allow-Origin': '*' },
      body: JSON.stringify({ code: 'QUOTA' }),
    });
  });
  await page.goto('/');
  await selectPhoto(page);
  await page.getByRole('button', { name: 'AI 식재료 인식 시작', exact: true }).click();
  await expect(page.getByText('Google 무료 서비스는', { exact: false })).toBeVisible();
  expect(submissions).toBe(0);
  await page.getByRole('button', { name: '전송 취소', exact: true }).click();
  expect(submissions).toBe(0);
  await expect(page.getByRole('button', { name: '사진 1 삭제' })).toBeVisible();
  await page.getByRole('button', { name: 'AI 식재료 인식 시작', exact: true }).click();
  await page.getByRole('button', { name: '동의하고 Google로 전송', exact: true }).click();
  await expect(
    page.getByText('Google 무료 사용 한도에 도달했어요.', { exact: false }),
  ).toBeVisible();
  expect(submissions).toBe(1);
  await expect(page.getByRole('button', { name: '사진 1 삭제' })).toHaveCount(0);
  await page.getByRole('button', { name: '식재료 직접 입력', exact: true }).click();
  await expect(page.getByRole('textbox', { name: '식재료 이름', exact: true })).toHaveValue('');
  expect(await page.evaluate(() => localStorage.getItem('smart-fridge.inventory.v1'))).toBeNull();
});

test('real AI proposals require quantities and review, support corrections and persist only on save', async ({
  page,
}) => {
  await page.route('**/api/recognize', async (route) => {
    const body = route.request().postDataJSON();
    expect(body.consent).toBe(true);
    expect(body.images[0].mimeType).toBe('image/jpeg');
    expect(Object.keys(body)).toEqual(['consent', 'images']);
    await route.fulfill({
      contentType: 'application/json',
      headers: { 'Access-Control-Allow-Origin': '*' },
      body: JSON.stringify({
        proposals: [
          { name: '토마토', uncertain: false },
          { name: '두부', uncertain: true },
        ],
      }),
    });
  });
  await page.goto('/');
  await selectPhoto(page);
  await page.getByRole('button', { name: 'AI 식재료 인식 시작', exact: true }).click();
  await page.getByRole('button', { name: '동의하고 Google로 전송', exact: true }).click();
  await expect(page.getByText('실제 AI 인식 결과예요.', { exact: false })).toBeVisible();
  await expect(page.getByText('인식 불확실', { exact: false })).toBeVisible();
  await expect(page.getByText('실제 사진 인식 결과가 아닌 체험용 식재료예요.')).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem('smart-fridge.inventory.v1'))).toBeNull();
  for (const field of await page.getByRole('textbox', { name: '수량', exact: true }).all())
    await expect(field).toHaveValue('');
  for (const field of await page.getByRole('textbox', { name: '유통기한', exact: true }).all())
    await expect(field).toHaveValue('');
  await expect(page.getByRole('button', { name: '재고에 추가', exact: true })).toBeDisabled();
  await page.getByRole('button', { name: '두부 삭제', exact: true }).click();
  await page.getByRole('textbox', { name: '식재료 이름', exact: true }).fill('계란');
  await page.getByRole('textbox', { name: '수량', exact: true }).fill('4');
  await page.getByRole('button', { name: '확인 완료', exact: true }).click();
  await page.getByRole('button', { name: '식재료 직접 추가', exact: true }).click();
  await page.getByRole('textbox', { name: '식재료 이름', exact: true }).nth(1).fill('당근');
  await page.getByRole('textbox', { name: '수량', exact: true }).nth(1).fill('1');
  await page.getByRole('button', { name: '재고에 추가', exact: true }).click();
  await expect(page.getByRole('heading', { name: '냉장고 식재료' })).toBeVisible();
  await expect(page.getByText('달걀', { exact: true })).toBeVisible();
  await expect(page.getByText('당근', { exact: true })).toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: '내 냉장고 보기', exact: true }).click();
  await expect(page.getByText('4 개', { exact: true })).toBeVisible();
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

for (const scenario of [
  { name: 'network outage', abort: true, body: {} },
  { name: 'empty detection', abort: false, body: { proposals: [] } },
  {
    name: 'malformed AI output',
    abort: false,
    body: { proposals: [{ name: 'egg', uncertain: false }] },
  },
]) {
  test(`AI ${scenario.name} preserves manual fallback`, async ({ page }) => {
    await page.route('**/api/recognize', async (route) => {
      if (scenario.abort) await route.abort('failed');
      else
        await route.fulfill({
          contentType: 'application/json',
          headers: { 'Access-Control-Allow-Origin': '*' },
          body: JSON.stringify(scenario.body),
        });
    });
    await page.goto('/');
    await selectPhoto(page);
    await page.getByRole('button', { name: 'AI 식재료 인식 시작', exact: true }).click();
    await page.getByRole('button', { name: '동의하고 Google로 전송', exact: true }).click();
    await expect(page.getByText('사진 인식을 완료하지 못했어요.', { exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: '사진 1 삭제' })).toHaveCount(0);
    await page.getByRole('button', { name: '식재료 직접 입력', exact: true }).click();
    await expect(page.getByRole('textbox', { name: '식재료 이름', exact: true })).toHaveValue('');
    expect(await page.evaluate(() => localStorage.getItem('smart-fridge.inventory.v1'))).toBeNull();
  });
}

test('canceling in-flight recognition cannot navigate or overwrite manual drafts', async ({
  page,
}) => {
  let release!: () => void;
  const waiting = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route('**/api/recognize', async (route) => {
    await waiting;
    await route
      .fulfill({
        contentType: 'application/json',
        headers: { 'Access-Control-Allow-Origin': '*' },
        body: JSON.stringify({ proposals: [{ name: '두부', uncertain: false }] }),
      })
      .catch(() => {});
  });
  await page.goto('/');
  await selectPhoto(page);
  await page.getByRole('button', { name: 'AI 식재료 인식 시작', exact: true }).click();
  const submitted = page.waitForRequest('**/api/recognize');
  await page.getByRole('button', { name: '동의하고 Google로 전송', exact: true }).click();
  await submitted;
  await page.getByRole('button', { name: '식재료 직접 입력', exact: true }).click();
  await page.getByRole('textbox', { name: '식재료 이름', exact: true }).fill('당근');
  release();
  await expect(page.getByRole('heading', { name: '식재료 직접 입력' })).toBeVisible();
  await expect(page.getByRole('textbox', { name: '식재료 이름', exact: true })).toHaveValue('당근');
  expect(await page.evaluate(() => localStorage.getItem('smart-fridge.inventory.v1'))).toBeNull();
});

test('v1 inventory migrates once, survives edits/refresh and preserves the original bytes', async ({
  page,
}) => {
  const original = JSON.stringify(
    {
      version: 1,
      inventory: [
        { id: 'legacy-eggs', name: '달걀', quantity: 4, unit: '개', expiresOn: null },
        {
          id: 'legacy-custom',
          name: '  My Sauce  ',
          quantity: 50,
          unit: 'g',
          expiresOn: '2026-12-20',
        },
      ],
    },
    null,
    2,
  );
  await page.goto('/');
  await page.evaluate((raw) => localStorage.setItem('smart-fridge.inventory.v1', raw), original);
  await page.reload();
  await page.getByRole('button', { name: '내 냉장고 보기', exact: true }).click();
  await expect(page.getByText('4 개', { exact: true })).toBeVisible();
  await expect(page.getByText('My Sauce', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: '달걀 수정', exact: true }).click();
  await page.getByRole('textbox', { name: '수량', exact: true }).fill('3');
  await page.getByRole('button', { name: '저장', exact: true }).click();
  await expect(page.getByText('3 개', { exact: true })).toBeVisible();
  for (let i = 0; i < 2; i++) {
    await page.reload();
    await page.getByRole('button', { name: '내 냉장고 보기', exact: true }).click();
    await expect(page.getByText('3 개', { exact: true })).toBeVisible();
  }
  const stored = await page.evaluate(() => ({
    v1: localStorage.getItem('smart-fridge.inventory.v1'),
    v2: JSON.parse(localStorage.getItem('smart-fridge.inventory.v2')!),
  }));
  expect(stored.v1).toBe(original);
  expect(stored.v2.version).toBe(2);
  expect(stored.v2.inventory).toHaveLength(2);
  expect(stored.v2.inventory[0]).toMatchObject({
    id: 'legacy-eggs',
    ingredientId: 'catalog:egg',
    quantity: { status: 'confirmed', value: 3, unitId: 'count' },
  });
  expect(stored.v2.inventory[1]).toMatchObject({ id: 'legacy-custom', name: '  My Sauce  ' });
});

test('corrupt v2 never falls back to old v1 and explicit reset keeps the v1 backup', async ({
  page,
}) => {
  const original = JSON.stringify({
    version: 1,
    inventory: [{ id: 'old', name: '달걀', quantity: 4, unit: '개', expiresOn: null }],
  });
  await page.goto('/');
  await page.evaluate((raw) => {
    localStorage.setItem('smart-fridge.inventory.v1', raw);
    localStorage.setItem('smart-fridge.inventory.v2', '{broken-v2');
  }, original);
  await page.reload();
  await expect(page.getByText('저장된 재고를 열지 못했어요.', { exact: true })).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('smart-fridge.inventory.v2'))).toBe(
    '{broken-v2',
  );
  await page.getByRole('button', { name: '기존 재고를 지우고 새로 시작', exact: true }).click();
  await expect(page.getByRole('heading', { name: '식재료 사진 추가' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: '식재료 사진 추가' })).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('smart-fridge.inventory.v1'))).toBe(
    original,
  );
  expect(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem('smart-fridge.inventory.v2')!).inventory,
    ),
  ).toEqual([]);
  await expect(page.getByRole('button', { name: '내 냉장고 보기', exact: true })).toHaveCount(0);
});

test('canonical screens load rich v2 rows without pretending an unknown amount is zero', async ({
  page,
}) => {
  const rich = JSON.stringify({
    version: 2,
    inventory: [
      {
        id: 'unknown-tofu',
        ingredientId: 'catalog:tofu',
        name: '두부',
        quantity: {
          status: 'unknown',
          value: null,
          unitId: 'block',
          basisId: null,
          source: 'manual',
        },
        expiresOn: null,
      },
    ],
  });
  await page.goto('/');
  await page.evaluate((raw) => localStorage.setItem('smart-fridge.inventory.v2', raw), rich);
  await page.reload();
  await page.getByRole('button', { name: '내 냉장고 보기', exact: true }).click();
  await expect(page.getByText('수량 모름 (모)', { exact: true })).toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: '내 냉장고 보기', exact: true }).click();
  await expect(page.getByText('수량 모름 (모)', { exact: true })).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('smart-fridge.inventory.v2'))).toBe(rich);
});

async function choose(page: import('@playwright/test').Page, label: string, option: string) {
  await page.getByRole('button', { name: new RegExp(`^${label}:`) }).click();
  await page.getByRole('radio', { name: option, exact: true }).click();
}
async function addManual(
  page: import('@playwright/test').Page,
  name: string,
  quantity: string,
  unit: string,
  status = '직접 입력',
) {
  await page.getByRole('button', { name: '식재료 직접 입력', exact: true }).click();
  await page.getByRole('textbox', { name: '식재료 이름', exact: true }).fill(name);
  await choose(page, '수량 정보', status);
  await choose(page, '단위', unit);
  if (status !== '수량 모름')
    await page.getByRole('textbox', { name: '수량', exact: true }).fill(quantity);
  await page.getByRole('button', { name: '재고에 추가', exact: true }).click();
  await expect(page.getByRole('heading', { name: '냉장고 식재료' })).toBeVisible();
}

test('all twelve units are offered and approximate household stock survives edits and disposal', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: '식재료 직접 입력', exact: true }).click();
  await page.getByRole('button', { name: /^단위:/ }).click();
  for (const unit of [
    '개',
    '모',
    '대',
    '봉',
    '팩',
    '줌',
    '조각',
    '컵',
    '큰술',
    '작은술',
    'g',
    'ml',
  ])
    await expect(page.getByRole('radio', { name: unit, exact: true })).toBeVisible();
  await page.getByRole('radio', { name: '모', exact: true }).click();
  await page.getByRole('textbox', { name: '식재료 이름', exact: true }).fill('두부');
  await choose(page, '수량 정보', '대략적인 양');
  await page.getByRole('textbox', { name: '수량', exact: true }).fill('1');
  await page.getByRole('button', { name: '재고에 추가', exact: true }).click();
  await expect(page.getByText('약 1 모', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: '두부 수정', exact: true }).click();
  await page.getByRole('button', { name: '폐기 처리', exact: true }).click();
  await page.getByRole('textbox', { name: '폐기한 수량', exact: true }).fill('0.25');
  await page.getByRole('button', { name: '저장', exact: true }).click();
  await expect(page.getByText('약 0.75 모', { exact: true })).toBeVisible();
  await page.screenshot({ path: 'test-results/stage2-estimated-inventory.png' });
  await page.reload();
  await page.getByRole('button', { name: '내 냉장고 보기', exact: true }).click();
  await expect(page.getByText('약 0.75 모', { exact: true })).toBeVisible();
  const saved = await page.evaluate(
    () => JSON.parse(localStorage.getItem('smart-fridge.inventory.v2')!).inventory[0],
  );
  expect(saved.quantity).toMatchObject({ status: 'estimated', unitId: 'block', value: 0.75 });
});

test('unknown quantity can be registered without a date and requires explicit all-used removal', async ({
  page,
}) => {
  await page.goto('/');
  await addManual(page, '두부', '', '팩', '수량 모름');
  await expect(page.getByText('수량 모름 (팩)', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: '두부 수정', exact: true }).click();
  await page.getByRole('button', { name: '사용 처리', exact: true }).click();
  await expect(page.getByRole('textbox', { name: '사용한 수량', exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: '저장', exact: true }).click();
  await expect(page.getByText('수량 모름 (팩)', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: '두부 수정', exact: true }).click();
  await page.getByRole('button', { name: '사용 처리', exact: true }).click();
  await choose(page, '사용 처리 방법', '모두 사용');
  await page.getByRole('button', { name: '저장', exact: true }).click();
  await expect(page.getByText('냉장고가 비어 있어요.', { exact: true })).toBeVisible();
  expect(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem('smart-fridge.inventory.v2')!).inventory,
    ),
  ).toEqual([]);
});

test('household count recipes scale servings and deduct without gram conversion', async ({
  page,
}) => {
  await page.goto('/');
  await addManual(page, '토마토', '2', '개');
  await page.getByRole('button', { name: '식재료 추가', exact: true }).click();
  await addManual(page, '달걀', '4', '개');
  await page.getByRole('button', { name: '레시피 추천받기', exact: true }).click();
  await choose(page, '레시피 분량 기준', '가정용 단위');
  await choose(page, '인원수', '2인분');
  await page.getByRole('switch', { name: '보유 식재료만 사용', exact: true }).click();
  await page.getByRole('button', { name: '레시피 추천받기', exact: true }).click();
  await page.getByRole('button', { name: '토마토 달걀볶음 상세 보기', exact: true }).click();
  await expect(page.getByText('토마토 2 개', { exact: true })).toBeVisible();
  await expect(page.getByText('달걀 4 개', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: '조리 완료', exact: true }).click();
  await expect(
    page.getByRole('textbox', { name: '토마토 실제 사용량 (개)', exact: true }),
  ).toHaveValue('2');
  await page.getByRole('textbox', { name: '토마토 실제 사용량 (개)', exact: true }).fill('1');
  await page.getByRole('button', { name: '재고 업데이트', exact: true }).click();
  await expect(page.getByText('1 개', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: '달걀 수정', exact: true })).toHaveCount(0);
  await page.reload();
  await page.getByRole('button', { name: '내 냉장고 보기', exact: true }).click();
  await expect(page.getByText('1 개', { exact: true })).toBeVisible();
});

test('verification is scoped to recipe, servings and inventory and does not turn estimates into exact amounts', async ({
  page,
}) => {
  await page.goto('/');
  await addManual(page, '토마토', '2', '개', '대략적인 양');
  await page.getByRole('button', { name: '식재료 추가', exact: true }).click();
  await addManual(page, '달걀', '4', '개');
  await page.getByRole('button', { name: '레시피 추천받기', exact: true }).click();
  await choose(page, '레시피 분량 기준', '가정용 단위');
  await page.getByRole('button', { name: '레시피 추천받기', exact: true }).click();
  await page.getByRole('button', { name: '토마토 달걀볶음 상세 보기', exact: true }).click();
  await expect(page.getByText('확인 필요', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: '조리 완료', exact: true })).toBeDisabled();
  await page.screenshot({ path: 'test-results/stage2-recipe-verification.png' });
  await page.getByRole('switch', { name: '토마토 분량 충분 확인', exact: true }).click();
  await expect(page.getByRole('button', { name: '조리 완료', exact: true })).toBeEnabled();
  await page.getByRole('button', { name: '뒤로 가기', exact: true }).click();
  await choose(page, '인원수', '2인분');
  await page.getByRole('button', { name: '레시피 추천받기', exact: true }).click();
  await page.getByRole('button', { name: '토마토 달걀볶음 상세 보기', exact: true }).click();
  await expect(page.getByRole('button', { name: '조리 완료', exact: true })).toBeDisabled();
  await page.getByRole('switch', { name: '토마토 분량 충분 확인', exact: true }).click();
  await page.getByRole('button', { name: '조리 완료', exact: true }).click();
  await expect(
    page.getByRole('textbox', { name: '토마토 실제 사용량 (개)', exact: true }),
  ).toHaveValue('0');
  await page.getByRole('textbox', { name: '토마토 실제 사용량 (개)', exact: true }).fill('1');
  await page.getByRole('button', { name: '재고 업데이트', exact: true }).click();
  await expect(page.getByText('약 1 개', { exact: true })).toBeVisible();
});

test('unknown entries permit an unselected unit and preserve it through editing', async ({
  page,
}) => {
  await page.goto('/');
  await addManual(page, '두부', '', '미선택', '수량 모름');
  await expect(page.getByText('수량 모름', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: '두부 수정', exact: true }).click();
  await expect(page.getByRole('button', { name: '단위: 미선택', exact: true })).toBeVisible();
  await page.getByRole('button', { name: '저장', exact: true }).click();
  expect(
    await page.evaluate(
      () =>
        JSON.parse(localStorage.getItem('smart-fridge.inventory.v2')!).inventory[0].quantity.unitId,
    ),
  ).toBeNull();
});

test('partially used known stock can explicitly become unknown instead of keeping a false exact balance', async ({
  page,
}) => {
  await page.goto('/');
  await addManual(page, '달걀', '4', '개');
  await page.getByRole('button', { name: '달걀 수정', exact: true }).click();
  await page.getByRole('button', { name: '사용 처리', exact: true }).click();
  await choose(page, '사용 처리 방법', '남은 양 모름으로 기록');
  await page.getByRole('button', { name: '저장', exact: true }).click();
  await expect(page.getByText('수량 모름 (개)', { exact: true })).toBeVisible();
  await expect(page.getByText('4 개', { exact: true })).toHaveCount(0);
  await page.reload();
  await page.getByRole('button', { name: '내 냉장고 보기', exact: true }).click();
  await expect(page.getByText('수량 모름 (개)', { exact: true })).toBeVisible();
});

const aiCount = (name: string, value = 4, flags = {}) => ({
  name,
  uncertain: false,
  evidence: {
    kind: 'visible_count',
    value,
    unitId: 'count',
    uncertain: false,
    overlapping: false,
    possibleDuplicate: false,
    photoIndices: [0],
    ...flags,
  },
});
async function mockRecognition(page: import('@playwright/test').Page, proposals: unknown[]) {
  await page.route('**/api/recognize', (route) =>
    route.fulfill({
      contentType: 'application/json',
      headers: { 'Access-Control-Allow-Origin': '*' },
      body: JSON.stringify({ proposals }),
    }),
  );
}
async function recognizeMockPhoto(page: import('@playwright/test').Page) {
  await selectPhoto(page);
  await page.getByRole('button', { name: 'AI 식재료 인식 시작', exact: true }).click();
  await page.getByRole('button', { name: '동의하고 Google로 전송', exact: true }).click();
}
async function readStock(page: import('@playwright/test').Page) {
  return page.evaluate(
    () =>
      JSON.parse(localStorage.getItem('smart-fridge.inventory.v2') ?? '{"inventory":[]}').inventory,
  );
}

test('AI counts batch review, edits, serving match and cooking retain approximate provenance', async ({
  page,
}) => {
  await mockRecognition(page, [aiCount('토마토', 2), aiCount('달걀', 4)]);
  await page.goto('/');
  await recognizeMockPhoto(page);
  await expect(page.getByRole('textbox', { name: '수량', exact: true }).nth(0)).toHaveValue('2');
  await expect(page.getByRole('textbox', { name: '수량', exact: true }).nth(1)).toHaveValue('4');
  await expect(page.getByRole('button', { name: '재고에 추가', exact: true })).toBeDisabled();
  await page.getByRole('button', { name: '전체 확인 완료', exact: true }).click();
  expect(await readStock(page)).toEqual([]);
  await page.getByRole('textbox', { name: '수량', exact: true }).first().fill('3');
  await expect(page.getByRole('button', { name: '재고에 추가', exact: true })).toBeDisabled();
  await page.getByRole('button', { name: '전체 확인 완료', exact: true }).click();
  await page.screenshot({ path: 'test-results/stage3-batch-review.png' });
  await page.getByRole('button', { name: '재고에 추가', exact: true }).click();
  await expect(page.getByRole('heading', { name: '냉장고 식재료' })).toBeVisible();
  let stock = await readStock(page);
  expect(stock[0].quantity).toMatchObject({
    value: 3,
    status: 'estimated',
    source: 'manual',
    ai: { value: 2, kind: 'visible_count' },
  });
  expect(stock[1].quantity).toMatchObject({ value: 4, status: 'estimated', source: 'ai' });
  await page.reload();
  await page.getByRole('button', { name: '내 냉장고 보기', exact: true }).click();
  expect(await readStock(page)).toEqual(stock);
  await page.getByRole('button', { name: '레시피 추천받기', exact: true }).click();
  await choose(page, '레시피 분량 기준', '가정용 단위');
  await choose(page, '인원수', '2인분');
  // Stage 2 ranking gives unverified estimates no coverage credit; filter other dishes explicitly.
  await page.getByRole('button', { name: '알레르기 및 식단 설정', exact: true }).click();
  await page
    .getByRole('textbox', { name: '피하고 싶은 식재료', exact: true })
    .fill('오이, 대파, 우유, 양파, 버섯, 양배추, 마늘');
  await page.getByRole('button', { name: '저장', exact: true }).click();
  await page.getByRole('button', { name: '레시피 추천받기', exact: true }).click();
  await page.getByRole('button', { name: '토마토 달걀볶음 상세 보기', exact: true }).click();
  await expect(page.getByRole('button', { name: '조리 완료', exact: true })).toBeDisabled();
  await page.getByRole('switch', { name: '토마토 분량 충분 확인', exact: true }).click();
  await page.getByRole('switch', { name: '달걀 분량 충분 확인', exact: true }).click();
  await page.getByRole('button', { name: '조리 완료', exact: true }).click();
  await page.getByRole('textbox', { name: '토마토 실제 사용량 (개)', exact: true }).fill('1');
  await page.getByRole('textbox', { name: '달걀 실제 사용량 (개)', exact: true }).fill('2');
  await page.getByRole('button', { name: '재고 업데이트', exact: true }).click();
  await expect(page.getByRole('heading', { name: '냉장고 식재료' })).toBeVisible();
  stock = await readStock(page);
  expect(
    stock.map((i: { quantity: { value: number; status: string } }) => [
      i.quantity.value,
      i.quantity.status,
    ]),
  ).toEqual([
    [2, 'estimated'],
    [2, 'estimated'],
  ]);
  expect(stock[0].quantity.ai.value).toBe(2);
  expect(stock[1].quantity.ai.value).toBe(4);
  await page.reload();
  expect(await readStock(page)).toEqual(stock);
});

test('overlap and duplicate aliases collapse to unknown and require explicit batch risk acknowledgment', async ({
  page,
}) => {
  await mockRecognition(page, [
    aiCount('계란', 4),
    aiCount('달걀', 3, { overlapping: true }),
    aiCount('두부', 1, { kind: 'unknown', value: null, unitId: null }),
  ]);
  await page.goto('/');
  await recognizeMockPhoto(page);
  await expect(page.getByRole('textbox', { name: '식재료 이름', exact: true })).toHaveCount(2);
  await expect(page.getByRole('textbox', { name: '수량', exact: true })).toHaveCount(0);
  await expect(page.getByRole('button', { name: '전체 확인 완료', exact: true })).toBeDisabled();
  await page.getByRole('switch', { name: '주의 항목 일괄 확인', exact: true }).click();
  await page.getByRole('button', { name: '전체 확인 완료', exact: true }).click();
  await expect(page.getByRole('button', { name: '재고에 추가', exact: true })).toBeEnabled();
  // Even date-only edits invalidate prior review; no stale acknowledgment may save new fields.
  await page.getByRole('textbox', { name: '유통기한', exact: true }).first().fill('2027-01-01');
  await expect(page.getByRole('button', { name: '재고에 추가', exact: true })).toBeDisabled();
  await expect(page.getByRole('button', { name: '전체 확인 완료', exact: true })).toBeDisabled();
  await page.getByRole('switch', { name: '주의 항목 일괄 확인', exact: true }).click();
  await page.getByRole('button', { name: '전체 확인 완료', exact: true }).click();
  await page.getByRole('button', { name: '재고에 추가', exact: true }).click();
  await expect(page.getByRole('heading', { name: '냉장고 식재료' })).toBeVisible();
  const stock = await readStock(page);
  expect(stock).toHaveLength(2);
  expect(stock[0].quantity).toMatchObject({
    status: 'unknown',
    value: null,
    ai: { possibleDuplicate: true, overlapping: true },
  });
  await page.reload();
  expect(await readStock(page)).toEqual(stock);
});

test('multiple-photo inputs never sum counts even if the model misses repeat-view warnings', async ({
  page,
}) => {
  await mockRecognition(page, [aiCount('토마토', 5)]);
  await page.goto('/');
  await selectPhoto(page);
  await selectPhoto(page, '사진 추가');
  await page.getByRole('button', { name: 'AI 식재료 인식 시작', exact: true }).click();
  await page.getByRole('button', { name: '동의하고 Google로 전송', exact: true }).click();
  await expect(page.getByRole('textbox', { name: '수량', exact: true })).toHaveCount(0);
  await expect(page.getByRole('button', { name: '전체 확인 완료', exact: true })).toBeDisabled();
  await page.getByRole('switch', { name: '주의 항목 일괄 확인', exact: true }).click();
  await page.getByRole('button', { name: '전체 확인 완료', exact: true }).click();
  await page.getByRole('button', { name: '재고에 추가', exact: true }).click();
  await expect(page.getByRole('heading', { name: '냉장고 식재료' })).toBeVisible();
  expect((await readStock(page))[0].quantity).toMatchObject({
    status: 'unknown',
    value: null,
    ai: { possibleDuplicate: true },
  });
});

test('existing stock is never merged or duplicated silently and canceling review writes nothing', async ({
  page,
}) => {
  await mockRecognition(page, [aiCount('달걀', 2)]);
  await page.goto('/');
  await addManual(page, '달걀', '4', '개');
  const before = await readStock(page);
  await page.getByRole('button', { name: '식재료 추가', exact: true }).click();
  await recognizeMockPhoto(page);
  await expect(page.getByRole('button', { name: '전체 확인 완료', exact: true })).toBeDisabled();
  await page.getByRole('button', { name: '뒤로 가기', exact: true }).click();
  expect(await readStock(page)).toEqual(before);
  await recognizeMockPhoto(page);
  await page.getByRole('switch', { name: '주의 항목 일괄 확인', exact: true }).click();
  await page.getByRole('button', { name: '전체 확인 완료', exact: true }).click();
  await page.getByRole('button', { name: '재고에 추가', exact: true }).click();
  await expect(page.getByRole('heading', { name: '냉장고 식재료' })).toBeVisible();
  const after = await readStock(page);
  expect(after).toHaveLength(2);
  expect(after[0]).toEqual(before[0]);
  expect(after[1].quantity).toMatchObject({ value: 2, status: 'estimated', source: 'ai' });
});

test('AI identity correction prompts bilingual quantity review and preserves the original evidence', async ({
  page,
}) => {
  await mockRecognition(page, [aiCount('달걀', 2)]);
  await page.goto('/');
  await recognizeMockPhoto(page);
  const button = (name: string) => page.getByRole('button', { name, exact: true });
  await button('전체 확인 완료').click();
  const name = page.getByRole('textbox', { name: '식재료 이름', exact: true });
  await name.fill('계란');
  await expect(page.getByText(/식재료 이름이 바뀌었어요/)).toHaveCount(0);
  await name.fill('감자');
  await expect(page.getByText(/식재료 이름이 바뀌었어요/)).toBeVisible();
  await expect(button('재고에 추가')).toBeDisabled();
  await button('简体中文').click();
  await expect(page.getByText(/请重新核对原建议的数量和单位/)).toBeVisible();
  await button('한국어').click();
  await page.getByRole('textbox', { name: '수량', exact: true }).fill('1');
  await button('전체 확인 완료').click();
  await button('재고에 추가').click();
  await page.getByRole('heading', { name: '냉장고 식재료' }).waitFor();
  expect((await readStock(page))[0]).toMatchObject({
    ingredientId: 'catalog:potato',
    quantity: { value: 1, status: 'estimated', ai: { recognizedName: '달걀', value: 2 } },
  });
});

test('estimated ingredients rank first, show mixed shortages and explain strict results', async ({
  page,
}) => {
  await mockRecognition(page, [aiCount('토마토', 1), aiCount('달걀', 2)]);
  await page.goto('/');
  await recognizeMockPhoto(page);
  const button = (name: string) => page.getByRole('button', { name, exact: true });
  await button('전체 확인 완료').click();
  await button('재고에 추가').click();
  await button('레시피 추천받기').click();
  await expect(page.getByText(/개·대·모 등으로/)).toBeVisible();
  await button('레시피 추천받기').click();
  await expect(page.getByTestId('recipe-results').getByRole('button').first()).toHaveAccessibleName(
    '토마토 달걀볶음 상세 보기',
  );
  const card = button('대파 달걀볶음 상세 보기');
  for (const label of ['부족한 식재료 1종', '분량 확인 필요 1종'])
    await expect(card.getByText(label)).toBeVisible();
  await card.click();
  for (const label of ['부족한 식재료 1종', '분량 확인 필요 1종'])
    await expect(page.getByText(label)).toBeVisible();
  await button('뒤로 가기').click();
  await page.getByRole('switch', { name: '보유 식재료만 사용' }).click();
  await button('레시피 추천받기').click();
  await expect(page.getByText('TOP 0')).toBeVisible();
  await button('简体中文').click();
  await expect(page.getByText(/请在库存中核实份量：番茄, 鸡蛋/)).toBeVisible();
  await expect(page.getByText(/单位或计量基准不一致/)).toBeVisible();
});
