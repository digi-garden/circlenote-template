import { messages } from '../messages';
import { container, focusRing } from './styles';

/**
 * ヘッダー。CircleNote の共通シェル（brand-assets の CircleNoteHeader）に合わせる：
 * 左に「CircleNote / ツール名（h1）」と1行の説明。
 */
export function Header() {
  return (
    <header className="shrink-0 border-b border-cn-border bg-cn-bg py-3 sm:py-4">
      <div className={container}>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href="https://circle-note.com/"
            className={`rounded-sm font-semibold text-cn-text hover:text-cn-link ${focusRing}`}
          >
            {messages.brand}
          </a>
          <span className="text-cn-border-strong" aria-hidden="true">
            /
          </span>
          <h1 className="text-base font-semibold text-cn-text">{messages.appName}</h1>
        </div>
        <p className="mt-0.5 text-xs text-cn-text-muted">{messages.tagline}</p>
      </div>
    </header>
  );
}
