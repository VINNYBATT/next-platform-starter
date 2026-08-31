# OtherSideBet

**See the game from the other side.**
_Know their edge. Protect yours._

OtherSideBet is a casino intelligence and bankroll risk-analytics platform. It helps people
understand RTP and house edge, compare games and strategies, simulate outcomes, and protect
their bankroll — and it is built to say **NO PLAY — insufficient mathematical edge** whenever
that is the honest answer.

> Betting is not investing. No strategy can guarantee profit. OtherSideBet never claims
> certainty and never fabricates an edge — see [ARCHITECTURE.md](./ARCHITECTURE.md) for how
> that principle is enforced in code, and what is real vs. scaffolded in this build.

## Stack

Next.js (App Router) · React · TypeScript · Tailwind CSS v4 · PostgreSQL + Prisma · Zod ·
Vitest. Architected web-first but web+mobile from day one — see
[§ Mobile / Capacitor readiness](./ARCHITECTURE.md#mobile--capacitor-readiness).

## Getting started

```bash
npm install
cp .env.example .env.local   # fill in AUTH_SECRET at minimum
npm run dev
```

The app runs fully without a database: the dashboard, Casino Scanner, Play Planner, Strategy
Lab, Session Simulator and Risk Guard all work against a clearly-labeled synthetic data
provider (`DEMO DATA` badges throughout). Auth (`/login`, `/register`) and the Prisma-backed
tables need a real `DATABASE_URL`:

```bash
# once DATABASE_URL points at a real Postgres instance
npm run prisma:generate
npm run prisma:migrate
```

## Scripts

| Command                 | Purpose                                   |
| ------------------------ | ------------------------------------------ |
| `npm run dev`            | Start the dev server                       |
| `npm run build`          | Production build                           |
| `npm run typecheck`      | `tsc --noEmit`                              |
| `npm test`               | Run the Vitest suite (engines/providers/lib) |
| `npm run prisma:studio`  | Browse the database (once configured)       |

## Project layout

```
app/            Routes (App Router) — thin: fetch via services/providers, render UI
components/     Design system (ui/), navigation, brand, responsible-gambling copy
engines/        Pure quant core: statistics, RTP, EV, risk of ruin, Monte Carlo,
                confidence scoring, the Other Side Strategy Engine, Risk Guard
providers/      CasinoDataProvider / SportsDataProvider / PublicDataProvider
                abstraction + the labeled dev/synthetic implementation
services/       Glue between providers + engines for each feature (planner, scanner, ...)
types/          Shared domain types
lib/            Framework-adjacent utilities: auth, currency, i18n, jurisdiction, billing
prisma/         Full data model (schema.prisma)
tests/          Vitest suite
```

`engines/`, `providers/`, and `services/` contain zero React/Next imports on purpose — this is
what makes the quant core portable to a future Capacitor mobile shell without a rewrite.

See **[ARCHITECTURE.md](./ARCHITECTURE.md)** for the full design rationale, what's implemented
vs. scaffolded, and the responsible-gambling and data-honesty rules enforced throughout.
