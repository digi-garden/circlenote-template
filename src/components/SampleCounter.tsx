import { useId, useState } from 'react';
import { countCharacters } from '../lib/core/countCharacters';
import { messages } from '../messages';
import { focusRing } from './styles';

/** 雛形のサンプル画面。新しいツールでは削除して、ツールの画面に置き換える */
export function SampleCounter() {
  const [text, setText] = useState('');
  const id = useId();
  const t = messages.sample;
  return (
    <section className="rounded-xl border border-cn-border bg-cn-surface p-6">
      <label htmlFor={id} className="text-sm font-semibold">
        {t.label}
      </label>
      <textarea
        id={id}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={t.placeholder}
        rows={4}
        className={`mt-2 w-full rounded-md border border-cn-border-strong bg-cn-bg p-3 text-sm ${focusRing}`}
      />
      <p className="mt-2 text-sm text-cn-text-muted" aria-live="polite">
        {t.count(countCharacters(text))}
      </p>
      <p className="mt-4 text-xs text-cn-text-subtle">{t.privacy}</p>
    </section>
  );
}
