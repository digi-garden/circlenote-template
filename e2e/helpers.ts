// E2E の共通の処理
import { expect, type Page } from '@playwright/test';
import { messages } from '../src/messages';

/** Console のエラーとページの例外を集める */
export function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  page.on('pageerror', (e) => errors.push(e.message));
  return errors;
}

/** ツールを開き、見出しが出るまで待つ */
export async function openApp(page: Page, url = './') {
  const response = await page.goto(url);
  await expect(page.getByRole('heading', { level: 1, name: messages.appName })).toBeVisible();
  await page.evaluate(
    () => new Promise<void>((resolve) => requestAnimationFrame(() => setTimeout(resolve, 0))),
  );
  return response;
}
