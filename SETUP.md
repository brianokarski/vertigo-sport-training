# Setup Guide

Quick start for a new machine. Architecture, features and env var reference are in [README.md](README.md).

## 1. Clone + install

```bash
git clone https://github.com/brianokarski/vertigo-sport-training.git
cd vertigo-sport-training
npm install
```

## 2. Environment

```bash
cp env.example .env.local
```

Copy real values from Vercel → Project → Settings → Environment Variables:
https://vercel.com/brian-okarskis-projects/vertigo-sport-training/settings/environment-variables

Or pull them with the Vercel CLI: `vercel env pull .env.local`.

The site's generator runs without any env vars; VertigoMCP needs the Intervals.icu, Dropbox and `MCP_SHARED_SECRET` values.

## 3. Run + test

```bash
npm run dev     # http://localhost:3000
npm test        # vitest
npx next build  # catches type errors Vercel would
```

## 4. Deploy

Push to `main` → Vercel auto-deploys to **www.vertigorunning.com** (also `vertigo-sport-training.vercel.app`).

### Git config (critical)

```bash
git config --global user.name "Brian Okarski"
git config --global user.email "studio@brianokarski.com"
```

The commit email must match the GitHub account or Vercel won't auto-deploy. Auth via GitHub CLI: `gh auth login`.

## 5. Connect VertigoMCP to Claude

- **Owner:** Claude → Settings → Connectors → Add custom connector →
  `https://www.vertigorunning.com/api/mcp?mcp_secret=<MCP_SHARED_SECRET>` (URL-encode the secret if it has special characters).
- **Friends:** send them to https://www.vertigorunning.com/connect.

Smoke test the server:

```bash
curl -s -X POST https://www.vertigorunning.com/api/mcp \
  -H "Authorization: Bearer $MCP_SHARED_SECRET" \
  -H 'content-type: application/json' -H 'accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
```

## Troubleshooting

- **Vercel not deploying** — check the commit author email (see Git config).
- **`Cannot find module '@rollup/rollup-darwin-arm64'` / `lightningcss.darwin-arm64.node`** — optional native deps were skipped on install. `npm i --no-save @rollup/rollup-darwin-arm64 lightningcss-darwin-arm64` (match the versions in `node_modules`), then `rm -rf .next`.
- **Port 3000 in use** — `npm run dev -- -p 3001`.
- **"Failed to generate plan"** — check the browser network tab; `/api/plan/generate` returns the Zod validation error.
- **Workout imported wrong in Intervals.icu** — re-read `knowledge/intervals-syntax/SYNTAX.md`: `m` means minutes, use `km`/`mi` for distance, no parentheses in step lines.
