#!/usr/bin/env bash
# Commands of the record mot-lan-luu-mot-dong, one per eval, run from the repository root.
# Usage: bash _acceptance/mot-lan-luu-mot-dong/rang/chay.sh <server|together|screen|browser|isolation|doors|old|shots>
# server, together, browser, isolation, old and shots need a Postgres, named in postgres_of; start each first, for example
# `make db-up DB_LANE=mlda DB_PORT=5741`. DB_LANE and DB_PORT given by the caller are one database for all.
set -euo pipefail
cd "$(dirname "$0")/../../.."
RUNS="$PWD/.acceptance-runs/mot-lan-luu-mot-dong"
# Groups a round may run side by side do not share a Postgres: two runs of one test file drop each other's scratch database.
postgres_of() {
  case "$1" in
    server | together) echo "mlda 5741" ;;
    isolation) echo "mldb 5742" ;;
    old) echo "mldc 5743" ;;
    browser | shots) echo "mldd 5744" ;;
  esac
}
read -r lane port <<<"$(postgres_of "${1:-}")" || true
if [ -n "${lane:-}" ]; then
  export DB_LANE="${DB_LANE:-$lane}" DB_PORT="${DB_PORT:-$port}"
  # Two groups on one Postgres wait for each other: the kernel holds the lock on descriptor 9 while this script or a child lives.
  mkdir -p "$RUNS"
  exec 9>"$RUNS/csdl-$DB_PORT.lock"
  python3 -c 'import fcntl; fcntl.flock(9, fcntl.LOCK_EX)'
fi
# Every test file must be there: vitest leaves out a path that is not and still exits 0 while another one matches.
need() {
  local f
  for f in "$@"; do
    [ -e "$f" ] || { echo "no such test file: $f" >&2; exit 3; }
  done
}
vt() { need "$@"; npx vitest run "$@" --coverage.enabled=false --reporter=verbose --silent=false; }
vtdb() { need "$@"; npx vitest run --config vitest.db.config.ts "$@" --reporter=verbose; }
# No --reporter: it would take the place of the watcher that finds a page drawn twice.
web() {
  need tests/e2e-db/mot-lan-luu.spec.ts
  npx playwright test -c playwright.db.config.ts --project=1440 tests/e2e-db/mot-lan-luu.spec.ts "$@"
}
case "${1:-}" in
  server) vtdb tests/db/mot-lan-luu.db.test.ts ;;
  together) vtdb tests/db/mot-lan-luu-cung-luc.db.test.ts tests/db/mot-lan-luu-nang.db.test.ts ;;
  screen) vt tests/mot-lan-luu/screen.test.tsx tests/mot-lan-luu/decide.test.ts tests/mot-lan-luu/hand-over.test.tsx ;;
  browser) web --grep-invert "shots · " ;;
  isolation) bash db/scripts/cach-ly.sh ;;
  doors) vt tests/mot-lan-luu/doors.test.ts ;;
  old)
    # First the comparison with the base, then the tests themselves.
    node _acceptance/mot-lan-luu-mot-dong/rang/old-cases.mjs
    unit=() db=()
    while IFS= read -r f; do unit+=("$f"); done < <(node _acceptance/mot-lan-luu-mot-dong/rang/old-cases.mjs --files)
    while IFS= read -r f; do db+=("$f"); done < <(node _acceptance/mot-lan-luu-mot-dong/rang/old-cases.mjs --files db)
    vt "${unit[@]}"
    vtdb "${db[@]}"
    ;;
  shots)
    export MLD_SHOTS="${MLD_SHOTS:-$RUNS/anh-e8}"
    web --grep "shots · "
    ls -l "$MLD_SHOTS"
    ;;
  *)
    echo "unknown group: ${1:-}" >&2
    exit 2
    ;;
esac
