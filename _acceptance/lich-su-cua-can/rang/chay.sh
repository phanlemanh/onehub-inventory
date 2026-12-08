#!/usr/bin/env bash
# Commands of the record lich-su-cua-can (row 3c), one per eval group, run from the repository root. Database cases use
# lane L's Postgres (batch studio, rule 5): DB_LANE=l, DB_PORT=5585 unless the caller sets them.
# Usage: bash _acceptance/lich-su-cua-can/rang/chay.sh <db|cach-ly|unit|e2e-db|E7-ui>
set -euo pipefail
cd "$(dirname "$0")/../../.."
export DB_LANE="${DB_LANE:-l}" DB_PORT="${DB_PORT:-5585}"

# The two browser groups run one after the other, never at once: E7-ui writes its frames into the record behind its
# capture flag, and the e2e-db run's guard (tests/e2e-db/canh-ho-so.ts) fails when the record changes while it runs.
# A grading round may start both at once; the second waits for the first to let go of this lock (round 3 of row 3c).
KHOA_TRINH_DUYET=".acceptance-runs/lich-su-cua-can/trinh-duyet.khoa"
lan_luot() {
  mkdir -p "$(dirname "$KHOA_TRINH_DUYET")"
  if command -v flock >/dev/null 2>&1; then
    flock "$KHOA_TRINH_DUYET" "$@"
  elif command -v lockf >/dev/null 2>&1; then
    lockf -k "$KHOA_TRINH_DUYET" "$@"
  else
    echo "chay.sh: neither flock nor lockf found, the two browser groups cannot be kept apart" >&2
    exit 2
  fi
}

case "${1:-}" in
  db) npx vitest run -c vitest.db.config.ts tests/db/lich-su-cua-can.db.test.ts --reporter=verbose ;;
  # A grading round may run this group several times at once: each run keeps its own scratch databases.
  cach-ly) CACH_LY_NHAN="c$$" bash db/scripts/cach-ly.sh ;;
  unit) npx vitest run src/modules/listings/events.test.ts src/modules/listings/ui/record-parts/history.test.tsx \
          --coverage.enabled=false --reporter=verbose ;;
  e2e-db) lan_luot npx playwright test -c playwright.db.config.ts tests/e2e-db/lich-su-cua-can.spec.ts --reporter=list ;;
  # The four frames of the ui-check E7-ui (evidence/E7-*.png), behind the record's capture flag.
  E7-ui) lan_luot env LICH_SU_ANH=1 npx playwright test -c playwright.db.config.ts tests/e2e-db/lich-su-cua-can.spec.ts \
          -g "e7-anh" --reporter=list ;;
  *) echo "chay.sh: unknown group '${1:-}'" >&2; exit 2 ;;
esac
