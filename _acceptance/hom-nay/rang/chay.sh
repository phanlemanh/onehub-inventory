#!/usr/bin/env bash
# Commands of the record hom-nay (row 14), one per eval group, run from the repository root. Database cases use lane L's
# Postgres (batch studio): DB_LANE=l, DB_PORT=5585 unless the caller sets them. Groups are added as the plan's tasks land.
# Usage: bash _acceptance/hom-nay/rang/chay.sh <luat|db|unit|e2e|axe|e2e-db|cach-ly|pha-thu> [arguments, e.g. -t <case>]
# Browser groups run on the sample company (no database) and read -t <case> as Playwright's -g <case>.
set -euo pipefail
cd "$(dirname "$0")/../../.."
export DB_LANE="${DB_LANE:-l}" DB_PORT="${DB_PORT:-5585}"

group="${1:-}"
[ "$#" -gt 0 ] && shift
UNIT=(tests/hom-nay-ngan.test.tsx tests/hom-nay-dong-ket-qua.test.tsx tests/hom-nay-ho-trang.test.ts tests/hom-nay-man.test.tsx tests/hom-nay-khe-day.test.tsx tests/hom-nay-goi.test.tsx)

# Playwright on the sample company, four widths; -t <case> becomes -g <case>.
pw() {
  local args=()
  while [ "$#" -gt 0 ]; do
    if [ "$1" = "-t" ]; then args+=(-g "$2"); shift 2; else args+=("$1"); shift; fi
  done
  DATABASE_URL=" " npx playwright test tests/e2e/hom-nay.spec.ts "${args[@]}" \
    --project=360 --project=414 --project=1024 --project=1440 --workers=2 --reporter=list
}

case "$group" in
  luat) npx vitest run tests/hom-nay-luat.test.ts --coverage.enabled=false --reporter=verbose "$@" ;;
  db) npx vitest run -c vitest.db.config.ts tests/db/hom-nay.db.test.ts --reporter=verbose "$@" ;;
  unit) npx vitest run "${UNIT[@]}" --coverage.enabled=false --reporter=verbose "$@" ;;
  e2e) pw --grep-invert axe "$@" ;;
  axe) pw -g axe "$@" ;;
  # Signed in on the lane's Postgres (E7, Task 6; Task 8 adds its cases): the phone widths; -t <case> becomes -g <case>.
  e2e-db) args=(); while [ "$#" -gt 0 ]; do if [ "$1" = "-t" ]; then args+=(-g "$2"); shift 2; else args+=("$1"); shift; fi; done
    npx playwright test -c playwright.db.config.ts tests/e2e-db/hom-nay.spec.ts --project=360 --project=414 --project=1440 \
      --workers=1 --reporter=list "${args[@]}" ;;
  # The company isolation suite on the lane's Postgres (case 38, migration 031); -t is not read.
  cach-ly) CACH_LY_NHAN="l$$" bash db/scripts/cach-ly.sh ;;
  pha-thu) node _acceptance/hom-nay/rang/pha-thu.mjs "$@" ;;
  *) echo "chay.sh: unknown group '$group'" >&2; exit 2 ;;
esac
