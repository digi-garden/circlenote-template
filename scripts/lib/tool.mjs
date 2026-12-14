// ツールの slug（circle-note.com/<slug>/ のサブパス）を package.json の name から読む。
// slug を1か所（package.json）だけに持ち、ビルド・検査・E2E の設定はここから読む（docs/conventions.md 4章）。
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/** 英小文字・数字・ハイフンだけ（先頭と末尾はハイフン以外） */
export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * @param {string} [root] リポジトリのルート
 * @returns {string}
 */
export function readToolSlug(root = process.cwd()) {
  const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  const name = String(pkg.name ?? '');
  if (!SLUG_PATTERN.test(name)) {
    throw new Error(
      `package.json の name（${name}）が slug の形（英小文字・数字・ハイフン）ではありません`,
    );
  }
  return name;
}
