#!/usr/bin/env bash
# Commands of the record dat-va-duong-thap-tang (row DT-8), one per eval, run from the repository root.
# Usage: bash _acceptance/dat-va-duong-thap-tang/rang/chay.sh <E-id|anh>
# Unit evals pin how many cases pass, so a case skipped by a filter or a typo is red, not green. The database and
# browser evals run on this lane's Postgres (DB_LANE q, DB_PORT 5617 unless set). The counts of the database cases
# were taken on the first trial run, on Mini M6 at b6b7b382e (2026-12-20).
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
vt() { npx vitest run --coverage.enabled=false --reporter=verbose "$@"; }
vdb() {
  DB_LANE="${DB_LANE:-q}" DB_PORT="${DB_PORT:-5617}" DATABASE_URL= \
    npx vitest run -c vitest.db.config.ts tests/db/dat-va-duong-thap-tang.db.test.ts -t "$1" --reporter=verbose
}
# The browser cases of this row on the lane's database; `-g` picks the eval's cases by their title.
pwdb() {
  DB_LANE="${DB_LANE:-q}" DB_PORT="${DB_PORT:-5617}" DATABASE_URL= \
    npx playwright test -c playwright.db.config.ts tests/e2e-db/dat-va-duong-thap-tang.spec.ts --reporter=list "$@"
}

case "${1:-}" in
  E1)
    pinned 12 vt tests/dat-va-duong-thap-tang-hang.test.ts -t "E1"
    pinned 3 vt tests/dat-va-duong-thap-tang-ho-so.test.ts -t "E1"
    pinned 74 vt tests/dat-va-duong-thap-tang-man.test.tsx -t "E1"
    pinned 22 vt tests/dat-va-duong-thap-tang-do-dai.test.ts
    ;;
  E2) pwdb -g "E2" ;;
  E3)
    pinned 4 vdb "E3"
    pwdb -g "E3"
    ;;
  E4)
    pinned 9 vt tests/dat-va-duong-thap-tang-lich-su.test.ts -t "E4"
    pinned 3 vdb "E4"
    pwdb -g "E4" --project=1440 --project=360
    ;;
  E5)
    pinned 101 vt tests/dat-va-duong-thap-tang.test.ts -t "E5"
    pinned 3 vdb "E5"
    ;;
  E6)
    pinned 5 vt tests/dat-va-duong-thap-tang-hang.test.ts -t "E6"
    pinned 7 vt tests/dat-va-duong-thap-tang-man.test.tsx -t "E6"
    ;;
  E7)
    pinned 83 vt tests/dat-va-duong-thap-tang.test.ts -t "E7"
    pinned 12 vt tests/dat-va-duong-thap-tang-cua.test.ts -t "E7"
    pinned 41 vt tests/dat-va-duong-thap-tang-man.test.tsx -t "E7"
    pinned 11 vdb "E7"
    ;;
  E8) pinned 3 vdb "E8" ;;
  E9)
    pinned 2 vt tests/dat-va-duong-thap-tang-man.test.tsx -t "E9"
    pinned 2 vdb "E9"
    ;;
  E10)
    node "$R/doi-bai-cu.mjs" --thu
    node "$R/doi-bai-cu.mjs"
    node "$R/quet-loi-hua.mjs" --thu
    node "$R/quet-loi-hua.mjs"
    node "$R/bai-cu.mjs" unit --thu
    node "$R/bai-cu.mjs" unit
    DB_LANE="${DB_LANE:-q}" DB_PORT="${DB_PORT:-5617}" DATABASE_URL= node "$R/bai-cu.mjs" db
    ;;
  E15) pinned 3 vdb "E5" ;;
  anh) DAT_DUONG_ANH=1 pwdb -g "anh ·" --project=360 --project=1440 ;;
  *)
    echo "unknown eval: ${1:-}" >&2
    exit 2
    ;;
esac
