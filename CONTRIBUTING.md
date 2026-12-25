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

## Issues and pull requests

- Create one issue per small topic. Split large work into small topics,
  open an issue for each, and link the child issues from the parent issue,
  which keeps only the overall picture.
- As work progresses, add memo comments to the issue at each milestone:
  progress, decisions and their reasons, verification results, and
  remaining work. Before closing an issue, comment the outcome (commits,
  tests/CI, anything unverified) so the issue alone tells the story.
- Use the issue templates (bug report / feature request / task).
  Labels: type `bug` / `enhancement` / `task` / `documentation`,
  priority `priority: high` / `priority: low`,
  state `blocked` / `needs decision`.
- Keep pull requests small and scoped to one issue; link it with
  `Closes #<number>`. Write verification results in the pull request
  and merge only with CI green.
- Commit messages are in English
  [Conventional Commits](https://www.conventionalcommits.org/) format
  and commits are GPG-signed.
- Never write secrets or personal information in issues or pull
  requests; mask them first.
