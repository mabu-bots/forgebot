# 🤝 コントリビューション

[English](CONTRIBUTING.md) | [日本語](CONTRIBUTING.ja.md)

開発の流れは **Issue → ブランチ → PR → CI → マージ** で統一する。

## 💡 Issue

- 作業は Issue から始める。目的・作業内容・完了条件を書く。
- テンプレート（`.github/ISSUE_TEMPLATE/`）を使う。

## 🌿 ブランチ

- `main` から切る。命名は `<type>/<issue番号>-<slug>`。
  例: `feat/12-share-code`、`fix/9-cooldown-check`

## ✍️ コミット

- Conventional Commits（英語）で書く。
  例: `feat: add share code export`、`fix: stop double fire on restart`

## 📬 Pull Request

- PR テンプレートに沿って書き、本文に `Closes #<issue番号>` を含める。
- CI がグリーンになってからマージする。マージ方式は
  **Rebase and merge**、マージ後にブランチは削除する。

## 🏷️ リリース

- `main` でバージョンを上げ、タグ `vX.Y.Z` を打って Release を作る。

## 依存関係の更新

- `package-lock.json` をコミットし、単一の正とする。インストールは
  `npm ci` のみを使い、CI・配置では `npm install` を使わないことで、
  導入される依存が常にロックファイルと一致する形にする。
- Dependabot が npm と GitHub Actions を週次で確認する。minor/patch
  更新は1つの PR にグループ化され、major 更新は個別 PR になるため、
  破壊的変更を手作業で確認すること。
- CI は `npm ci` の後に `npm run audit`
  （`npm audit --audit-level=high`）でロックファイルの依存を監査し、
  high 以上の脆弱性があれば失敗する。
- 手作業で更新する場合は、ブランチを作成し、`npm update`
  （major 更新は `package.json` の編集）の後に `npm ci`、テスト、
  `npm run audit` を実行し、`CHANGELOG.md` の `## [Unreleased]` へ
  記録すること。
- 修正版のない脆弱性がある場合は、監査全体を黙らせないこと。
  脆弱性の ID・理由・確認日をイシューまたは PR へ記録し、次回の
  週次更新で再確認すること。
- 戻し手順: 更新コミットを revert して `package.json` と
  `package-lock.json` の両方を前の状態へ戻し、`npm ci` とテストを
  再実行すること。本番への再配置・再起動は明示的な承認が要る
  別手順とする。

## イシューとプルリクエスト

- イシューは小さい話題ごとに一つ作成してください。大きな作業は
  小さい話題へ分けてイシューを切り、親イシューには子イシューへの
  リンクと全体像だけを残してください。
- 作業の節目ごとに、進捗・判断と理由・検証結果・残件をメモとして
  イシューへコメントでまとめて追加してください。イシューを閉じる前に
  結果（コミット、テスト・CI、未確認事項）をコメントし、イシューだけ
  読めば経緯が追える形にしてください。
- イシューテンプレート（バグ報告 / 機能要望 / 作業）を使ってください。
  ラベルは種類 `bug` / `enhancement` / `task` / `documentation`、
  優先度 `priority: high` / `priority: low`、
  状態 `blocked` / `needs decision` です。
- Pull Request は小さく、1イシューの範囲に絞り、`Closes #<番号>` で
  イシューと連携してください。検証結果を書き、CI が緑のときだけ
  マージしてください。
- コミットメッセージは英語の
  [Conventional Commits](https://www.conventionalcommits.org/) 形式で、
  コミットには GPG 署名を付けてください。
- 秘密情報や個人情報をイシュー・Pull Request に書かないでください。
  伏せてから貼ってください。
