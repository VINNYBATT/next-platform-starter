# OtherSideBet — Architecture & Build Status

This document exists for the same reason the product itself insists on labeling `DEMO DATA`
and `DATA SOURCE NOT CONFIGURED` instead of quietly filling gaps: **never claim more than is
actually there.** What follows is a plain account of what is implemented and working, what is
scaffolded but not wired to a real backend, and what has not been started.

The master spec for this product describes ~50 sections and 17 phases — essentially a
multi-quarter platform. This build is the **foundation**: a real, running, tested application
with the full quantitative core, the full data model, the provider abstraction, and the primary
user-facing flows working end to end against clearly-labeled synthetic data. It is not a mockup
— every number on every page is computed by the engines in `/engines`, not hardcoded.

## Product principles, enforced in code (not just copy)

These are the rules the whole system is built around, and where they live:

- **Never guarantee profit, never fabricate an edge.** `engines/ev.ts`'s `classifyEdge()`
  refuses to return `POSITIVE_EDGE` unless confidence is above `LOW` — a favorable-looking
  number from a thin/unreliable sample is classified `NO_EDGE`.
- **NO PLAY is a valid, successful outcome.** `engines/strategyEngine.ts` always includes a
  `NO PLAY` path in its output, and ranks it first whenever no candidate clears Risk Guard or
  every candidate's ruin risk exceeds its chance of reaching the target.
- **Confidence can't be gamed by a small favorable sample.** `engines/confidence.ts` hard-caps
  confidence at `LOW` for insufficient sample sizes or unverified sources, regardless of how
  good the observed numbers look. See `tests/engines/confidence.test.ts`.
- **Theoretical / Observed / Estimated RTP are never conflated.** `engines/rtp.ts` returns all
  three as distinct fields; the UI (`app/strategy-lab/[gameId]`, `app/casino/[gameId]`) labels
  them separately and never implies a higher stake implies a higher RTP.
- **Streaks are not treated as predictive.** `engines/statistics.ts`'s `runsTest()` is a real
  Wald–Wolfowitz test; the game page runs it against the (synthetic) round history and reports
  "Predictive signal: NOT DETECTED" honestly when that's what the math says.
- **Every generated strategy is checked against the user's limits, never loosened to fit.**
  `engines/riskGuard.ts`'s `evaluateRiskGuard()` rejects strategies outright rather than
  adjusting them; `services/planner.service.ts` and the Risk Guard page both surface rejections
  with their reason.
- **Simulations are never presented as predictions.** Every Monte Carlo result
  (`engines/montecarlo.ts`) is rendered behind a `SIMULATION — NOT A GUARANTEE` badge.
- **No live data is fabricated.** `providers/types.ts`'s `getLiveRounds()` returns the
  `NOT_SUPPORTED` sentinel until a real streaming source is connected; the Live page renders
  "Data is outdated. Live analysis temporarily unavailable." instead of inventing numbers.
- **Synthetic data is always labeled.** Every record from `providers/dev/*` carries
  `isSimulated: true`; the `Game`/`GameRound` Prisma models carry the same flag so it can never
  silently mix into production analytics later.

## What's real and working right now

- **Quant core** (`/engines`): mean/median/variance/percentiles, confidence intervals (normal
  + Wilson score), sample-size tiering, MAD-based robust anomaly detection, runs test,
  autocorrelation, CUSUM change-point heuristic, chi-square goodness-of-fit (own incomplete
  gamma function implementation, not a library) — all in `statistics.ts`. RTP engine, EV engine
  (implied probability / fair odds / EV comparison), gambler's-ruin risk-of-ruin, max drawdown,
  a seeded deterministic Monte Carlo session simulator with a disclosed round-outcome model, a
  shared confidence scorer, Risk Guard, and the multi-path Other Side Strategy Engine. **55+
  unit tests** in `/tests` cover all of it, including two real bugs the tests/manual smoke
  testing caught and fixed during this build (a `ReferenceError` in the confidence scorer, and
  a payout-distribution mean bug in the dev provider that was silently inflating observed RTP
  ~20% above theoretical).
- **Provider abstraction** (`/providers`): `CasinoDataProvider` / `SportsDataProvider` /
  `PublicDataProvider` interfaces, a `NOT_SUPPORTED` sentinel instead of fabricated data, and a
  fully working `DevCasinoProvider` with 7 seed games (Sweet Bonanza, Gates of Olympus, Sugar
  Rush, Big Bass Bonanza, Aviator, Lightning Roulette, European Blackjack) and deterministic
  synthetic round generation.
- **Data model** (`prisma/schema.prisma`): every table from the spec — users, subscriptions,
  operators, casino_providers, games, game_versions, game_rules, game_rounds, game_features,
  feature_purchases, data_sources, data_snapshots, models, model_versions, signals,
  signal_results, strategies, strategy_runs, simulations, risk_profiles, user_sessions,
  responsible_gambling_events, audit_logs — with the indexes their access patterns need.
  `game_rounds` is annotated for range-partitioning by `occurredAt` once real round-level data
  arrives (Prisma doesn't manage native partition DDL, so that's a raw-SQL migration away).
- **Pages, all rendering real computed data**: Dashboard, Casino Scanner (with the "no
  suitable opportunity" callout), Game page (RTP + runs test + strategy comparison + "why /
  what could make this wrong"), Strategy Lab (index + per-game), Play Planner (multi-path,
  NO PLAY, Risk Guard rejections, stop conditions), Session Simulator (Monte Carlo, labeled),
  Risk Guard (approve/reject explorer), Live (honest not-configured state), Learn, History and
  Admin (honest empty states — see below), Login/Register/Profile.
- **API routes**: `/api/planner`, `/api/scanner`, `/api/strategy-lab`, `/api/simulate`,
  `/api/health`, `/api/auth/{register,login,logout}` — all Zod-validated.
- **Auth**: bcrypt password hashing, signed short-lived JWT session cookies
  (httpOnly/secure/SameSite=Lax), route protection in `proxy.ts` (Next's middleware, renamed
  per the Next 16 convention) for `/admin` (role-gated) and `/profile`. Needs a live
  `DATABASE_URL` to actually persist users — without one, `/api/auth/register` and `/login`
  return a `503 DATABASE_NOT_CONFIGURED` rather than a confusing 500.
- **Design system** (`/components/ui`): Button, Card, Input/Select/Label, Badge (+ domain
  badges: Confidence/DataQuality/DemoData/NotConfigured/NoEdge/Edge), Progress, Skeleton,
  EmptyState/ErrorState, Tabs, Table, Tooltip, Modal (doubles as Drawer/BottomSheet via a
  `variant` prop), Toast. Deliberately not casino-themed (§27) — dark graphite/navy ground, one
  cool accent, amber reserved strictly for caution states.
- **Responsive nav**: a real desktop sidebar and a distinct 5-item mobile bottom tab bar with a
  "More" sheet for secondary items — not a shrunk sidebar.
- **i18n / currency / jurisdiction scaffolds**: `lib/i18n.ts` (en/pt/es dictionaries),
  `lib/currency.ts` (minor-unit `Money` type across USD/BRL/EUR/GBP/ARS, refuses to combine
  different currencies), `lib/jurisdiction.ts` (per-country feature flags and RG requirements,
  seeded for BR/US/GB).
- **Security baseline**: security headers in `proxy.ts`, no secrets in client code, `.env.example`
  with everything documented, Zod validation on every API input.

## What's scaffolded (real interface, no live backend behind it)

- **Billing** (`lib/billing.ts`): a `BillingProvider` interface and a `NotConfiguredBillingProvider`
  that fails loudly (`BILLING_PROVIDER_NOT_CONFIGURED`) instead of pretending checkout works.
  No Stripe (or other) integration is wired.
- **Sports module** (`providers/NotConfiguredProviders.ts`): interface present, always reports
  `NOT_CONFIGURED` — sports was intentionally kept out of the MVP surface per the spec.
- **Live casino pipeline**: the intended shape (live data → normalization → validation →
  statistics → risk → strategy → re-evaluation) is reflected in the provider interface
  (`getLiveRounds`) and the Live page's honest empty state, but no streaming source, WebSocket/SSE
  layer, or normalization pipeline is implemented yet.
- **Admin Intelligence Center**: shows real provider health, but Operator Coverage, Model
  Performance, Responsible Gambling stats and Audit Logs render honest "nothing recorded yet"
  states rather than fabricated dashboards, because nothing is persisted without a live DB.
- **Model/signal history tracking**: the `Signal`/`SignalResult` tables exist and services are
  structured to write to them, but Play Planner/Strategy Lab runs are not yet persisted — the
  History page says so rather than showing fake history.
- **Capacitor**: `capacitor.config.ts` reserves the shape; not installed or wired into the build.
  The reason this is low-risk to defer: business logic already lives outside React components.

## Explicitly not started

Licensed operator/provider API integrations (Blaze, bet365, Pragmatic Play's official feed,
etc. — §16/§17/§18 require never bypassing auth/CAPTCHA/rate limits, so these need real
commercial agreements, not code), a full i18n framework (next-intl or similar) beyond the
dictionary scaffold, Redis-backed caching/session infra (`REDIS_URL` documented, unused),
end-to-end tests (Playwright), and native Capacitor iOS/Android packaging.

## Mobile / Capacitor readiness

Every calculation lives in `/engines` (pure TS, zero React/Next imports). `/providers` and
`/services` are the same. The only genuinely web-specific code is in `/app` (routing/rendering)
and the Next API routes. That split is what makes "package for iOS/Android without rewriting
core logic" plausible later: a Capacitor shell would reuse `/engines`, `/providers`, `/services`,
`/types` and most of `/components/ui` unchanged, and would only need to replace the Next
routing/data-fetching layer.

## Running it

See [README.md](./README.md). Short version: `npm install && npm run dev` works immediately
against the labeled synthetic data provider; a real `DATABASE_URL` is only needed for auth and
persistence.
