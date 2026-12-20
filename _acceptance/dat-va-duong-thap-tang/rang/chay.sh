#!/usr/bin/env bash
# Commands of the record dat-va-duong-thap-tang (row DT-8), one per eval, run from the repository root.
# Usage: bash _acceptance/dat-va-duong-thap-tang/rang/chay.sh <E-id|anh>
# Unit evals pin how many cases pass, so a case skipped by a filter or a typo is red, not green. The database and
# browser evals run on this lane's Postgres (DB_LANE l, DB_PORT 5585 unless set). Counts of the database cases are
# pinned after their first run on a grading machine; until then they run unpinned (`free`).
set -euo pipefail
cd "$(dirname "$0")/../../.."
R=_acceptance/dat-va-duong-thap-tang/rang

plain() { sed $'s/\033\\[[0-9;]*m//g'; }

# Runs a test command; red unless exactly `want` cases passed and none failed.
pinned() {
  local want="$1" out rc=0
  shift
  out="$("$@" 2>&1)" || rc=$?
  printf '%s\n' "$out"
  [ "$rc" -eq 0 ] || return "$rc"
  local got
  got="$(printf '%s\n' "$out" | plain | grep -oE 'Tests +[0-9]+ passed' | grep -oE '[0-9]+' | tail -1)"
  [ "${got:-0}" = "$want" ] || {
    echo "chay.sh: ${got:-0} cases passed, wanted $want" >&2
    return 3
  }
}
free() { "$@"; }
vt() { npx vitest run --coverage.enabled=false --reporter=verbose "$@"; }
vdb() {
  DB_LANE="${DB_LANE:-l}" DB_PORT="${DB_PORT:-5585}" DATABASE_URL= \
    npx vitest run -c vitest.db.config.ts tests/db/dat-va-duong-thap-tang.db.test.ts -t "$1" --reporter=verbose
}
# The browser cases of this row on the lane's database; `-g` picks the eval's cases by their title.
pwdb() {
  DB_LANE="${DB_LANE:-l}" DB_PORT="${DB_PORT:-5585}" DATABASE_URL= \
    npx playwright test -c playwright.db.config.ts tests/e2e-db/dat-va-duong-thap-tang.spec.ts --reporter=list "$@"
}

case "${1:-}" in
  E1)
    pinned 11 vt tests/dat-va-duong-thap-tang-hang.test.ts -t "E1"
    pinned 3 vt tests/dat-va-duong-thap-tang-ho-so.test.ts -t "E1"
    pinned 8 vt tests/dat-va-duong-thap-tang-man.test.tsx -t "E1"
    pinned 22 vt tests/dat-va-duong-thap-tang-do-dai.test.ts
    ;;
  E2) pwdb -g "E2" ;;
  E3) free vdb "E3" ;;
  E4)
    free vdb "E4"
    pwdb -g "E4" --project=1440 --project=360
    ;;
  E5)
    pinned 40 vt tests/dat-va-duong-thap-tang.test.ts -t "E5"
    free vdb "E5"
    ;;
  E6)
    pinned 5 vt tests/dat-va-duong-thap-tang-hang.test.ts -t "E6"
    pinned 2 vt tests/dat-va-duong-thap-tang-man.test.tsx -t "E6"
    ;;
  E7)
    pinned 51 vt tests/dat-va-duong-thap-tang.test.ts -t "E7"
    pinned 12 vt tests/dat-va-duong-thap-tang-cua.test.ts -t "E7"
    pinned 2 vt tests/dat-va-duong-thap-tang-man.test.tsx -t "E7"
    free vdb "E7"
    ;;
  E8)
    free vdb "E8"
    DB_LANE="${DB_LANE:-l}" DB_PORT="${DB_PORT:-5585}" make cach-ly-dich
    ;;
  E9)
    pinned 2 vt tests/dat-va-duong-thap-tang-man.test.tsx -t "E9"
    free vdb "E9"
    ;;
  E10)
    node "$R/doi-bai-cu.mjs" --thu
    node "$R/doi-bai-cu.mjs"
    pinned 139 vt tests/grid.test.tsx tests/behavior.test.tsx tests/loc-loi-thuong.test.ts \
      src/modules/listings/listings-http.test.ts tests/language.test.ts
    ;;
  anh) DAT_DUONG_ANH=1 pwdb -g "anh" ;;
  *)
    echo "unknown eval: ${1:-}" >&2
    exit 2
    ;;
esac
