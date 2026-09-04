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

## Related

- **[ianseo-results-api](https://github.com/justnotherdev/ianseo-results-api)** — the Fastify API that fetches and parses IANSEO data
