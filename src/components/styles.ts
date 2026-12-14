// 共通のクラス（CircleNote デザインガイドライン。docs/conventions.md 5章）

/** 横幅をそろえる入れ物（ヘッダー・本文・フッターで共通。CircleNote ガイドライン 4章） */
export const container = 'mx-auto w-full max-w-6xl px-4 sm:px-6';

/** キーボード操作のときだけ出るフォーカスの輪（3px、3px 離す。CircleNote ガイドライン 5章） */
export const focusRing =
  'focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-cn-focus';

/** 本文中のリンク（フッター・ダイアログ） */
export const textLink = `rounded-sm text-cn-link underline underline-offset-2 hover:text-cn-accent-hover ${focusRing}`;
