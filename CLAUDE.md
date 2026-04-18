# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm install        # Install dependencies
npm run dev:all    # Start both frontend (port 3000) and backend (port 3001) together
npm run dev        # Frontend only (Vite)
npm run server     # Backend only (Express + SQLite)
npm run build      # Build production bundle to build/
```

No test or lint scripts are configured.

## Architecture

Full-stack game: React frontend (`src/`) + Express backend (`server/`).

**Auth flow:** On load, `App.tsx` checks `localStorage` for a JWT and validates it via `GET /api/auth/me`. If invalid/missing, a login/register form is shown. After login, the JWT is stored in `localStorage` and the game initializes. The backend runs on port 3001; Vite dev server proxies are not configured — API calls use relative paths (e.g. `/api/auth/login`), which only works when both servers are on the same host. CORS is set to allow `localhost:3000` only.

**Backend:** `server/index.js` is a minimal Express app. `server/db.js` initializes a SQLite database (`server/game.db`) with a `users` table via `better-sqlite3`. Auth routes live in `server/routes/auth.js`; JWT verification middleware is in `server/middleware/auth.js`. The JWT secret is hardcoded in `server/routes/auth.js` as `treasure-game-secret-key-2024`.

**API endpoints:**
- `POST /api/auth/register` — create account, returns `{ token, username }`
- `POST /api/auth/login` — authenticate, returns `{ token, username }`
- `GET /api/auth/me` — validate token (requires `Authorization: Bearer <token>` header), returns `{ username }`

**Game state:** Managed entirely in `App.tsx` via `useState` — `boxes[]` (id, isOpen, hasTreasure), `score`, `gameEnded`, and auth state (`user`, `isGuest`). No external state library. Game logic runs client-side only; scores are not persisted to the backend. On each new game, one of three boxes is randomly assigned `hasTreasure: true`. Opening a treasure box plays `chest_open.mp3` (+$100); opening a skeleton box plays `chest_open_with_evil_laugh.mp3` (-$50). The game ends when the treasure box is opened or all boxes are opened.

**Animations:** Uses the `motion` library (Framer Motion fork) for 3D chest flip (`rotateY`), scale, bounce, and fade transitions.

**UI components:** `src/components/ui/` contains 40+ Radix UI + Tailwind components (generated). Only `button.tsx` is used by the game. `src/components/figma/ImageWithFallback.tsx` is a small error-handling image wrapper.

**Styling:** Tailwind utility classes in `src/index.css` (large generated file), design tokens and CSS variables (colors, dark mode, spacing, radius) in `src/styles/globals.css`. Path alias `@` maps to `src/`.

**Assets:** Game images in `src/assets/` (`treasure_closed.png`, `treasure_opened.png`, `treasure_opened_skeleton.png`, `key.png` used as cursor on hover). Audio in `src/audios/`.
