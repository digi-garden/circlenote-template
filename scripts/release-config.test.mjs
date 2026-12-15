// @vitest-environment node
// release-please の設定の確認（docs/release-process.md 3章）
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const config = JSON.parse(readFileSync('release-please-config.json', 'utf8'));
const manifest = JSON.parse(readFileSync('.release-please-manifest.json', 'utf8'));
const pkg = JSON.parse(readFileSync('package.json', 'utf8'));

describe('release-please の設定', () => {
  it('最初のリリースを v0.1.0 にする（initial-version がないと 1.0.0 になる）', () => {
    expect(config.packages['.']['initial-version']).toBe('0.1.0');
    expect(config.packages['.']['bump-minor-pre-major']).toBe(true);
  });

  it('package-name が package.json の name と同じ（init-tool の書き換え漏れがない）', () => {
    expect(config.packages['.']['package-name']).toBe(pkg.name);
  });

  it('タグは v を付けた形（v0.1.0）', () => {
    expect(config['include-v-in-tag']).toBe(true);
  });

  it('manifest の版と package.json の版がそろっている', () => {
    expect(manifest['.']).toBe(pkg.version);
  });
});
