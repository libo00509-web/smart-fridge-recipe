import { test, expect, type Page } from '@playwright/test';
import { resolve, sep } from 'node:path';
import { existsSync } from 'node:fs';

// Serve only the built site in memory. Neither the real provider nor a live local server is needed.
async function openExport(page: Page, origin: string) {
  const unexpected: string[] = [];
  const root = resolve('dist');
  await page.route('**/*', async (route) => {
    const u = new URL(route.request().url());
    if (u.origin === origin && u.pathname === '/api/config' && route.request().method() === 'GET')
      return route.fulfill({ json: { storage: 'local', cloudRecognition: false, supabase: null } });
    const file = resolve(root, '.' + (u.pathname === '/' ? '/index.html' : u.pathname));
    if (
      u.origin !== origin ||
      route.request().method() !== 'GET' ||
      !file.startsWith(root + sep) ||
      !existsSync(file)
    ) {
      unexpected.push(u.pathname);
      return route.abort();
    }
    await route.fulfill({ path: file });
  });
  await page.goto(origin + '/');
  await expect(page.getByRole('heading')).toBeVisible();
  return unexpected;
}
const hosted = 'https://demo.invalid';
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
async function photo(page: Page, label: string) {
  const chooser = page.waitForEvent('filechooser');
  await button(page, label).click();
  await (await chooser).setFiles('public/icons/fridge-192.png');
}
for (const [width, height] of [
  [320, 568],
  [360, 800],
  [390, 844],
  [430, 932],
] as const) {
  test('hosted bilingual mobile layout ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height });
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 44, bottom: 34 } });
    const unexpected = await openExport(page, hosted);
    for (const lang of ['ko', 'zh-CN']) {
      if (lang === 'zh-CN') await button(page, '简体中文').click();
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      await expect(
        page.getByText(lang === 'ko' ? '기기 저장 모드예요.' : '当前仅保存在本机。', {
          exact: false,
        }),
      ).toBeVisible();
      await expect
        .poll(() => page.getByRole('heading').evaluate((el) => el.getBoundingClientRect().top))
        .toBeGreaterThanOrEqual(44);
      expect(
        await page.evaluate(
          () =>
            [...document.querySelectorAll('button,[role=button],h1,[role=heading]')].every((el) => {
              const r = el.getBoundingClientRect();
              return r.left >= -1 && r.right <= innerWidth + 1;
            }) && document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
    }
    await photo(page, '从相册选择');
    await expect(page.getByText('照片仅供预览', { exact: false })).toBeVisible();
    await expect(button(page, '开始 AI 食材识别')).toHaveCount(0);
    const manual = button(page, '手动输入食材');
    await expect(manual).toBeInViewport();
    expect(await manual.evaluate((el) => el.getBoundingClientRect().bottom)).toBeLessThanOrEqual(
      height - 34 + 1,
    );
    await manual.click();
    await expect(page.getByRole('textbox', { name: '食材名称', exact: true })).toBeVisible();
    expect(unexpected).toEqual([]);
  });
}
test('export links manifest and Apple icon, local recognition remains consent gated', async ({
  page,
}) => {
  const unexpected = await openExport(page, 'http://127.0.0.1:8081');
  await expect(page.locator('meta[name=viewport]')).toHaveAttribute(
    'content',
    /viewport-fit=cover/,
  );
  await expect(page.locator('meta[name=theme-color]')).toHaveAttribute('content', '#E8C7A8');
  await expect(page.locator('meta[name=apple-mobile-web-app-capable]')).toHaveAttribute(
    'content',
    'yes',
  );
  await expect(page.locator('link[rel=apple-touch-icon]')).toHaveAttribute(
    'href',
    '/icons/apple-touch-icon.png',
  );
  await expect(page.locator('link[rel=manifest]')).toHaveAttribute('href', '/manifest.webmanifest');
  expect(
    await page.evaluate(async () => {
      const m = await (await fetch('/manifest.webmanifest')).json();
      for (const src of [
        '/icons/apple-touch-icon.png',
        ...m.icons.map((v: { src: string }) => v.src),
      ]) {
        const img = new Image();
        img.src = src;
        await img.decode();
        if (!img.naturalWidth) throw Error('icon');
      }
      return m.display;
    }),
  ).toBe('standalone');
  let requests = 0;
  await page.route('**/api/recognize', async (r) => {
    requests++;
    await r.fulfill({
      status: 429,
      headers: { 'Access-Control-Allow-Origin': '*' },
      json: { code: 'QUOTA' },
    });
  });
  await photo(page, '앨범에서 선택');
  await button(page, 'AI 식재료 인식 시작').click();
  await expect(button(page, '전송 취소')).toBeVisible();
  expect(requests).toBe(0);
  await button(page, '동의하고 Google로 전송').click();
  await expect(page.getByText('Google 무료 서비스는', { exact: false })).toHaveCount(0);
  await expect(page.getByText('Google 무료 사용 한도에', { exact: false })).toBeVisible();
  expect(requests).toBe(1);
  expect(unexpected).toEqual([]);
});
