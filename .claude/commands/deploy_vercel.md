# Deploy to Vercel

Deploy the Treasure Box Game to Vercel (frontend + serverless API).

## Prerequisites

- Vercel CLI installed: `npm i -g vercel`
- Logged in: `vercel login`

## Architecture on Vercel

| Layer | Local | Vercel |
|-------|-------|--------|
| Frontend | Vite dev server (port 3000) | Static build from `build/` |
| Backend | Express + SQLite (port 3001) | Serverless functions in `api/auth/` |
| Database | `server/game.db` (SQLite) | In-memory Map (resets on cold start) |

> **Note:** Because Vercel has no persistent filesystem, user accounts use in-memory storage and reset when the serverless instance restarts. The game itself (score, boxes) is entirely client-side and always works.

## Steps

```bash
# 1. Build and deploy (first time — interactive)
cd /path/to/project
vercel

# 2. Subsequent deployments
vercel --prod

# 3. Deploy with environment variable for JWT secret
vercel --prod -e JWT_SECRET=your-secret-here
```

## Files added for Vercel

- `vercel.json` — build config, output dir, URL rewrites
- `api/auth/register.js` — POST /api/auth/register
- `api/auth/login.js`    — POST /api/auth/login
- `api/auth/me.js`       — GET  /api/auth/me

## Invoke this command

```
/deploy_vercel
```

Claude will run `vercel --prod` in the project directory and return the deployment URL.
