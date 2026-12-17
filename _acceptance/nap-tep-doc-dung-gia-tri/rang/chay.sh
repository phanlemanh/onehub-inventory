#!/usr/bin/env bash
# Commands of the record nap-tep-doc-dung-gia-tri (row NT-C), one per eval, run from the repository root.
# Usage: bash _acceptance/nap-tep-doc-dung-gia-tri/rang/chay.sh <E-id|anh>
# E7 takes no pictures; `anh` takes the ones E8 reads, once, before grading.
set -euo pipefail
cd "$(dirname "$0")/../../.."

# A name filter that matches no case still exits 0 with every case skipped: ask for at least one passed case.
passed() {
  local out rc=0
  out="$("$@" 2>&1)" || rc=$?
  printf '%s\n' "$out"
  [ "$rc" -eq 0 ] || return "$rc"
  printf '%s\n' "$out" | sed $'s/\033\\[[0-9;]*m//g' | grep -qE 'Tests +[1-9][0-9]* passed' || {
    echo "no case ran" >&2
    return 3
  }
}
vt() { passed npx vitest run "$@" --coverage.enabled=false --reporter=verbose; }
lane() { DB_LANE="${DB_LANE:-l}" DB_PORT="${DB_PORT:-5585}" "$@"; }
vdb() {
  export DB_LANE="${DB_LANE:-l}" DB_PORT="${DB_PORT:-5585}"
  passed npx vitest run -c vitest.db.config.ts tests/db/nhap-tep-gia-tri.db.test.ts -t "$1" --reporter=verbose
}
pwdb() {
  lane npx playwright test -c playwright.db.config.ts tests/e2e-db/nhap-tep-gia-tri.spec.ts \
    --project=1024 --project=1440 --reporter=list
}

case "${1:-}" in
  E1) vt tests/nhap-tep-gia-tri.test.ts ;;
  E2) LUOI_DAY_DU=1 vt tests/nhap-tep-gia-tri-dong.test.ts ;;
  E3) vt tests/nhap-tep-gia-tri-man.test.tsx ;;
  E4) vdb "personal data stays out" ;;
  E5) vdb "repeated unit code" ;;
  E6) vdb "answer key through the door" ;;
  E7) pwdb ;;
  E12) vt tests/nhap-tep-gia-tri-luoi-doc-lap.test.ts ;;
  E9) vt src/modules/imports tests/nhap-excel tests/nhap-tep tests/nap-tep tests/them-can-tren-luoi ;;
  anh) GIA_TRI_ANH=1 pwdb ;;
  *) echo "unknown eval: ${1:-}" >&2; exit 2 ;;
esac
