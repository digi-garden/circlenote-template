// 入力を外に出さないこと（docs/conventions.md 2章）のブラウザでの確認
import { expect, test } from '@playwright/test';
import { collectErrors, openApp } from './helpers';

test('CSP（connect-src none）が付き、同じオリジン以外へのリクエストがない', async ({ page }) => {
  const requests: string[] = [];
  const failed: string[] = [];
  page.on('request', (r) => requests.push(r.url()));
  page.on('response', (r) => {
    if (r.status() >= 400) failed.push(`${r.status()} ${r.url()}`);
  });
  const errors = collectErrors(page);

  const response = await openApp(page);
  const csp = response?.headers()['content-security-policy'] ?? '';
  expect(csp).toContain("connect-src 'none'");
  expect(csp).toContain("default-src 'none'");

  const origin = new URL(page.url()).origin;
  expect(requests.filter((u) => !u.startsWith(origin) && !u.startsWith('data:'))).toEqual([]);
  expect(failed).toEqual([]);
  expect(errors).toEqual([]);
});

test('CSP によって、ページの中からの fetch は止められる', async ({ page }) => {
  await openApp(page);
  const result = await page.evaluate(async () => {
    try {
      await fetch('https://example.com/');
      return 'sent';
    } catch {
      return 'blocked';
    }
  });
  expect(result).toBe('blocked');
});

test('ファビコンと OSS ライセンスの一覧が同じオリジンから配信される', async ({
  page,
  request,
  baseURL,
}) => {
  await openApp(page);
  const icon = await page.locator('link[rel=icon][type="image/svg+xml"]').getAttribute('href');
  expect(icon).toBe(`${new URL(baseURL!).pathname}favicon.svg`);
  expect((await request.get(icon!)).ok()).toBe(true);

  const licenses = await request.get('third-party-licenses/README.md');
  expect(licenses.ok()).toBe(true);
  const manifest = await licenses.text();
  for (const name of ['react@', 'react-dom@', 'scheduler@', 'tailwindcss@', 'lightningcss@'])
    expect(manifest).toContain(name);
  const first = /^- (react-\S+-LICENSE\S*)$/m.exec(manifest)?.[1];
  expect(first).toBeTruthy();
  const text = await request.get(`third-party-licenses/${first}`);
  expect(text.ok()).toBe(true);
  expect(await text.text()).toMatch(/Permission is hereby granted|MIT/);
});

test('リンクカード用の OGP が公開 URL を指し、画像（og:image）は置かない', async ({
  page,
  baseURL,
}) => {
  await openApp(page);
  const slug = new URL(baseURL!).pathname;
  const publicUrl = `https://circle-note.com${slug}`;
  const meta = (sel: string) => page.locator(sel).getAttribute('content');
  const description = await meta('meta[name="description"]');
  expect(await page.locator('link[rel=canonical]').getAttribute('href')).toBe(publicUrl);
  expect(await meta('meta[property="og:type"]')).toBe('website');
  expect(await meta('meta[property="og:title"]')).toBe(await page.title());
  expect(await meta('meta[property="og:description"]')).toBe(description);
  expect(await meta('meta[property="og:url"]')).toBe(publicUrl);
  expect(await meta('meta[property="og:site_name"]')).toBe('CircleNote');
  expect(await meta('meta[name="twitter:card"]')).toBe('summary');
  await expect(page.locator('meta[property="og:image"]')).toHaveCount(0);
});

test('操作しても外部への通信がなく、エラーも出ず、ストレージに何も残らない', async ({ page }) => {
  const requests: string[] = [];
  page.on('request', (r) => requests.push(r.url()));
  const errors = collectErrors(page);

  await openApp(page);
  // ツールの主な操作をここに書く（雛形ではサンプル画面への入力）
  await page.getByRole('textbox').fill('秘密のテキスト');

  const origin = new URL(page.url()).origin;
  const network = requests.filter((u) => !u.startsWith('blob:') && !u.startsWith('data:'));
  expect(network.filter((u) => !u.startsWith(origin))).toEqual([]);
  expect(errors).toEqual([]);

  const storage = await page.evaluate(async () => ({
    local: localStorage.length,
    session: sessionStorage.length,
    indexedDB: 'databases' in indexedDB ? (await indexedDB.databases()).length : 0,
    caches: 'caches' in self ? (await caches.keys()).length : 0,
    cookies: document.cookie,
  }));
  expect(storage).toEqual({ local: 0, session: 0, indexedDB: 0, caches: 0, cookies: '' });
});

test.describe('デプロイ済みの URL だけ', () => {
  test.skip(
    !process.env.BASE_URL,
    'BASE_URL を指定したときだけ（vite preview にはルーターの移動がない）',
  );

  test('末尾のスラッシュのない URL はツールのパスに移動し、CSP が付いたまま届く', async ({
    page,
    baseURL,
  }) => {
    const withoutSlash = baseURL!.replace(/\/$/, '');
    const response = await page.goto(withoutSlash);
    expect(page.url()).toBe(baseURL);
    expect(response?.headers()['content-security-policy'] ?? '').toContain("connect-src 'none'");
  });
});
