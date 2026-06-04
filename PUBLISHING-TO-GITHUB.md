# Putting this on GitHub

A step-by-step for getting this project into a public (or private) GitHub repo. Assumes you have [Git installed](https://git-scm.com/downloads).

## 1. Double-check secrets are ignored

Before anything, confirm your real keys won't be uploaded. This repo ships a `.gitignore` that already excludes `.env`. Verify:

```bash
git status --ignored        # .env should appear under "Ignored files"
```

Only `.env.example` (with placeholder values) should ever be committed.

## 2. Create the local repository

From the project folder:

```bash
git init
git add .
git commit -m "Initial commit: Clipdate"
```

## 3. Create the repo on GitHub

**Option A — GitHub website (simplest):**

1. Go to [github.com/new](https://github.com/new).
2. Name it (e.g. `clipdate`), add a short description, choose **Public** or **Private**.
3. **Do not** initialize with a README/.gitignore/license — you already have them.
4. Click **Create repository**.

**Option B — GitHub CLI** (if you have [`gh`](https://cli.github.com/) installed):

```bash
gh repo create clipdate --public --source=. --remote=origin --push
```

If you used Option B, you're done — skip to step 5.

## 4. Connect and push

Copy the commands GitHub shows you, or:

```bash
git remote add origin https://github.com/navidak123/clipdate.git
git branch -M main
git push -u origin main
```

If prompted for a password, use a **Personal Access Token** (GitHub no longer accepts your account password): [github.com/settings/tokens](https://github.com/settings/tokens) → generate a token with `repo` scope → paste it as the password.

## 5. Make it look good

- Add a real screenshot at `docs/demo.png` so the README image renders.
- Add **Topics** on the repo page: `calendar`, `nextjs`, `ai`, `google-calendar`, `outlook`, `ics`.
- Turn on **Issues** and **Discussions** under Settings if you want contributions.
- The included `LICENSE` (MIT) makes it officially open source.

## 6. Future changes

```bash
git add .
git commit -m "Describe what changed"
git push
```

## If you accidentally committed `.env`

```bash
git rm --cached .env
git commit -m "Remove .env from tracking"
git push
```
Then **rotate those keys** (Google, Azure, Anthropic) — once a secret has been pushed, treat it as compromised.
