#!/usr/bin/env bash
# Commands of the record hom-nay (row 14), one per eval group, run from the repository root. Database cases use lane L's
# Postgres (batch studio): DB_LANE=l, DB_PORT=5585 unless the caller sets them. Groups are added as the plan's tasks land.
# Usage: bash _acceptance/hom-nay/rang/chay.sh <luat|db|unit|pha-thu> [vitest arguments, e.g. -t <case>]
set -euo pipefail
cd "$(dirname "$0")/../../.."
export DB_LANE="${DB_LANE:-l}" DB_PORT="${DB_PORT:-5585}"

group="${1:-}"
[ "$#" -gt 0 ] && shift
UNIT=(tests/hom-nay-ngan.test.tsx tests/hom-nay-dong-ket-qua.test.tsx tests/hom-nay-ho-trang.test.ts)

case "$group" in
  luat) npx vitest run tests/hom-nay-luat.test.ts --coverage.enabled=false --reporter=verbose "$@" ;;
  db) npx vitest run -c vitest.db.config.ts tests/db/hom-nay.db.test.ts --reporter=verbose "$@" ;;
  unit) npx vitest run "${UNIT[@]}" --coverage.enabled=false --reporter=verbose "$@" ;;
  pha-thu) node _acceptance/hom-nay/rang/pha-thu.mjs "$@" ;;
  *) echo "chay.sh: unknown group '$group'" >&2; exit 2 ;;
esac
