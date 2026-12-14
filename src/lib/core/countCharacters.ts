// 雛形のサンプル：DOM に依存しない純粋な処理の例（docs/conventions.md 3章）。新しいツールでは削除する。

/** 文字数を数える。絵文字や結合文字を見た目の1文字として数える */
export function countCharacters(text: string): number {
  const segmenter = new Intl.Segmenter('ja', { granularity: 'grapheme' });
  return Array.from(segmenter.segment(text)).length;
}
