import { describe, expect, it } from 'vitest';
import { countCharacters } from './countCharacters';

describe('countCharacters', () => {
  it.each([
    ['', 0],
    ['abc', 3],
    ['日本語', 3],
    ['👍🏽', 1],
    ['👨‍👩‍👧', 1],
    ['が', 1],
  ])('%s → %d', (text, expected) => {
    expect(countCharacters(text)).toBe(expected);
  });
});
