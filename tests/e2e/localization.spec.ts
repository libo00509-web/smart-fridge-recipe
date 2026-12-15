import sharp from 'sharp';
import { expect, test, type Page } from '@playwright/test';
const inventoryKey = 'smart-fridge.inventory.v2';
async function switchLanguage(page: Page, language: '한국어' | '简体中文') {
  await page.getByRole('button', { name: language, exact: true }).last().click();
}
async function choose(page: Page, label: string, value: string) {
  await page.getByRole('button', { name: new RegExp('^' + label + ':') }).click();
  await page.getByRole('radio', { name: value, exact: true }).click();
}
async function stockBytes(page: Page) {
  return page.evaluate((key) => localStorage.getItem(key), inventoryKey);
}
async function addChinese(page: Page, name: string, quantity: string) {
  await page.getByRole('button', { name: '手动输入食材', exact: true }).click();
  await page.getByRole('textbox', { name: '食材名称', exact: true }).fill(name);
  await page.getByRole('textbox', { name: '数量', exact: true }).fill(quantity);
  await page.getByRole('button', { name: '添加到库存', exact: true }).click();
  await expect(page.getByRole('heading', { name: '冰箱库存' })).toBeVisible();
}
async function photo(page: Page) {
  const chooser = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: '从相册选择', exact: true }).click();
  await (
    await chooser
  ).setFiles({
    name: 'synthetic.png',
    mimeType: 'image/png',
    buffer: await sharp({ create: { width: 16, height: 16, channels: 3, background: '#449933' } })
      .png()
      .toBuffer(),
  });
  await page.getByRole('button', { name: '开始 AI 食材识别', exact: true }).click();
}
function evidence(value: number | null = 4) {
  return {
    kind: value === null ? 'unknown' : 'visible_count',
    value,
    unitId: value === null ? null : 'count',
    uncertain: false,
    overlapping: false,
    possibleDuplicate: false,
    photoIndices: [0],
  };
}
test.beforeEach(async ({ page }) => {
  await page.route('**/api/recognize', (route) => route.abort());
  await page.route('https://generativelanguage.googleapis.com/**', (route) => route.abort());
});

test('defaults Korean, persists Chinese and toggles existing inventory without changing bytes', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: '식재료 사진 추가' })).toBeVisible();
  await page.evaluate(() => {
    localStorage.setItem(
      'smart-fridge.inventory.v1',
      JSON.stringify({
        version: 1,
        inventory: [{ id: 'old', name: '계란', quantity: 4, unit: '개', expiresOn: null }],
      }),
    );
  });
  await page.reload();
  const originalV1 = await page.evaluate(() => localStorage.getItem('smart-fridge.inventory.v1'));
  await page.getByRole('button', { name: '내 냉장고 보기', exact: true }).click();
  const bytes = await stockBytes(page);
  await switchLanguage(page, '简体中文');
  await expect(page.getByRole('heading', { name: '冰箱库存' })).toBeVisible();
  await expect(page.getByText('鸡蛋', { exact: true })).toBeVisible();
  await expect(page.getByText('4 个', { exact: true })).toBeVisible();
  expect(await stockBytes(page)).toBe(bytes);
  expect(await page.evaluate(() => localStorage.getItem('smart-fridge.inventory.v1'))).toBe(
    originalV1,
  );
  await page.reload();
  await expect(page.getByRole('heading', { name: '添加食材照片' })).toBeVisible();
  await page.getByRole('button', { name: '查看我的冰箱', exact: true }).click();
  expect(await stockBytes(page)).toBe(bytes);
  await switchLanguage(page, '한국어');
  await expect(page.getByText('달걀', { exact: true })).toBeVisible();
  expect(await stockBytes(page)).toBe(bytes);
});

test('Chinese manual input, all units, translated recipes and cooking preserve canonical data', async ({
  page,
}) => {
  await page.goto('/');
  await switchLanguage(page, '简体中文');
  await addChinese(page, '西红柿', '3');
  await page.getByRole('button', { name: '添加食材', exact: true }).click();
  await addChinese(page, '鸡蛋', '4');
  let rows = JSON.parse((await stockBytes(page))!).inventory;
  expect(rows.map((i: { ingredientId: string }) => i.ingredientId)).toEqual([
    'catalog:tomato',
    'catalog:egg',
  ]);
  await page.getByRole('button', { name: '编辑鸡蛋', exact: true }).click();
  await page.getByRole('button', { name: '计量单位: 个', exact: true }).click();
  for (const unit of ['个', '块', '根', '袋', '包', '把', '片', '杯', '大勺', '小勺', 'g', 'ml'])
    await expect(page.getByRole('radio', { name: unit, exact: true })).toBeVisible();
  await page.getByRole('radio', { name: '个', exact: true }).click();
  await page.getByRole('button', { name: '取消', exact: true }).click();
  await page.getByRole('button', { name: '推荐菜谱', exact: true }).click();
  await choose(page, '菜谱份量方式', '家庭单位');
  await choose(page, '用餐人数', '2人份');
  await page.getByRole('switch', { name: '仅使用现有食材', exact: true }).click();
  await page.getByRole('button', { name: '推荐菜谱', exact: true }).click();
  await page.getByRole('button', { name: '查看番茄炒鸡蛋详情', exact: true }).click();
  await expect(page.getByRole('heading', { name: '菜谱详情' })).toBeVisible();
  await expect(page.getByText('番茄洗净切块，鸡蛋打散。', { exact: true })).toBeVisible();
  const snapshot = await stockBytes(page);
  await switchLanguage(page, '한국어');
  await expect(page.getByText('토마토 달걀볶음', { exact: true })).toBeVisible();
  await switchLanguage(page, '简体中文');
  expect(await stockBytes(page)).toBe(snapshot);
  await page.screenshot({ path: 'test-results/stage4-zh-recipe.png' });
  await page.getByRole('button', { name: '烹饪完成', exact: true }).click();
  await page.getByRole('textbox', { name: '番茄实际使用量（个）', exact: true }).fill('1');
  await page.getByRole('textbox', { name: '鸡蛋实际使用量（个）', exact: true }).fill('2');
  await page.getByRole('button', { name: '更新库存', exact: true }).click();
  await expect(page.getByText('库存已更新。', { exact: true })).toBeVisible();
  rows = JSON.parse((await stockBytes(page))!).inventory;
  expect(rows.map((i: { quantity: { value: number } }) => i.quantity.value)).toEqual([2, 2]);
  await page.reload();
  await page.getByRole('button', { name: '查看我的冰箱', exact: true }).click();
  await expect(page.getByText('2 个', { exact: true })).toHaveCount(2);
});

test('Chinese AI display, privacy and review toggles never change evidence or confirm silently', async ({
  page,
}) => {
  await page.route('**/api/recognize', (route) =>
    route.fulfill({
      contentType: 'application/json',
      headers: { 'Access-Control-Allow-Origin': '*' },
      body: JSON.stringify({
        proposals: [
          { name: '달걀', uncertain: false, evidence: evidence() },
          {
            name: '방울양배추',
            uncertain: true,
            evidence: { ...evidence(null), uncertain: true, overlapping: true },
          },
        ],
      }),
    }),
  );
  await page.goto('/');
  await switchLanguage(page, '简体中文');
  await photo(page);
  await expect(page.getByText('同意发送照片至 Google', { exact: true })).toBeVisible();
  await expect(page.getByText(/可能保留55天/)).toBeVisible();
  await page.getByRole('button', { name: '同意并发送至 Google', exact: true }).click();
  await expect(page.getByRole('textbox', { name: '食材名称', exact: true }).first()).toHaveValue(
    '鸡蛋',
  );
  await expect(page.getByRole('textbox', { name: '食材名称', exact: true }).nth(1)).toHaveValue(
    '방울양배추',
  );
  await expect(page.getByRole('button', { name: '添加到库存', exact: true })).toBeDisabled();
  await page.getByRole('switch', { name: '批量确认风险项', exact: true }).click();
  await page.getByRole('button', { name: '全部确认完成', exact: true }).click();
  await expect(page.getByRole('button', { name: '添加到库存', exact: true })).toBeEnabled();
  await switchLanguage(page, '한국어');
  await expect(page.getByRole('button', { name: '재고에 추가', exact: true })).toBeEnabled();
  await switchLanguage(page, '简体中文');
  await expect(page.getByRole('button', { name: '添加到库存', exact: true })).toBeEnabled();
  expect(await stockBytes(page)).toBeNull();
  await page.screenshot({ path: 'test-results/stage4-zh-ai-review.png' });
  await page.getByRole('button', { name: '添加到库存', exact: true }).click();
  await expect(page.getByRole('heading', { name: '冰箱库存' })).toBeVisible();
  const bytes = await stockBytes(page);
  const rows = JSON.parse(bytes!).inventory;
  expect(rows[0].name).toBe('달걀');
  expect(rows[0].quantity).toMatchObject({
    value: 4,
    status: 'estimated',
    source: 'ai',
    ai: { recognizedName: '달걀', value: 4 },
  });
  expect(rows[1].quantity).toMatchObject({
    value: null,
    status: 'unknown',
    ai: { uncertain: true, overlapping: true },
  });
  await page.reload();
  await page.getByRole('button', { name: '查看我的冰箱', exact: true }).click();
  expect(await stockBytes(page)).toBe(bytes);
});

test('allergy restrictions and sufficiency confirmations survive language changes', async ({
  page,
}) => {
  await page.goto('/');
  await switchLanguage(page, '简体中文');
  await addChinese(page, '番茄', '2');
  await page.getByRole('button', { name: '编辑番茄', exact: true }).click();
  await choose(page, '数量信息', '估计数量');
  await page.getByRole('button', { name: '保存', exact: true }).click();
  await page.getByRole('button', { name: '添加食材', exact: true }).click();
  await addChinese(page, '鸡蛋', '4');
  await page.getByRole('button', { name: '推荐菜谱', exact: true }).click();
  await choose(page, '菜谱份量方式', '家庭单位');
  await page.getByRole('button', { name: '推荐菜谱', exact: true }).click();
  await page.getByRole('button', { name: '查看番茄炒鸡蛋详情', exact: true }).click();
  await expect(page.getByRole('button', { name: '烹饪完成', exact: true })).toBeDisabled();
  await page.getByRole('switch', { name: '确认番茄份量足够', exact: true }).click();
  const bytes = await stockBytes(page);
  await switchLanguage(page, '한국어');
  await expect(
    page.getByRole('switch', { name: '토마토 분량 충분 확인', exact: true }),
  ).toBeChecked();
  await expect(page.getByRole('button', { name: '조리 완료', exact: true })).toBeEnabled();
  await switchLanguage(page, '简体中文');
  expect(await stockBytes(page)).toBe(bytes);
  await page.getByRole('button', { name: '返回', exact: true }).click();
  await page.getByRole('button', { name: '过敏及饮食设置', exact: true }).click();
  await page.getByRole('checkbox', { name: '鸡蛋', exact: true }).click();
  await page.getByRole('button', { name: '保存', exact: true }).click();
  await switchLanguage(page, '한국어');
  await page.getByRole('button', { name: '알레르기 및 식단 설정', exact: true }).click();
  await expect(page.getByRole('checkbox', { name: '달걀', exact: true })).toBeChecked();
  await page.getByRole('button', { name: '저장', exact: true }).click();
  await switchLanguage(page, '简体中文');
  await page.getByRole('button', { name: '推荐菜谱', exact: true }).click();
  await expect(page.getByRole('button', { name: '查看番茄炒鸡蛋详情', exact: true })).toHaveCount(
    0,
  );
  expect(await stockBytes(page)).toBe(bytes);
});

test('unknown custom names and invalid input remain safe across languages', async ({ page }) => {
  await page.goto('/');
  await switchLanguage(page, '简体中文');
  await page.getByRole('button', { name: '手动输入食材', exact: true }).click();
  await page.getByRole('textbox', { name: '食材名称', exact: true }).fill('自制 소스');
  await page.getByRole('textbox', { name: '数量', exact: true }).fill('0');
  await expect(page.getByText('数量请输入大于0的数字。', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: '添加到库存', exact: true })).toBeDisabled();
  await choose(page, '数量信息', '数量未知');
  await choose(page, '计量单位', '未选择');
  await page.getByRole('button', { name: '添加到库存', exact: true }).click();
  await expect(page.getByText('自制 소스', { exact: true })).toBeVisible();
  const before = await stockBytes(page);
  await switchLanguage(page, '한국어');
  await expect(page.getByText('自制 소스', { exact: true })).toBeVisible();
  expect(await stockBytes(page)).toBe(before);
});

for (const scenario of [
  { code: 'QUOTA', text: '已达到 Google 免费使用限额。请稍后重试或手动输入。' },
  { code: 'TIMEOUT', text: '识别超时，请重试或手动输入。' },
  { code: 'INVALID_RESULT', text: '无法解析识别结果，请重试或手动输入。' },
])
  test('Chinese error and manual fallback: ' + scenario.code, async ({ page }) => {
    await page.route('**/api/recognize', (route) =>
      route.fulfill({
        status: scenario.code === 'QUOTA' ? 429 : 502,
        contentType: 'application/json',
        headers: { 'Access-Control-Allow-Origin': '*' },
        body: JSON.stringify({ code: scenario.code }),
      }),
    );
    await page.goto('/');
    await switchLanguage(page, '简体中文');
    await photo(page);
    await page.getByRole('button', { name: '同意并发送至 Google', exact: true }).click();
    await expect(page.getByText(scenario.text, { exact: true })).toBeVisible();
    await page.getByRole('button', { name: '手动输入食材', exact: true }).click();
    await expect(page.getByRole('textbox', { name: '食材名称', exact: true })).toBeVisible();
    expect(await stockBytes(page)).toBeNull();
  });

test('language storage failure is visible without affecting inventory', async ({ page }) => {
  await page.addInitScript(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === 'smart-fridge.language.v1') throw new Error('synthetic storage failure');
      return original.call(this, key, value);
    };
  });
  await page.goto('/');
  await switchLanguage(page, '简体中文');
  await expect(page.getByRole('alert')).toContainText('无法保存语言偏好');
  expect(await stockBytes(page)).toBeNull();
  await page.getByRole('button', { name: '手动输入食材', exact: true }).click();
  await expect(page.getByRole('textbox', { name: '食材名称', exact: true })).toBeVisible();
});
