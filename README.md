# one-vault-mcp vault template

A starting vault for [one-vault-mcp](https://github.com/kevincylee1127/one-vault-mcp): one memory for every AI.

**Use this template → Create a new repository → choose Private.** Never make your vault public.

> **No "Use this template" button?** The button only appears when this repo is marked as a template. If you maintain this template or a fork of it: **Settings → General →** tick **Template repository**.

> **Before you connect any AI:** turn on secret scanning. GitHub doesn't scan private repos for leaked keys on the Free plan. Run `pre-commit install` and `gitleaks git -v --redact`. Five minutes: [Protect your secrets](https://github.com/kevincylee1127/one-vault-mcp/blob/main/docs/vault-guide.md#protect-your-secrets).

## First steps

1. Create your vault from this template, as **Private**.
2. Turn on secret scanning (see the box above).
3. Set up the server: [setup.md](https://github.com/kevincylee1127/one-vault-mcp/blob/main/docs/setup.md). New to this? Follow the step-by-step guide you can do with an AI assistant such as Claude Code or ChatGPT: [ai-assisted-setup.md](https://github.com/kevincylee1127/one-vault-mcp/blob/main/docs/ai-assisted-setup.md). In short: deploy the Worker, find your numeric GitHub user ID, create the OAuth App (callback URLs `/callback` **and** `/admin/callback`), create a read-only token for this repo, set every setting, then connect Claude Code.
4. Test it through the server (tell your AI to use only the vault tools, not local files): `list_skills` shows the 2 example skills; searching for `fake` finds `notes/example-note.md`; reading `private/README.md` is refused.
5. Replace the fake examples with your own notes and skills.

Never paste a token or key into an AI chat.

Full guide: [docs/vault-guide.md](https://github.com/kevincylee1127/one-vault-mcp/blob/main/docs/vault-guide.md).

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

## License

[MIT](LICENSE). Copyright (c) 2026 Kevin Lee. Your own notes in a vault made from this template are yours; the license covers only the template files.
