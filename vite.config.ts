import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { readFileSync } from 'node:fs';
import { defineConfig } from 'vitest/config';
import { parseHeaders } from './scripts/lib/headers.mjs';
import { readToolSlug } from './scripts/lib/tool.mjs';

// slug は package.json の name から読む（circle-note.com/<slug>/ で配信する）
const slug = readToolSlug();

// vite preview にも本番と同じヘッダー（CSP など）を付ける。値は deploy/_headers だけに持つ
const previewHeaders =
  parseHeaders(readFileSync('deploy/_headers', 'utf8')).find((rule) => rule.path === `/${slug}/*`)
    ?.headers ?? {};

// 設計：docs/conventions.md 4章
export default defineConfig({
  base: `/${slug}/`,
  // アプリからも slug を使えるようにする（フッターで自分を「他のツール」から除くため。src/env.d.ts）
  define: {
    __TOOL_SLUG__: JSON.stringify(slug),
  },
  plugins: [react(), tailwindcss()],
  build: {
    // dist/<slug>/ に出力し、プレビュー URL でも本番でも同じパスにする
    outDir: `dist/${slug}`,
    emptyOutDir: true,
    // 小さな画像・フォントを data: URI に埋め込ませない（CSP の img-src 'self' と整合）
    assetsInlineLimit: 0,
    // 公開リポジトリなので隠さない。利用者がコードを確かめやすくする
    sourcemap: true,
    // 対応ブラウザは最新版のみ
    target: 'es2022',
    modulePreload: { polyfill: false },
  },
  preview: {
    headers: previewHeaders,
  },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}', 'scripts/**/*.test.{js,mjs,ts}'],
    setupFiles: ['src/test/setup.ts'],
    passWithNoTests: true,
  },
});
