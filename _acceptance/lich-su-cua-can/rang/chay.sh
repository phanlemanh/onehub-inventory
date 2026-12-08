#!/usr/bin/env bash
# Commands of the record lich-su-cua-can (row 3c), one per eval group, run from the repository root. Database cases use
# lane L's Postgres (batch studio, rule 5): DB_LANE=l, DB_PORT=5585 unless the caller sets them.
# Usage: bash _acceptance/lich-su-cua-can/rang/chay.sh <db|cach-ly|unit|e2e-db|E7-ui>
set -euo pipefail
cd "$(dirname "$0")/../../.."
export DB_LANE="${DB_LANE:-l}" DB_PORT="${DB_PORT:-5585}"

case "${1:-}" in
  db) npx vitest run -c vitest.db.config.ts tests/db/lich-su-cua-can.db.test.ts --reporter=verbose ;;
  # A grading round may run this group several times at once: each run keeps its own scratch databases.
  cach-ly) CACH_LY_NHAN="c$$" bash db/scripts/cach-ly.sh ;;
  unit) npx vitest run src/modules/listings/events.test.ts src/modules/listings/ui/record-parts/history.test.tsx \
          --coverage.enabled=false --reporter=verbose ;;
  e2e-db) npx playwright test -c playwright.db.config.ts tests/e2e-db/lich-su-cua-can.spec.ts --reporter=list ;;
  # The four frames of the ui-check E7-ui (evidence/E7-*.png), behind the record's capture flag.
  E7-ui) LICH_SU_ANH=1 npx playwright test -c playwright.db.config.ts tests/e2e-db/lich-su-cua-can.spec.ts -g "e7-anh" --reporter=list ;;
  *) echo "chay.sh: unknown group '${1:-}'" >&2; exit 2 ;;
esac
