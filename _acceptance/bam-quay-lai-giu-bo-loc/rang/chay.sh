#!/usr/bin/env bash
# Commands of the record bam-quay-lai-giu-bo-loc (row BL-1), one per eval, run from the repository root.
# Usage: bash _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh <pending|inventory|kinds|same-screen|ways-on|nav-entry|first-read|tightened|faults|shots>
# All but first-read need this lane's Postgres, started first: `make db-up DB_LANE=bl1 DB_PORT=5611`. DB_LANE and DB_PORT
# given by the caller win. The groups with a browser wait for each other on one lock: two runs of one test file on one
# Postgres, and several servers at once, turn a good test red by the time they take.
set -euo pipefail
cd "$(dirname "$0")/../../.."
export DB_LANE="${DB_LANE:-bl1}" DB_PORT="${DB_PORT:-5611}"
OUT="$PWD/.acceptance-runs/bam-quay-lai-giu-bo-loc"
mkdir -p "$OUT"
SPEC=tests/e2e-db/bam-quay-lai.spec.ts
turn() {
  exec 9>"$OUT/browser.lock"
  python3 -c 'import fcntl; fcntl.flock(9, fcntl.LOCK_EX)'
}
web() {
  [ -e "$1" ] || { echo "no such test file: $1" >&2; exit 3; }
  npx playwright test -c playwright.db.config.ts --project=1440 "$1" --grep "$2"
}
vt() {
  local f
  for f in "$@"; do [ -e "$f" ] || { echo "no such test file: $f" >&2; exit 3; }; done
  npx vitest run "$@" --coverage.enabled=false --reporter=verbose
}
case "${1:-}" in
  pending | inventory | kinds | same-screen | ways-on | nav-entry)
    turn
    web "$SPEC" "$1 · "
    ;;
  first-read) vt tests/bam-quay-lai/page.test.tsx tests/bam-quay-lai/visit.test.tsx tests/bam-quay-lai/typing.test.tsx ;;
  tightened)
    vt tests/don-mot-kieu/call-memory.test.tsx tests/don-mot-kieu/pending-address.test.ts
    turn
    web tests/e2e-db/don-mot-kieu.spec.ts "call · control: "
    # The sample company must not see a database.
    DATABASE_URL= npx playwright test --project=1440 tests/e2e/nut-luu-dung-cho.spec.ts
    ;;
  faults)
    turn
    python3 -I _acceptance/bam-quay-lai-giu-bo-loc/rang/faults.py "${@:2}"
    ;;
  shots)
    turn
    export BL1_SHOTS="${BL1_SHOTS:-$OUT/anh}"
    web "$SPEC" "shots · "
    ;;
  *)
    echo "unknown group: ${1:-}" >&2
    exit 2
    ;;
esac
