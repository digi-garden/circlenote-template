// 雛形から作った新しいリポジトリを、そのツール用に書き換える（docs/new-tool-setup.md）。
//
//   npm run init-tool -- <slug> "<ツール名>" "<説明（1〜2文）>"
//   例：npm run init-tool -- release-checklist "公開前チェックリスト" "公開前に確かめることを一覧にします。"
//
// 行うこと：
//   1. 仮の名前（example-tool・サンプルツール・サンプルの説明）を、決まったファイルの中で書き換える
//   2. .github/dependabot.template.yml を .github/dependabot.yml に名前を変える（雛形の中では Dependabot を止めている）
//   3. README.md をツール用の内容に置き換える
//   4. 使い終わった init-tool 自身（このスクリプトとテスト、package.json の init-tool）を消す
// 1回だけ実行する。package.json の name が example-tool でなければ、何もせずに止まる。
import { existsSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SLUG_PATTERN } from './lib/tool.mjs';

export const PLACEHOLDER = {
  slug: 'example-tool',
  name: 'サンプルツール',
  description: 'サンプルツールの説明（1〜2文）。',
};

/** 仮の名前を書き換えるファイル。テストの中の example-tool は検査用の固定値なので対象にしない */
export const TARGET_FILES = [
  'package.json',
  'package-lock.json',
  'index.html',
  'src/messages.ts',
  'deploy/_headers',
  'deploy/_redirects',
  'SECURITY.md',
  'release-please-config.json',
];

export const DEPENDABOT_TEMPLATE = '.github/dependabot.template.yml';
export const DEPENDABOT = '.github/dependabot.yml';

/** 実行後に消すファイル（init-tool のテストは雛形のファイルを前提にしているため、残すと失敗する） */
export const SELF_FILES = ['scripts/init-tool.mjs', 'scripts/init-tool.test.mjs'];

/**
 * @typedef {{ slug: string; name: string; description: string }} ToolInfo
 */

/**
 * 引数を確かめる。問題があればその一覧を返す
 * @param {Partial<ToolInfo>} info
 * @returns {string[]}
 */
export function validate(info) {
  const errors = [];
  if (!info.slug || !SLUG_PATTERN.test(info.slug)) {
    errors.push('slug は英小文字・数字・ハイフンで書いてください（例：release-checklist）');
  } else if (info.slug === PLACEHOLDER.slug) {
    errors.push(`slug に ${PLACEHOLDER.slug} は使えません`);
  }
  if (!info.name?.trim()) errors.push('ツール名を指定してください');
  if (!info.description?.trim()) errors.push('説明（1〜2文）を指定してください');
  for (const [key, value] of Object.entries(info)) {
    // HTML・TypeScript の文字列にそのまま入るので、壊す文字は受け付けない
    if (/[<>"'`\\]/.test(String(value))) errors.push(`${key} に < > " ' \` \\ は使えません`);
  }
  return errors;
}

/** @param {ToolInfo} info */
function readmeFor(info) {
  return `# ${info.name}

${info.description}

- 公開 URL：https://circle-note.com/${info.slug}/
- CircleNote 共通の決まり：[docs/conventions.md](docs/conventions.md)
- リリースと公開の流れ：[docs/release-process.md](docs/release-process.md)

## 開発

\`\`\`bash
npm ci
npm run dev      # 開発サーバー
npm run verify   # 型チェック・Lint・整形・単体テスト・ビルド・成果物の検査をまとめて実行
npm run test:e2e # ブラウザでの動作確認（先に npm run build）
\`\`\`

## ライセンス

[MIT](LICENSE)
`;
}

/**
 * @param {string} root リポジトリのルート
 * @param {ToolInfo} info
 * @returns {string[]} 変更したファイル
 */
export function initTool(root, info) {
  const errors = validate(info);
  if (errors.length > 0) throw new Error(errors.join('\n'));

  const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  if (pkg.name !== PLACEHOLDER.slug) {
    throw new Error(`package.json の name が ${pkg.name} です。init-tool はすでに実行済みです`);
  }

  const changed = [];
  for (const file of TARGET_FILES) {
    const path = join(root, file);
    const before = readFileSync(path, 'utf8');
    // 説明 → 名前の順に置き換える（説明の中に名前が含まれるため）
    const after = before
      .replaceAll(PLACEHOLDER.description, info.description)
      .replaceAll(PLACEHOLDER.name, info.name)
      .replaceAll(PLACEHOLDER.slug, info.slug);
    if (after !== before) {
      writeFileSync(path, after);
      changed.push(file);
    }
  }

  if (existsSync(join(root, DEPENDABOT_TEMPLATE))) {
    renameSync(join(root, DEPENDABOT_TEMPLATE), join(root, DEPENDABOT));
    changed.push(DEPENDABOT);
  }

  writeFileSync(join(root, 'README.md'), readmeFor(info));
  changed.push('README.md');

  // 使い終わった init-tool を消す
  const pkgPath = join(root, 'package.json');
  const updated = JSON.parse(readFileSync(pkgPath, 'utf8'));
  delete updated.scripts['init-tool'];
  writeFileSync(pkgPath, `${JSON.stringify(updated, null, 2)}\n`);
  for (const file of SELF_FILES) {
    if (existsSync(join(root, file))) {
      rmSync(join(root, file));
      changed.push(`${file}（削除）`);
    }
  }
  return changed;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [slug, name, description] = process.argv.slice(2);
  try {
    const changed = initTool(process.cwd(), { slug, name, description });
    console.log(`init-tool: ${slug}（${name}）用に書き換えました`);
    for (const file of changed) console.log(`  - ${file}`);
    console.log(
      '次に npm install（package-lock.json の整合）と npm run verify を実行してください。',
    );
  } catch (e) {
    console.error(`init-tool: ${e instanceof Error ? e.message : String(e)}`);
    console.error('使い方：npm run init-tool -- <slug> "<ツール名>" "<説明（1〜2文）>"');
    process.exit(1);
  }
}
