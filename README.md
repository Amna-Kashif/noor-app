# Noor — Ramadan companion (web + mobile, shared backend)

A local-first Ramadan app: prayer times, Quran reader with audio, fasting tracker, planner, tasbeeh,
zakat calculator, Ramadan calendar and Qibla — synced through one backend (Next.js + Neon PostgreSQL).

> **Status: milestone 1 of the full plan.** The web app, database, auth and sync engine are built and
> tested. The Flutter app and several modules are **not built yet** — see
> [docs/STATUS.md](docs/STATUS.md) for an honest, itemised list. Nothing is claimed to work that was not run.

```
ramadan-ecosystem/
  apps/web/          Next.js 16 (App Router) · TypeScript · Tailwind v4 · Motion · Drizzle · Better Auth
  apps/mobile/       (Flutter — planned; contract in docs/MOBILE.md)
  docs/              STATUS · ARCHITECTURE · API · SECURITY · DEPLOYMENT · MOBILE · RESEARCH
```

**Year-round learning & growth (round 5):** passage-wise Tafseer, 99 Names, prophets learning, Islamic calendar and
monthly guidance, daily goals, My Journey, memorization (spaced repetition), quizzes, global search, onboarding and a real
English / Roman Urdu language switch — see [docs/STATUS.md](docs/STATUS.md), [docs/I18N.md](docs/I18N.md) and
[docs/SOURCES.md](docs/SOURCES.md) (sources, licences, what is not included).

## Run it locally (no accounts needed)

```powershell
cd apps/web
npm install
npm run dev          # http://localhost:3000
```

With no `DATABASE_URL`, development uses an embedded Postgres (PGlite in `.data/pglite`) running the
**same migration files** as production, so everything works offline on a laptop.
`.env.local` needs only `BETTER_AUTH_SECRET` (copy `.env.example`).

## Commands (in `apps/web`)

| Command | What it does |
|---|---|
| `npm run dev` | dev server |
| `npm run build` / `npm start` | production build / serve |
| `npm test` | 263 tests: calculations, Hijri date engine, occasions, sync engine against real migrations (incl. data ownership), i18n, content integrity, habits, tafseer passages |
| `npm run db:generate` | generate a migration from `src/db/schema.ts` |
| `npm run db:migrate` | apply migrations to `DATABASE_URL` (Neon) |
| `npx tsc --noEmit`, `npm run lint` | type check, lint |

See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for Vercel + Neon.
