# 雛形から新しいツールのリポジトリを作る手順

CircleNote の新しいツールを、この雛形から作るときの手順です。上から順に進めます。

- 例として、slug `release-checklist`、ツール名「公開前チェックリスト」で書きます。
- slug は、英小文字・数字・ハイフンだけで書きます。リポジトリ名・公開 URL（`https://circle-note.com/<slug>/`）・Cloudflare Pages のプロジェクト名に使います。

## 0. 先に決めること

| 決めること     | 選び方                                                                                                                                                                          |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 公開か非公開か | CircleNote のツールは、原則として公開リポジトリにします                                                                                                                         |
| App を使うか   | 公開リポジトリでルールセットを使って CI を必須にするなら、使います（3章）。非公開リポジトリでは、GitHub Free のままではルールセットが使えず CI を必須にできないので、使いません |

以下、「公開」は App を使う場合、「非公開」は App を使わない場合を指します。

## 1. 雛形からリポジトリを作る

1. `digi-garden/circlenote-template` の「Use this template」→「Create a new repository」を選びます。
2. Owner は `digi-garden`、Repository name は slug（`release-checklist`）にします。公開・非公開を選びます。「Include all branches」はオフのままにします。
3. 作ったリポジトリは、雛形の履歴を引き継がず、1つのコミットから始まります。そのため、最初に `feat:` をマージしたときのリリースが v0.1.0 になります。

## 2. GitHub の設定（公開・非公開の両方）

雛形の設定は、新しいリポジトリには引き継がれません。次を設定します。

**Settings → General**

- Pull Requests：「Allow squash merging」だけをオンにし、「Default commit message」を「Default to pull request title and commit details」にします。「Allow merge commits」「Allow rebase merging」はオフにします。
- 「Automatically delete head branches」をオンにします。

**Settings → Actions → General**

- Workflow permissions は「Read repository contents and packages permissions」のままにします（書き込みはワークフローの中で必要な分だけ付けます）。
- **非公開（App を使わない）場合だけ**、「Allow GitHub Actions to create and approve pull requests」をオンにします。release-please が標準のトークンでリリース用 PR を作るためです。公開（App を使う）場合は、オフのままでかまいません。

**Settings → Advanced Security（Code security）**

- Dependabot alerts、Dependabot security updates をオンにします。
- Private vulnerability reporting をオンにします（SECURITY.md の報告先）。
- 公開リポジトリでは、Secret Protection（secret scanning と push protection）もオンにします。

**Issues → Labels**

- `dependencies` ラベルがなければ作ります（Dependabot の PR に付けるラベル）。

## 3. リリース用の GitHub App（公開の場合だけ）

release-please を、リリース用の GitHub App の短い期限のトークンで動かします。GITHUB_TOKEN で作ったリリース用 PR では、CI が人の承認待ちになり、ルールセットの必須チェックが付かないためです（docs/release-process.md 3章）。

App は、CircleNote のツールで共通の1つを使います。権限は contents・issues・pull-requests の読み書きだけで、Webhook は使いません。

1. **インストール先に追加する**：App の設定画面 →「Install App」→ digi-garden の歯車 →「Only select repositories」に新しいリポジトリを追加して保存します。
2. **Client ID を変数に登録する**：App の設定画面の「General」にある Client ID を写し、新しいリポジトリの Settings → Secrets and variables → Actions →「Variables」に `RELEASE_APP_CLIENT_ID` として登録します（秘密情報ではありません）。
3. **秘密鍵を作って Secret に登録する**：App の設定画面の「General」→「Private keys」→「Generate a private key」で新しい鍵を作ります。ダウンロードされた .pem ファイルの中身をすべて、新しいリポジトリの「Secrets」に `RELEASE_APP_PRIVATE_KEY` として登録します。
4. **ダウンロードした .pem ファイルを削除する**：手元に控えを置きません。鍵が必要になったら、App の画面で新しい鍵を作ります。

秘密鍵の扱い：

- 鍵はリポジトリごとに新しく作ります。同じ鍵を複数のリポジトリに登録しません（控えを置かない方針のため）。
- 1つの App に登録できる鍵は、同時に25個までです。リポジトリを削除したり、App のインストール先から外したりしたときは、そのリポジトリ用の鍵も App の画面で削除します。どの鍵がどのリポジトリ用かは、鍵の作成日時と、Secret の登録日時（リポジトリの Secrets の一覧に出ます）で見分けます。
- App の秘密鍵は、どれも App がインストールされているすべてのリポジトリで使えます（鍵ごとに範囲を分けることはできません）。ワークフローでは、トークンの対象を実行中のリポジトリだけに絞っています。
- 鍵が漏れたおそれがあるときは、App の画面でその鍵を削除し、新しい鍵を作って Secret を登録し直します。
- 年に1回、鍵を作り直します（新しい鍵を登録してから、古い鍵を削除します）。

変数と Secret を登録しなければ、release-please は標準のトークンで動きます（非公開の場合）。変数だけを登録して Secret を忘れると、release-please はエラーで止まります。

## 4. ルールセット（公開の場合だけ）

Settings → Rules → Rulesets →「New ruleset」→「New branch ruleset」で、次のように作ります（Snap-Redact と同じ）。

| 項目                                  | 値                                                                            |
| ------------------------------------- | ----------------------------------------------------------------------------- |
| Ruleset name                          | `main`                                                                        |
| Enforcement status                    | Active                                                                        |
| Bypass list                           | なし                                                                          |
| Target branches                       | 「Include default branch」                                                    |
| Restrict deletions                    | オン                                                                          |
| Block force pushes                    | オン                                                                          |
| Require a pull request before merging | オン。Required approvals は 0、Allowed merge methods は Squash だけ           |
| Require status checks to pass         | オン。`ci` と `secrets` を追加（`e2e` は追加しない。docs/conventions.md 6章） |

- 必須チェックの名前は、CI のジョブ名（`.github/workflows/ci.yml`）です。チェックの候補に出てこないときは、先に一度 PR を作って CI を動かします。
- ルールセットは、3章の App の設定が終わってから作ります。先に作ると、リリース用 PR が承認待ちのまま止まることがあります。

## 5. init-tool を実行して、最初の PR を出す

手元にクローンして、次を実行します。

```bash
npm ci
npm run init-tool -- release-checklist "公開前チェックリスト" "公開前に確かめることを一覧にします。"
npm install          # package-lock.json の name を整える
npm run verify
```

- 書き換わるもの：package.json・package-lock.json・index.html・`src/messages.ts`・`deploy/_headers`・`deploy/_redirects`・SECURITY.md・`release-please-config.json` の仮の名前、`.github/dependabot.yml`（有効になる）、README.md。最後に init-tool 自身が消えます。
- 説明（1〜2文）は、ページの説明文・OGP・ヘッダーの1行の説明に使います。あとから `index.html` と `src/messages.ts` で直せます。
- ブランチを作ってコミットし、PR のタイトルは `chore: 雛形を release-checklist 用に書き換える` にします（`chore:` なのでリリースしません）。CI が通ったらマージします。
- マージすると、Dependabot が次の月曜から動き始めます。

ツールの画面を作るときは、雛形のサンプル（`src/components/SampleCounter.tsx`・`src/lib/core/countCharacters.ts`・`e2e/sample.spec.ts`・`messages.sample`）を消して置き換えます。`e2e/security.spec.ts` の「操作しても外部への通信がなく…」のテストは、ツールの主な操作に書き換えます。

## 6. Cloudflare Pages と公開 URL

| 項目           | 値                                                                                                            |
| -------------- | ------------------------------------------------------------------------------------------------------------- |
| プロジェクト名 | slug（`release-checklist`）。本番ホストは `https://release-checklist.pages.dev/release-checklist/` になります |
| 連携           | Cloudflare Pages と GitHub のリポジトリを連携します                                                           |
| 本番のブランチ | `main`（マージで自動的に配信されます）                                                                        |
| ビルドコマンド | `npm run build`                                                                                               |
| 出力先         | `dist`                                                                                                        |
| 環境変数       | なし（Node は `.nvmrc` の 24 が使われます）                                                                   |

- PR ごとにプレビュー URL ができます。確認は `https://<プレビューのホスト>/release-checklist/` で行います（本番と同じパス・同じ CSP）。
- main にマージするたびに Pages の本番ホストへ配信されますが、公開 URL（circle-note.com）には、次のルーターで本番を向けるまで出ません。
- プロジェクト名がほかと重なると、本番ホストに番号が付くことがあります（例：`vram-calculator-244.pages.dev`）。以降の手順では、Pages の画面に出る実際の URL を使います。

### 6.1 ルーターに振り分けを追加する（circle-note-router）

公開 URL `https://circle-note.com/<slug>/` は、ルーター Worker（`digi-garden/circle-note-router`）が、ツールの Pages へ振り分けます。雛形のツールは `dist/<slug>/` に出力するので、パスを変えずに渡します（`rewrite: 'preserve'`。Snap-Redact・Mask & Unmask と同じ）。

Snap-Redact と同じく、3つの PR に分けて進めます（ルーターの PR #7・#8・#10 と同じ形）。

| 段階                            | 時期                         | ルーターで変えるもの                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | デプロイ                                                                                                                    |
| ------------------------------- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| ① 振り分けを追加                | 開発を始めたら               | `src/config.ts`（`Env` に `<SLUG>_ORIGIN`、`ROUTES` に `{ prefix: '/<slug>', key: '<SLUG>_ORIGIN', rewrite: 'preserve' }`）、`scripts/check-deploy.mjs`（期待する変数と、`DISABLED` を許す一覧）、`scripts/check-production-preflight.mjs`、`tests/router.test.ts`（DISABLED のとき 503、末尾のスラッシュなしは 308、似た名前のパスは振り分けない）、`wrangler.jsonc`・`wrangler.production.jsonc`・`wrangler.production-route.jsonc`（どれも `"DISABLED"`）、README・`docs/deployment.md` | なし（未公開の間は 503 を返す）                                                                                             |
| ② ステージングを Pages に向ける | Pages で動くことを確かめたら | `wrangler.jsonc` の `<SLUG>_ORIGIN` を Pages の本番ホスト（`https://<プロジェクト>.pages.dev`）に。`check-production-preflight.mjs`・`docs/deployment.md`                                                                                                                                                                                                                                                                                                                                  | `npm run deploy:staging` のあと、`https://staging.circle-note.com/<slug>/` で 200・CSP `connect-src 'none'`・アセットを確認 |
| ③ 本番を Pages に向ける         | 公開の日（7章）              | `wrangler.production.jsonc`・`wrangler.production-route.jsonc`・`check-production-preflight.mjs` の期待値を同じ URL に。README・`docs/deployment.md`                                                                                                                                                                                                                                                                                                                                       | ルーターの本番の手順でデプロイし、`https://circle-note.com/<slug>/` で 200・CSP を確認                                      |

- デプロイ（`wrangler deploy`）は Cloudflare へのログインが必要なので、手元で行います。
- ルーターは上流の応答ヘッダーを書き換えないので、ツールの `_headers`（CSP など）がそのまま届きます。公開 URL でも、E2E で確かめます：`BASE_URL=https://circle-note.com/release-checklist/ npx playwright test`

## 7. 公開するとき（日曜に公開、月曜に Dependabot）

開発中は、release-please のリリース用 PR を開いたままにしておきます。公開の日に、次の順で進めます。

1. **公式サイトにライセンスのページを用意する**：リリース用 PR に付いたコメント（docs/release-process.md 4章）にあるページ `https://digi-garden.com/licenses/<slug>/vX.Y.Z/` を、`digi-garden/digi-garden-site` に追加します。最初のリリースでは、ライセンスの一覧（`licenses/index.html`）とサイトマップにもツールを足します。
2. **リリース用 PR をマージする**：タグ `vX.Y.Z` と GitHub Release ができ、Cloudflare Pages が配信します。
3. **ルーターの本番を向ける**：6.1 の③を行い、公開 URL で 200・CSP を確認し、公開 URL に対して E2E を流します（最初の公開のときだけ）。
4. **ツールの一覧に足す**：`digi-garden/circlenote-tools` の `tools.json` に、新しいツール（`id` は slug、`label` はツール名、`path` は `/<slug>/`）を足して、新しい版を出します。
5. **ほかのツールへ届く**：翌週の月曜、ほかのツールに Dependabot が circlenote-tools の更新の PR（`deps:`）を届けます。マージすると、ほかのツールのフッターに新しいツールが並びます（版だけの更新なので、ライセンスのページの追加は不要です）。
6. **新しいツール自身のフッター**には、自分は出ません（`package.json` の name と同じ id を除いています）。

## 8. 動作の確認（公開の場合）

最初に `feat:` の PR をマージしたあと、次を確かめます。

- リリース用 PR（`chore: release v0.1.0`）の作成者が App の bot になっている
- リリース用 PR で、`ci`・`secrets`・`e2e` が承認なしで動き、必須チェックが通る
- リリース用 PR に「OSSライセンスページの追加が必要です（最初のリリース）」のコメントが付く
