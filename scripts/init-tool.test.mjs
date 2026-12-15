// @vitest-environment node
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  DEPENDABOT,
  DEPENDABOT_TEMPLATE,
  initTool,
  PLACEHOLDER,
  SELF_FILES,
  TARGET_FILES,
  validate,
} from './init-tool.mjs';
import { readToolSlug } from './lib/tool.mjs';

const repo = join(dirname(fileURLToPath(import.meta.url)), '..');
const INFO = {
  slug: 'release-checklist',
  name: '公開前チェックリスト',
  description: '公開前に確かめることを一覧にします。',
};

/** @type {string} */
let root = '';
beforeEach(() => {
  // 雛形の実物のファイルを一時ディレクトリに写して試す
  root = mkdtempSync(join(tmpdir(), 'init-tool-'));
  for (const file of [...TARGET_FILES, DEPENDABOT_TEMPLATE, 'README.md', ...SELF_FILES]) {
    cpSync(join(repo, file), join(root, file), { recursive: true });
  }
});
afterEach(() => {
  rmSync(root, { recursive: true, force: true });
});

const read = (/** @type {string} */ file) => readFileSync(join(root, file), 'utf8');

describe('initTool', () => {
  it('仮の名前が対象のファイルから消え、新しい名前に置き換わる', () => {
    initTool(root, INFO);
    for (const file of TARGET_FILES) {
      const text = read(file);
      for (const placeholder of Object.values(PLACEHOLDER)) expect(text).not.toContain(placeholder);
    }
    expect(readToolSlug(root)).toBe(INFO.slug);
    expect(read('index.html')).toContain('<title>公開前チェックリスト | CircleNote</title>');
    expect(read('index.html')).toContain('https://circle-note.com/release-checklist/');
    expect(read('index.html')).toContain(`content="${INFO.description}"`);
    expect(read('src/messages.ts')).toContain(`appName: '${INFO.name}'`);
    expect(read('src/messages.ts')).toContain(`tagline: '${INFO.description}'`);
    expect(read('deploy/_headers')).toMatch(/^\/release-checklist\/\*$/m);
    expect(read('deploy/_redirects')).toContain('/  /release-checklist/  302');
    expect(read('SECURITY.md')).toContain('github.com/digi-garden/release-checklist/security');
  });

  it('package-lock.json の name も書き換わり、依存の記載は変わらない', () => {
    const before = JSON.parse(read('package-lock.json'));
    initTool(root, INFO);
    const after = JSON.parse(read('package-lock.json'));
    expect(after.name).toBe(INFO.slug);
    expect(after.packages[''].name).toBe(INFO.slug);
    expect(Object.keys(after.packages)).toEqual(Object.keys(before.packages));
  });

  it('Dependabot の設定を有効な名前に変え、README をツール用にする', () => {
    initTool(root, INFO);
    expect(existsSync(join(root, DEPENDABOT_TEMPLATE))).toBe(false);
    expect(read(DEPENDABOT)).toContain('package-ecosystem: npm');
    expect(read('README.md')).toMatch(
      /^# 公開前チェックリスト\n\n公開前に確かめることを一覧にします。/,
    );
    expect(read('README.md')).not.toContain('雛形');
  });

  it('使い終わった init-tool のスクリプト・テスト・package.json の項目を消す', () => {
    expect(JSON.parse(read('package.json')).scripts['init-tool']).toBeDefined();
    initTool(root, INFO);
    for (const file of SELF_FILES) expect(existsSync(join(root, file))).toBe(false);
    const pkg = JSON.parse(read('package.json'));
    expect(pkg.scripts['init-tool']).toBeUndefined();
    expect(pkg.scripts.verify).toBeDefined();
  });

  it('2回目は実行済みとして止まる', () => {
    initTool(root, INFO);
    expect(() => initTool(root, INFO)).toThrow(/実行済み/);
  });
});

describe('validate', () => {
  it('正しい引数なら問題なし', () => {
    expect(validate(INFO)).toEqual([]);
  });

  it.each([
    [{ ...INFO, slug: 'Release' }, /slug/],
    [{ ...INFO, slug: 'example-tool' }, /example-tool は使えません/],
    [{ ...INFO, name: ' ' }, /ツール名/],
    [{ ...INFO, description: '' }, /説明/],
    [{ ...INFO, name: 'A<b>' }, /使えません/],
    [{ ...INFO, description: "it's" }, /使えません/],
  ])('%o は失敗する', (info, message) => {
    expect(validate(info).join('\n')).toMatch(message);
  });
});
