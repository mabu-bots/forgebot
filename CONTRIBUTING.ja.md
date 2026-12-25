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
