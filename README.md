## Intervals Plan Builder (personal web app)

Generate **original** training plans inspired by training principles (not copied schedules) and sync them to **Intervals.icu**.

### What this app does
- **Wizard + preview** for generating plans by race type, peak mileage, aggressiveness, and HR/pace targets
- **OAuth connect** to Intervals.icu (store tokens encrypted in local SQLite)
- **Sync to Intervals** as structured WORKOUT events (`show_on_ctl_line=true`)
- **Idempotent** event creation using `external_id` so re-syncing won’t duplicate (unless you choose replace)

### Important (IP/legality)
This app does **not** include or redistribute copyrighted schedules (e.g., book tables). It generates new schedules based on configurable rules.

## Getting started

### Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

### Configure environment variables

Copy `env.example` to your own env file and fill it in:

```bash
cp env.example .env.local
```

Required:
- `APP_BASE_URL` (usually `http://localhost:3000`)
- `TOKEN_ENCRYPTION_KEY_BASE64` (32-byte key, base64)
- Intervals OAuth vars (`INTERVALS_OAUTH_CLIENT_ID`, `INTERVALS_OAUTH_CLIENT_SECRET`, endpoints)

Note: OAuth endpoint URLs may differ depending on how Intervals exposes OAuth for your client registration.

### Tests

```bash
npm test
```

## Project layout

- `src/lib/planEngine/*`: rule-based generator (styles + volume progression)
- `src/app/api/plan/generate`: server API to generate a plan JSON
- `src/app/api/oauth/*`: OAuth connect and status
- `src/app/api/intervals/*`: sync + safe delete-range endpoint

## Deploy
This is a standard Next.js app; you can deploy it anywhere that supports Node (Vercel, Fly, Render, etc.).
