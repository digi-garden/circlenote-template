// 雛形のサンプル画面の確認。新しいツールでは、ツールの画面の確認に置き換える
import { expect, test } from '@playwright/test';
import { messages } from '../src/messages';
import { openApp } from './helpers';

test('入力した文字数が表示される', async ({ page }) => {
  await openApp(page);
  await page.getByLabel(messages.sample.label).fill('こんにちは👍🏽');
  await expect(page.getByText(messages.sample.count(6))).toBeVisible();
});
