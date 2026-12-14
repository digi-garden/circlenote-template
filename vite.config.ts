import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vitest/config';

// 設計：docs/conventions.md 4章
export default defineConfig({
  // サブパス /example-tool/ で配信する（circle-note.com/example-tool/）
  base: '/example-tool/',
  plugins: [react(), tailwindcss()],
  build: {
    // dist/example-tool/ に出力し、プレビュー URL でも本番でも同じパスにする
    outDir: 'dist/example-tool',
    emptyOutDir: true,
    // 小さな画像・フォントを data: URI に埋め込ませない（CSP の img-src 'self' と整合）
    assetsInlineLimit: 0,
    // 公開リポジトリなので隠さない。利用者がコードを確かめやすくする
    sourcemap: true,
    // 対応ブラウザは最新版のみ
    target: 'es2022',
    modulePreload: { polyfill: false },
  },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}', 'scripts/**/*.test.{js,mjs,ts}'],
    setupFiles: ['src/test/setup.ts'],
    passWithNoTests: true,
  },
});
