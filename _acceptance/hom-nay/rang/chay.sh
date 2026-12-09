#!/usr/bin/env bash
# Commands of the record hom-nay (row 14), one per eval group, run from the repository root. Database cases use lane L's
# Postgres (batch studio): DB_LANE=l, DB_PORT=5585 unless the caller sets them. Groups are added as the plan's tasks land.
# Usage: bash _acceptance/hom-nay/rang/chay.sh <luat|db|unit>
set -euo pipefail
cd "$(dirname "$0")/../../.."
export DB_LANE="${DB_LANE:-l}" DB_PORT="${DB_PORT:-5585}"

case "${1:-}" in
  luat) npx vitest run tests/hom-nay-luat.test.ts --coverage.enabled=false --reporter=verbose ;;
  db) npx vitest run -c vitest.db.config.ts tests/db/hom-nay.db.test.ts --reporter=verbose ;;
  unit) npx vitest run tests/hom-nay-ngan.test.tsx --coverage.enabled=false --reporter=verbose ;;
  *) echo "chay.sh: unknown group '${1:-}'" >&2; exit 2 ;;
esac
