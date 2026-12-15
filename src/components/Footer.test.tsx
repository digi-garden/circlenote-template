import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { OTHER_CIRCLENOTE_TOOLS, SELF_ID } from '../circleNoteTools';
import { messages } from '../messages';
import { Footer } from './Footer';

describe('Footer', () => {
  it('2行目は OSSライセンス・利用規約・プライバシーポリシーの順に並ぶ', () => {
    render(<Footer />);
    const policy = screen.getByRole('navigation', { name: messages.footer.policyLabel });
    expect(Array.from(policy.children).map((el) => el.textContent)).toEqual([
      messages.footer.licenses,
      messages.footer.terms,
      messages.footer.privacy,
    ]);
    expect(screen.getByRole('link', { name: messages.footer.licenses }).getAttribute('href')).toBe(
      'third-party-licenses/README.md',
    );
  });

  it('他のツールは CircleNote のツール一覧から自分以外を並べ、別タブで開く', () => {
    render(<Footer />);
    const tools = screen.getByRole('navigation', { name: messages.footer.toolsLabel });
    const links = Array.from(tools.querySelectorAll('a'));
    expect(links.map((a) => a.textContent)).toEqual(
      OTHER_CIRCLENOTE_TOOLS.map((tool) => tool.label),
    );
    expect(links.map((a) => a.getAttribute('href'))).toEqual(
      OTHER_CIRCLENOTE_TOOLS.map((tool) => tool.href),
    );
    expect(links.map((a) => a.getAttribute('href'))).not.toContain(
      `https://circle-note.com/${SELF_ID}/`,
    );
    for (const a of links) {
      expect(a.getAttribute('target')).toBe('_blank');
      expect(a.getAttribute('rel')).toBe('noopener noreferrer');
    }
  });
});
