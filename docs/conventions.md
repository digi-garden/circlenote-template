# 雛形の決まり

CircleNote のツールに共通する決まりです。新しいツールでは、ツール固有の基本設計（要件・画面・セキュリティ）を別に書き、この文書は共通部分として残します。

## 1. 構成

| 場所               | 役割                                                        |
| ------------------ | ----------------------------------------------------------- |
| `src/components/`  | 画面の部品（React）                                         |
| `src/hooks/`       | 画面の状態と処理をつなぐ（必要になったら作る）              |
| `src/lib/core/`    | DOM に依存しない純粋な処理。単体テストを書きやすくする      |
| `src/lib/browser/` | ブラウザの API を使う処理（クリップボード、端末の判定など） |
| `src/messages.ts`  | 画面の文言をまとめる                                        |
| `scripts/`         | ビルド・検査用のスクリプト（Node で動く）                   |

## 2. 入力を外に出さない

CircleNote のツールは、入力した内容をブラウザの外に送らず、保存もしない前提です。

- ESLint で、通信（fetch など）・保存（localStorage など）・ページ遷移（location など）・HTML の直接挿入・eval を禁止しています（`eslint.config.js`）。
- 禁止ルールが効いていることは `scripts/eslint-rules.test.mjs` で確かめます。
- ESLint は「うっかり書くこと」を止める柵で、送信を確実に止めるのは CSP です（`deploy/_headers`）。
- ツールの要件で通信や保存が必要な場合は、基本設計で理由を書いたうえで、ルールを見直します。

## 3. コードの書き方

- レイヤーの依存：`lib/core` は React・DOM・ほかのレイヤーに依存しない。`lib/browser` は `lib/core` とブラウザ API だけ。`hooks` は `components` に依存しない。`components` は `lib/browser` を直接呼ばず、`hooks` を通す（ESLint で確かめる）。
- export は名前付きにそろえる（default export は使わない）。
- 画面の文言は `src/messages.ts` に書く。
- 想定外の例外は `ErrorBoundary` で受け止め、内容は Console に出すだけで外部には送らない。

## 4. ビルドと配信

- `circle-note.com/<slug>/` のサブパスで配信します。slug は `package.json` の `name` だけに持ち、`vite.config.ts`・`playwright.config.ts`・`scripts/` はそこから読みます（`scripts/lib/tool.mjs`）。
- `deploy/_headers`（CSP などのレスポンスヘッダー）と `deploy/_redirects` は、ビルドのあとに `dist/` 直下へコピーします。この2つだけは slug を直接書くので、slug を変えるときは書き換えます（PR-4 で追加する init-tool がまとめて行います）。
- `vite preview` にも `deploy/_headers` と同じヘッダーを付け、手元や E2E でも本番と同じ CSP で動かします。
- 第三者のライセンスの原文は `dist/<slug>/third-party-licenses/` にコピーします（`scripts/copy-licenses.mjs`）。実行時の依存に加え、生成した CSS に含まれる tailwindcss・lightningcss も含めます。
- `npm run check:dist` で、ビルド成果物を検査します（`scripts/check-dist.mjs`）。CSP に `connect-src 'none'` があるか、許可していない外部 URL・インラインのスクリプトやスタイル・data: URI がないか、ライセンスの一覧があるかを見ます。許可する URL を足すときは、実行時に通信しない理由を PR に書きます。
- 本番は Cloudflare Pages で、main へのマージで自動的に配信されます。
- Node のバージョンは `.nvmrc`（24）に合わせます。

## 5. 見た目

- CircleNote デザインガイドライン（`digi-garden/brand-assets`）に合わせます。色は `src/index.css` の `cn-*` を使います。
- ダークモード固定です。Web フォントや外部の CSS は読み込みません。

## 6. CI

- `.github/workflows/ci.yml` のジョブ `ci`（型チェック・Lint・整形・単体テスト・ビルド・成果物の検査）と `secrets`（gitleaks で全履歴の秘密情報を検査）を、公開リポジトリではルールセットで必須にします。
- ジョブ名を変えるときは、ルールセットの必須チェックも直します。
- `.github/workflows/e2e.yml` のジョブ `e2e` は、本番と同じビルドを `vite preview`（CSP 付き）で配信し、WebKit・Chromium・Firefox で確かめます。必須にはしません（ブラウザの更新などで、ツールと関係なく失敗することがあるため）。
- E2E は、デプロイ済みの URL に対しても流せます（`BASE_URL=https://<slug>.pages.dev/<slug>/ npx playwright test`）。

## 7. フッター

- CircleNote のほかのツールと同じ3行にそろえます。1行目「他のツール」、2行目「OSSライセンス・利用規約・プライバシーポリシー」、3行目「提供元と著作権」です。ツールに「安全性とプライバシー」などの説明を足すときは、2行目の先頭に置きます。
- 「他のツール」は、`@digi-garden/circlenote-tools` の `tools.json` から作ります（`src/circleNoteTools.ts`）。自分自身（`package.json` の `name` と同じ id）は除きます。
- この依存は、タグで版を固定した GitHub のパッケージです。新しい版は Dependabot が専用のグループで届けます。`package.json` の依存を手で書き換えません。
- リンク先は、`path` の形（`/英小文字・数字・ハイフン/`）を確かめてから `https://circle-note.com` につなげたものだけを使います。ESLint の「リンク先は固定の文字列だけ」の例外で、該当の行に理由を書いています。
- 新しいツールを公開するときは、`circlenote-tools` の `tools.json` にツールを足して新しい版を出します。ほかのツールには Dependabot がその版を届けます（手順は docs/new-tool-setup.md）。
