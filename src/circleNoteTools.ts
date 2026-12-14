import data from '@digi-garden/circlenote-tools/tools.json';

/**
 * フッターの「他のツール」（docs/conventions.md 7章）。一覧の正本は digi-garden/circlenote-tools の tools.json で、
 * 新しい版は Dependabot が更新の PR として届ける（package.json の依存を手で書き換えない）。
 *
 * リンク先は、ビルド時にアプリへ組み込まれる自前のパッケージ（タグで版を固定）の値だけから作る。
 * 利用者の入力は入らない。そのうえで path の形を確かめ、固定のオリジンにつなげたものだけを使う
 * （ESLint の「リンク先は固定の文字列だけ」の例外。docs/conventions.md 2章）。
 */

/** このツール自身の id（package.json の name と同じ）。「他のツール」から除く */
export const SELF_ID: string = __TOOL_SLUG__;

/** リンク先のオリジン。成果物の検査（scripts/check-dist.mjs）でも、これ以外の URL を許していない */
export const CIRCLE_NOTE_ORIGIN = 'https://circle-note.com';

/** path として受け付ける形：/英小文字・数字・ハイフン/ のみ（クエリ・フラグメント・別オリジンを含めない） */
const SAFE_PATH = /^\/[a-z0-9]+(?:-[a-z0-9]+)*\/$/;

export type CircleNoteToolLink = {
  id: string;
  label: string;
  href: string;
};

type ToolEntry = { id: string; label: string; path: string };

/**
 * 一覧から、自分以外で、path の形が正しいものだけをリンクにする。並び順は一覧のまま。
 * @param tools 一覧（テストでは任意の値を渡す）
 */
export function toCircleNoteToolLinks(tools: ReadonlyArray<ToolEntry>): CircleNoteToolLink[] {
  return tools
    .filter((tool) => tool.id !== SELF_ID && SAFE_PATH.test(tool.path))
    .map((tool) => ({ id: tool.id, label: tool.label, href: `${CIRCLE_NOTE_ORIGIN}${tool.path}` }));
}

/** フッターに出す「他のツール」 */
export const OTHER_CIRCLENOTE_TOOLS: ReadonlyArray<CircleNoteToolLink> = toCircleNoteToolLinks(
  data.tools,
);
