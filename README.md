# <project-name> vault template

A starting vault for [<project-name>](https://github.com/<owner>/<project-name>): one memory for every AI.

**Use this template → Create a new repository → choose Private.** Never make your vault public.

> **Before you connect any AI:** turn on secret scanning. GitHub doesn't scan private repos for leaked keys on the Free plan. Run `pre-commit install` and `gitleaks git -v --redact`. Five minutes: [Protect your secrets](https://github.com/<owner>/<project-name>/blob/main/docs/vault-guide.md#protect-your-secrets).

## First steps

1. Create your vault from this template, as **Private**.
2. Turn on secret scanning (see the box above).
3. Set up the server and connect your AI. New to this? Follow the step-by-step guide you can do with an AI assistant such as Claude Code or ChatGPT: [ai-assisted-setup.md](https://github.com/<your-github-user>/one-vault-mcp/blob/main/docs/ai-assisted-setup.md) in `<your-github-user>/one-vault-mcp`.
4. Test it: ask your AI to search your vault for `fake`. It should find `notes/example-note.md`.
5. Replace the fake examples with your own notes and skills.

Never paste a token or key into an AI chat.

Full guide: [docs/vault-guide.md](https://github.com/<owner>/<project-name>/blob/main/docs/vault-guide.md).

| Folder | What it's for |
|---|---|
| `skills/` | Instructions for every AI. Only you edit these |
| `notes/` | Knowledge every AI can look up |
| `inbox/` | New notes added by AI apps you allowed to write |
| `private/` | Never served to an AI |

Everything in `skills/` and `notes/` here is a fake example. Replace it with your own.

Also included:

| File | What it does |
|---|---|
| `.github/workflows/skills-index.yml` | Rebuilds `skills/_index.json` when `skills/` changes. Don't edit the index by hand |
| `.github/workflows/secret-scan.yml` | Scans every push (and the full history daily) for leaked keys with a pinned, checksum-verified gitleaks |
| `.pre-commit-config.yaml`, `.gitleaks.toml` | The local secret check that runs before every commit |
| `.github/scripts/` | The index builder (no dependencies) and its tests (`node --test .github/scripts/build-skills-index.test.mjs`) |

Every `.md` file directly in `skills/` is a skill and needs front matter with `name` (same as the file name) and a one-line `description`.
