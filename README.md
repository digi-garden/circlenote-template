# CircleNote ツールの雛形

CircleNote の新しいツールを作るための雛形リポジトリです。仮の名前は `example-tool`（サンプルツール）です。

## 使い方

1. 「Use this template」で新しいリポジトリを作ります。
2. [docs/new-tool-setup.md](docs/new-tool-setup.md) の手順で、GitHub の設定・App・ルールセットを整えます。
3. `npm run init-tool -- <slug> "<ツール名>" "<説明（1〜2文）>"` で、ツール用に書き換えます。

## 入っているもの

| 仕組み                     | 場所                                     | 説明                                                              |
| -------------------------- | ---------------------------------------- | ----------------------------------------------------------------- |
| 画面の骨組み               | `src/`                                   | CircleNote 共通のヘッダー・フッター・エラー画面と、サンプルの画面 |
| 入力を外に出さない決まり   | `eslint.config.js`・`deploy/_headers`    | 通信・保存の禁止（ESLint）と CSP                                  |
| CI                         | `.github/workflows/ci.yml`・`e2e.yml`    | `ci`・`secrets` はルールセットで必須にするジョブ                  |
| 成果物の検査               | `scripts/check-dist.mjs`                 | CSP・外部 URL・ライセンスの同梱                                   |
| フッターの「他のツール」   | `src/circleNoteTools.ts`                 | `@digi-garden/circlenote-tools` の tools.json から作る            |
| 依存の更新                 | `.github/dependabot.template.yml`        | init-tool で有効になる（雛形の中では止めている）                  |
| 週1回の監査                | `.github/workflows/dependency-audit.yml` | npm audit                                                         |
| リリース                   | `.github/workflows/release-please.yml`   | App を使うかどうかを、変数 `RELEASE_APP_CLIENT_ID` で選ぶ         |
| OSS ライセンスページの確認 | `scripts/check-oss-changes.mjs`          | 配信物のライブラリが変わったら、リリース用 PR にコメント          |

## 文書

- [docs/new-tool-setup.md](docs/new-tool-setup.md)：雛形から新しいツールのリポジトリを作る手順
- [docs/conventions.md](docs/conventions.md)：CircleNote のツールに共通する決まり
- [docs/release-process.md](docs/release-process.md)：依存の更新とリリースの流れ

## 雛形そのものの開発

```bash
npm ci
npm run dev      # 開発サーバー
npm run verify   # 型チェック・Lint・整形・単体テスト・ビルド・成果物の検査
npm run test:e2e # ブラウザでの動作確認（先に npm run build）
```

雛形の中では、Dependabot・release-please・週1回の監査は動きません。CI と E2E は動きます。

## ライセンス

[MIT](LICENSE)
