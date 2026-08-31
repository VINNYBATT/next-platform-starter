#!/bin/sh
# Vercel build entrypoint (package.json "vercel-build" script — Vercel runs
# this instead of "build" automatically, if present).
#
# Runs `prisma db push` before `next build` ONLY when DATABASE_URL is set,
# so:
#   - Before a database is connected, the build behaves exactly like plain
#     `next build` (nothing breaks).
#   - Once DATABASE_URL is added in Vercel's project settings, the very
#     next deploy syncs the schema automatically — no separate migration
#     step to run by hand.
#
# `db push` (not `migrate deploy`) is used deliberately: there is no
# committed migration history yet at this stage. Once the schema
# stabilizes, switch to `prisma migrate dev` locally to generate real
# migrations, commit them, and swap this to `prisma migrate deploy`.
set -e

if [ -n "$DATABASE_URL" ]; then
  echo "DATABASE_URL is set — syncing Prisma schema with 'prisma db push'..."
  npx prisma db push --skip-generate
else
  echo "DATABASE_URL is not set — skipping 'prisma db push'. Auth routes will report DATABASE_NOT_CONFIGURED until it is."
fi

next build
