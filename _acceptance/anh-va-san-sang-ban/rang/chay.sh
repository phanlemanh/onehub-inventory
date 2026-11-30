#!/usr/bin/env bash
# Commands of the record anh-va-san-sang-ban (row 15), one per group the evals name, run from the repository root.
# Usage: bash _acceptance/anh-va-san-sang-ban/rang/chay.sh <db|unit|cach-ly|e2e|axe>
# Every group names its files and fails when a file ran no case: a filter or a path that matches nothing exits 0 in
# vitest and Playwright, and a record must not pass on nothing (G-2811-52).
set -euo pipefail
cd "$(dirname "$0")/../../.."

export DB_LANE="${DB_LANE:-n}" DB_PORT="${DB_PORT:-5563}"

# The lane's Postgres: started when nothing listens on its port.
up() { nc -z 127.0.0.1 "$DB_PORT" 2>/dev/null || make db-up DB_LANE="$DB_LANE" DB_PORT="$DB_PORT"; }

# passed <log> <file>: fails unless the run passed at least one case of that file.
passed() {
  local n
  n="$(grep -E "✓" "$1" | grep -cF -- "$2" || true)"
  if [ "$n" -lt 1 ]; then echo "chay.sh: no passed case of $2" >&2; exit 1; fi
  echo "chay.sh: $n passed case(s) of $2"
}

# vt <config|-> <file…>: vitest, each file on its own (database files share one lane and must not run side by side).
vt() {
  local config="$1" f log
  shift
  for f in "$@"; do
    log="$(mktemp)"
    if [ "$config" = "-" ]; then
      npx vitest run "$f" --coverage.enabled=false --reporter=verbose | tee "$log"
    else
      npx vitest run -c "$config" "$f" --coverage.enabled=false --reporter=verbose | tee "$log"
    fi
    passed "$log" "$f"
  done
}

# pw <spec…>: browser tests on the lane's Postgres, every size of playwright.db.config.ts.
pw() {
  local log f
  log="$(mktemp)"
  npx playwright test -c playwright.db.config.ts "$@" --reporter=list | tee "$log"
  for f in "$@"; do passed "$log" "$(basename "$f")"; done
}

# pwg <spec> <case>: one case of a browser test by its name, every size.
pwg() {
  local log
  log="$(mktemp)"
  npx playwright test -c playwright.db.config.ts "$1" -g "$2" --reporter=list | tee "$log"
  passed "$log" "$2"
}

case "${1:-}" in
  db)
    up
    vt vitest.db.config.ts \
      tests/db/anh-can.db.test.ts \
      tests/db/anh-can-quyen.db.test.ts \
      tests/db/anh-can-cua-ra.db.test.ts \
      tests/db/san-sang-ban-cua.db.test.ts \
      tests/db/bang-quyen.db.test.ts \
      tests/db/bang-quyen-api.db.test.ts \
      tests/db/nhap-excel.db.test.ts \
      tests/db/bang-hang-that.db.test.ts
    # E5's browser part: the confirm before a photo goes into Sendable (decision d-20261130T025116Z-71).
    pwg tests/e2e-db/anh-can.spec.ts "chuyen-gui-duoc" ;;
  unit)
    vt - \
      tests/san-sang-ban.test.ts \
      tests/san-sang-ban-nut.test.tsx \
      tests/anh-can-quyen.test.ts \
      tests/anh-can-tep.test.ts \
      tests/anh-can-kho.test.ts \
      tests/anh-can-lich-su.test.ts \
      tests/anh-can-man.test.tsx \
      tests/anh-can-xem.test.tsx \
      src/modules/listings/photos/photos-http.test.ts \
      src/modules/listings/ui/photo-door.test.ts ;;
  cach-ly)
    up
    log="$(mktemp)"
    CACH_LY_NHAN="n15" bash db/scripts/cach-ly.sh | tee "$log"
    # The suite's last line counts its cases; the photo tables' restrictive policies are cases of db/tests/cach-ly.sql
    # and their break file is db/tests/pha-thu/anh-khong-ep-rls.sql.
    grep -qE "^cach-ly: [0-9]+ ca đạt" "$log" || { echo "chay.sh: isolation suite printed no summary" >&2; exit 1; }
    grep -qF "anh-khong-ep-rls" "$log" || { echo "chay.sh: the photo break file did not run" >&2; exit 1; }
    vt vitest.db.config.ts tests/db/anh-can-quyen.db.test.ts ;;
  e2e)
    up
    pw tests/e2e-db/anh-can.spec.ts tests/e2e-db/san-sang-ban.spec.ts ;;
  axe)
    up
    pw tests/e2e-db/anh-can-axe.spec.ts ;;
  *) echo "usage: chay.sh <db|unit|cach-ly|e2e|axe>" >&2; exit 2 ;;
esac
