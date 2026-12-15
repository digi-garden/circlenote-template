# リリースと依存の更新

CircleNote のツールに共通する、依存の更新とリリースの流れです。

## 1. PR のタイトルとリリース

マージはスカッシュだけにしていて、PR のタイトルがそのまま main のコミットになります。release-please は、このコミットの頭を見てリリースするかを決めます。

| 頭                                                  | 使う場面               | リリース                                 |
| --------------------------------------------------- | ---------------------- | ---------------------------------------- |
| `feat:`                                             | 機能の追加             | マイナー（0.x のあいだは 0.1.0 → 0.2.0） |
| `fix:`                                              | 不具合の修正           | パッチ                                   |
| `deps:`                                             | 配信物に入る依存の更新 | パッチ                                   |
| `chore(deps-dev):`                                  | 開発用の依存の更新     | しない                                   |
| `ci(deps):`                                         | GitHub Actions の更新  | しない                                   |
| `chore:`・`ci:`・`docs:`・`test:`・`refactor:` など | そのほか               | しない                                   |

- tailwindcss は開発用の依存ですが、生成した CSS が配信物に入ります。tailwindcss を含む Dependabot の PR は、マージ前にタイトルを `deps:` に直します。
- 版を指定したいときは、コミットの本文に `Release-As: 0.2.0` のように書きます。

## 2. 依存の更新（Dependabot）と週1回の監査

- Dependabot は毎週月曜 08:30（日本時間）に確認し、更新の PR を作ります（`.github/dependabot.yml`）。
  - マイナー・パッチは「配信物の依存」「開発用の依存」「GitHub Actions」の3つの PR にまとめ、メジャーは個別の PR にします。
  - 公開から3日たっていない版は待ちます（cooldown）。同時に開く PR は種類ごとに5件までです。
  - `@digi-garden/circlenote-tools` は専用のグループで、cooldown の対象外です（日曜に公開したツールを月曜に届けるため）。
  - セキュリティ更新は、設定画面の Dependabot security updates で随時届きます。
- 雛形の中では Dependabot を止めるため、設定は `.github/dependabot.template.yml` という名前で置いています。新しいリポジトリで init-tool を実行すると `dependabot.yml` に変わります。
- 毎週月曜 09:30（日本時間）に `npm audit --audit-level=moderate` を実行します（`.github/workflows/dependency-audit.yml`）。気づくための仕組みで、直す PR は Dependabot が作ります。雛形リポジトリの中では動かしません。

## 3. リリース（release-please）

- main にマージするたびに、release-please がリリース用 PR（`chore: release vX.Y.Z`）を作成・更新します（`.github/workflows/release-please.yml`）。
- リリース用 PR をマージすると、package.json・package-lock.json・CHANGELOG.md が更新され、タグ `vX.Y.Z` と GitHub Release が作られます。
- 版は 0.x から始め、`bump-minor-pre-major` で 0.x のあいだは破壊的変更でも 1.0.0 にはしません。前回のリリースがないあいだは `release-please-config.json` の `initial-version`（0.1.0）を使うので、最初のリリースは v0.1.0 になります（`initial-version` がないと v1.0.0 になります。`scripts/release-config.test.mjs` で確かめています）。
- CHANGELOG には「新機能」「バグ修正」「依存関係の更新」などだけを載せます（`release-please-config.json`）。CHANGELOG.md は release-please が作るので、Prettier の対象から外しています。
- 公開前の開発中は、リリース用 PR を開いたままにしておき、公開する日にマージします。

### トークンの選び方（App を使うかどうか）

リポジトリの変数 `RELEASE_APP_CLIENT_ID` があるかどうかで、2つのジョブのどちらか一方だけが動きます。

|                     | App を使う                                                                                   | App を使わない                                                     |
| ------------------- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| 使う場面            | 公開リポジトリで、ルールセットで CI を必須にする                                             | 非公開リポジトリ、または CI を必須にしない                         |
| 登録するもの        | 変数 `RELEASE_APP_CLIENT_ID`（App の Client ID）、Secret `RELEASE_APP_PRIVATE_KEY`（秘密鍵） | なし                                                               |
| トークン            | App の短い期限のトークン（このリポジトリだけ、contents・issues・pull-requests の書き込み）   | GITHUB_TOKEN（このジョブだけ書き込み権限を付ける）                 |
| リリース用 PR の CI | 承認なしで動き、必須チェックが付く                                                           | 人の承認待ちになる（Actions の画面で承認すると動く）               |
| 必要な設定          | App のインストール先にこのリポジトリを追加                                                   | 「Allow GitHub Actions to create and approve pull requests」をオン |

- 変数があるのに Secret がないときは、標準のトークンには切り替えず、エラーで止めます。気づかないまま、リリース用 PR が承認待ちに戻るのを防ぐためです。
- App の秘密鍵は、手元に控えを置きません。リポジトリごとに App の画面で新しい鍵を作って Secret に登録し、ダウンロードしたファイルは削除します。
- 雛形リポジトリの中では、どちらのジョブも動きません。

## 4. OSS ライセンスページの確認

- リリース用 PR を作成・更新したあと、`scripts/check-oss-changes.mjs` が、前回のタグから配信物のライブラリが変わったかを調べ、リリース用 PR にコメントします。
- 変わっていれば「OSSライセンスページの追加が必要です」と、公式サイトに追加するページ（`https://digi-garden.com/licenses/<slug>/vX.Y.Z/`）を書きます。リリース用 PR をマージする前に、公式サイトにページを追加します。
- 最初のリリース（前回のタグがない）では、必ずページの追加を求め、配信物のライブラリをすべて並べます。
- 判定の基準は `scripts/copy-licenses.mjs` と同じです（devDependencies 以外のすべてと、tailwindcss・lightningcss）。`@digi-garden/circlenote-tools` の版だけの更新は、自前のデータのパッケージなのでページの追加は不要です。

## 5. このリポジトリの App の鍵

App を使う場合（3章）、このリポジトリの Secret `RELEASE_APP_PRIVATE_KEY` に登録した鍵の指紋を書きます。指紋は秘密情報ではありません。App の設定画面の Credentials → Key pairs に出る `SHA256:…` と照らし合わせて、どの鍵がこのリポジトリ用かを見分けるために使います。

| 作った日                 | 指紋 |
| ------------------------ | ---- |
| （App を使う場合に記入） |      |

App を使わない場合は、この章は空のままでかまいません。
