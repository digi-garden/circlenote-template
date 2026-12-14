// @vitest-environment node
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { readToolSlug } from './tool.mjs';

/** @type {string} */
let root = '';
beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'tool-'));
});
afterEach(() => {
  rmSync(root, { recursive: true, force: true });
});

/** @param {unknown} name */
const write = (name) => writeFileSync(join(root, 'package.json'), JSON.stringify({ name }));

describe('readToolSlug', () => {
  it.each(['example-tool', 'snap-redact', 'vram-calculator', 'tool2'])(
    '%s は slug として読める',
    (name) => {
      write(name);
      expect(readToolSlug(root)).toBe(name);
    },
  );

  it.each(['Example-Tool', '@digi-garden/x', 'a_b', '-a', 'a-', 'a--b', '', undefined])(
    '%s は slug の形ではないので失敗する',
    (name) => {
      write(name);
      expect(() => readToolSlug(root)).toThrow(/slug の形/);
    },
  );
});
