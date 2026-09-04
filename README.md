# ArrowLive

Mobile-first archery competition tracker. Follows live IANSEO tournaments — qualification leaderboards, brackets, arrow-by-arrow detail, and live shooting progress.

## What it does

- Browse and search IANSEO tournaments
- View qualification results by event category (Recurve, Compound, Barebow, etc.)
- Live badge + per-archer arrow progress when a competition is actively shooting
- Athlete detail view with arrow target visualization and score breakdown
- Elimination bracket viewer
- Persists selected tournament across reloads

**Live:** https://arrowlive.vercel.app

## Stack

| Layer | Tech | Hosted on |
|---|---|---|
| Frontend | Next.js 15 (App Router), TypeScript, Tailwind CSS v4 | Vercel |
| API | [ianseo-results-api](https://github.com/justnotherdev/ianseo-results-api) — Node.js / Fastify | Render |
| Data source | [IANSEO](https://www.ianseo.net) JSON endpoints | — |

## Local development

Requires the [ianseo-results-api](https://github.com/justnotherdev/ianseo-results-api) running locally on port 8080.

```bash
# clone and install
git clone https://github.com/justnotherdev/arrowlive.git
cd arrowlive
pnpm install

# start dev server (expects API at http://localhost:8080)
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment variables

| Variable | Default | Description |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | `http://localhost:8080` | Base URL for the results API |

## Project structure

```
src/
  app/                  Next.js routes
  components/
    dashboard/          Desktop layout widgets
    mobile/             Mobile-first views (qualification, brackets, etc.)
    shared/             Shared primitives (ArrowTarget, TournamentEmblem)
    layout/             TopNav, Sidebar, BottomTabBar
  types/                API response types
  lib/                  API client helpers
```

## Known improvements

- **Athlete detail view layout (height chain)** — the bottom metric grid (D1/D2/Average/10×X) is clipped on mobile. Root cause: `main` in `layout.tsx` was `display: block`, breaking the `flex-1` height chain so the detail view overflowed by ~106px. Fix applied: `main` is now `flex flex-col min-h-0`. If clipping persists on specific devices, the proper long-term fix is propagating `flex-1 min-h-0` cleanly through the chain so the arrow target shrinks to give the grid room.
- **Custom domain** — `arrowlive.justanotherdev.com` not yet configured on Vercel.

## Related

- **[ianseo-results-api](https://github.com/justnotherdev/ianseo-results-api)** — the Fastify API that fetches and parses IANSEO data
