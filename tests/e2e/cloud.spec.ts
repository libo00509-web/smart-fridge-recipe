import { test, expect, type Page } from '@playwright/test';
import { resolve, sep } from 'node:path';
import { existsSync } from 'node:fs';

const demo = 'https://classroom.invalid';
const project = 'https://mockfridge.supabase.co';
const user = {
  id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
  is_anonymous: true,
  aud: 'authenticated',
  role: 'authenticated',
  app_metadata: {},
  user_metadata: {},
};
const localKey = 'smart-fridge.inventory.v2';
const action = (p: Page, name: string) => p.getByRole('button', { name, exact: true }).click();
async function mock(page: Page) {
  const root = resolve('dist');
  const state = {
    signups: 0,
    writes: 0,
    gets: 0,
    fail: false,
    conflict: false,
    unexpected: [] as string[],
    row: null as null | { user_id: string; items: unknown[]; revision: number },
  };
  await page.route('**/*', async (r) => {
    const req = r.request(),
      u = new URL(req.url());
    if (u.origin === demo && req.method() === 'GET') {
      if (u.pathname === '/api/config')
        return r.fulfill({
          json: {
            storage: 'cloud',
            cloudRecognition: false,
            supabase: { url: project, publishableKey: 'sb_publishable_0123456789abcdef' },
          },
        });
      const path = resolve(root, '.' + (u.pathname === '/' ? '/index.html' : u.pathname));
      if (path.startsWith(root + sep) && existsSync(path)) return r.fulfill({ path });
    }
    if (u.origin === project) {
      const headers = { 'access-control-allow-origin': demo, 'access-control-expose-headers': '*' };
      if (u.pathname === '/auth/v1/signup') {
        state.signups++;
        return r.fulfill({
          headers,
          json: {
            access_token: 'test-session',
            refresh_token: 'synthetic',
            expires_in: 3600,
            token_type: 'bearer',
            user,
          },
        });
      }
      if (u.pathname === '/auth/v1/user') return r.fulfill({ headers, json: user });
      if (u.pathname === '/rest/v1/inventories') {
        expect(req.headers().authorization).toBe('Bearer test-session');
        if (req.method() === 'GET') {
          state.gets++;
          expect(u.searchParams.get('user_id')).toBe('eq.' + user.id);
          if (state.fail) return r.fulfill({ headers, status: 503, json: { code: 'unavailable' } });
          return r.fulfill({ headers, json: state.row ? [state.row] : [] });
        }
        const body = req.postDataJSON();
        if (req.method() === 'POST') {
          expect(state.row).toBeNull();
          expect(body).toEqual({ user_id: user.id, items: [] });
          state.row = { ...body, revision: 0 };
          return r.fulfill({ headers, status: 201, json: state.row });
        }
        if (req.method() === 'PATCH' && state.row) {
          state.writes++;
          expect(u.searchParams.get('user_id')).toBe('eq.' + user.id);
          expect(u.searchParams.get('revision')).toBe('eq.' + state.row.revision);
          if (state.conflict)
            return r.fulfill({
              headers,
              status: 406,
              json: { code: 'PGRST116', details: 'The result contains 0 rows' },
            });
          state.row = { ...state.row, ...body };
          return r.fulfill({ headers, json: state.row });
        }
      }
    }
    state.unexpected.push(u.pathname);
    return r.abort();
  });
  await page.goto(demo);
  await expect(page.getByText('익명 클라우드 재고 사용', { exact: true })).toBeVisible();
  expect(state.signups).toBe(0);
  return state;
}
test('anonymous cloud opt-in, no import, refresh, cooking and explicit local fallback', async ({
  page,
}) => {
  const state = await mock(page);
  await page.evaluate((k) => localStorage.setItem(k, 'synthetic-local-sentinel'), localKey);
  await action(page, '익명 클라우드 재고 사용');
  await action(page, '샘플 식재료로 체험하기');
  await action(page, '전체 확인 완료');
  await action(page, '재고에 추가');
  await expect(page.getByText('3종', { exact: true })).toBeVisible();
  expect(state.row?.items).toHaveLength(3);
  await page.reload();
  await action(page, '내 냉장고 보기');
  expect(state.signups).toBe(1);
  for (const name of [
    '레시피 추천받기',
    '레시피 추천받기',
    '대파 두부볶음 상세 보기',
    '조리 완료',
    '재고 업데이트',
  ])
    await action(page, name);
  await expect(page.getByText('재고가 업데이트되었어요.')).toBeVisible();
  expect(state.writes).toBe(2);
  expect(state.row?.revision).toBe(2);
  await page.reload();
  await action(page, '내 냉장고 보기');
  await expect(page.getByText('150 g', { exact: true })).toBeVisible();
  expect(await page.evaluate((k) => localStorage.getItem(k), localKey)).toBe(
    'synthetic-local-sentinel',
  );
  state.fail = true;
  await page.reload();
  await expect(page.getByRole('alert')).toBeVisible();
  await expect(page.getByText('기존 재고를 지우고 새로 시작')).toHaveCount(0);
  expect(state.writes).toBe(2);
  expect(state.signups).toBe(1);
  await action(page, '이 기기의 재고 사용');
  await expect(page.getByText('저장된 재고를 열지 못했어요.')).toBeVisible();
  expect(state.unexpected).toEqual([]);
});
test('Chinese mode, stale save stays unconfirmed, missing session never replaces owner', async ({
  page,
}) => {
  const state = await mock(page);
  await action(page, '简体中文');
  await action(page, '使用匿名云库存');
  await expect(page.getByText('当前使用匿名云库存。AI 识别未开启。')).toBeVisible();
  await action(page, '使用样本食材体验');
  await action(page, '全部确认完成');
  state.conflict = true;
  await action(page, '添加到库存');
  await expect(page.getByRole('alert')).toContainText('其他窗口');
  await action(page, '添加到库存');
  expect(state.writes).toBe(1);
  await page.evaluate(() => {
    for (const k of Object.keys(localStorage)) if (k.startsWith('sb-')) localStorage.removeItem(k);
  });
  await page.reload();
  await expect(page.getByRole('alert')).toContainText('匿名身份');
  expect(state.signups).toBe(1);
  expect(state.unexpected).toEqual([]);
});
