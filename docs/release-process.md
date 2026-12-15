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
