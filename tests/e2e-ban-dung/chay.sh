#!/usr/bin/env bash
# Builds the app and runs the browser tests that need a production build (playwright.ban-dung.config.ts), on this lane's
# Postgres (DB_LANE, DB_PORT; `make db-up` first). Arguments go to Playwright.
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/../.."
: "${DB_PORT:?DB_PORT of this lane}"
# An address in this shell would be used in place of the scratch database; the code outbox is refused by a build.
unset DATABASE_URL MIGRATE_DATABASE_URL LOGIN_CODE_OUTBOX NEXT_DIST_DIR NEXT_TSCONFIG
export NEXT_TELEMETRY_DISABLED=1
# The mark keeps Next.js from reading this machine's own .env files into the build.
NODE_ENV=production APP_ENV=staging __NEXT_PROCESSED_ENV=true npm run build
npx playwright test -c playwright.ban-dung.config.ts "$@"
