// フッター（docs/conventions.md 7章）
import { expect, test } from '@playwright/test';
import { messages } from '../src/messages';
import { openApp } from './helpers';

test('OSSライセンスのリンクが、このツールのライセンスの一覧を開ける', async ({ page, request }) => {
  await openApp(page);
  const link = page.getByRole('link', { name: messages.footer.licenses });
  const href = await link.evaluate((a: HTMLAnchorElement) => a.href);
  expect(new URL(href).pathname).toBe(
    `${new URL(page.url()).pathname}third-party-licenses/README.md`,
  );
  expect((await request.get(href)).ok()).toBe(true);
});

test('他のツールのリンクが並び、どれも circle-note.com のツールを指す', async ({ page }) => {
  await openApp(page);
  const links = page
    .getByRole('navigation', { name: messages.footer.toolsLabel })
    .getByRole('link');
  expect(await links.count()).toBeGreaterThan(0);
  for (const href of await links.evaluateAll((as) => as.map((a) => a.getAttribute('href')))) {
    expect(href).toMatch(/^https:\/\/circle-note\.com\/[a-z0-9-]+\/$/);
  }
});
