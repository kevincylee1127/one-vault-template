# Changelog

## Unreleased

- README: note for maintainers and forks to tick **Settings → General → Template repository** so "Use this template" appears; first steps follow the setup order tested live on 2026-12-09 (both OAuth callback URLs, every setting before `/admin`); test through the server's tools only, not local files. Links point to `<owner>/one-vault-mcp` consistently.
- README: new "First steps" section pointing to the main project's AI-assisted setup guide (`docs/ai-assisted-setup.md`).

## 0.1.0 (2026-12-06, not yet released)

- Example skills, an example note, `inbox/` and `private/` READMEs.
- `skills-index` workflow: builds `skills/_index.json` (version 1) from skill front matter on the default branch; rebuilds on the latest commit and retries the push up to 3 times.
- `secret-scan` workflow: gitleaks 8.30.1, downloaded from the official release and checked against a pinned SHA-256; scans the pushed range on push, the PR range on pull requests, and the full history daily and on demand.
- `.pre-commit-config.yaml` (gitleaks `gitleaks-system` hook, pinned to the v8.30.1 commit) and `.gitleaks.toml` (gitleaks defaults).

When updating gitleaks: change `GITLEAKS_VERSION` and `GITLEAKS_SHA256` in `.github/workflows/secret-scan.yml` together (from the release's `checksums.txt`), and run `pre-commit autoupdate --freeze`.
