# 🤝 Contributing

[English](CONTRIBUTING.md) | [日本語](CONTRIBUTING.ja.md)

The development flow is unified as **Issue → branch → PR → CI → merge**.

## 💡 Issues

- Start work from an issue. Write the purpose, the work to do, and the
  definition of done.
- Use the templates in `.github/ISSUE_TEMPLATE/`.

## 🌿 Branches

- Branch from `main`. Name branches `<type>/<issue-number>-<slug>`.
  Examples: `feat/12-share-code`, `fix/9-cooldown-check`

## ✍️ Commits

- Write Conventional Commits (in English).
  Examples: `feat: add share code export`, `fix: stop double fire on restart`

## 📬 Pull requests

- Follow the PR template and include `Closes #<issue-number>` in the body.
- Merge after CI is green. The merge method is **Rebase and merge**, and
  the branch is deleted after merging.

## 🏷️ Releases

- Bump the version on `main`, tag `vX.Y.Z`, and create a Release.
