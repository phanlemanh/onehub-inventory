#!/usr/bin/env bash
# Commands of the record khung-luoi-va-ngan-chi-tiet-3 (row VP10-3), one per eval, run from the repository root.
# Usage: bash _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh <E-id>
# Red when a run finds no case: a filter that picks nothing must not pass.
set -euo pipefail
cd "$(dirname "$0")/../../.."

# The batch gave this round the Postgres lane v on port 5586 (supervisor, 2026-12-12).
LANE="${DB_LANE:-v}"
PORT="${DB_PORT:-5586}"

# Runs a command, prints its output, and is red when it failed or ran no case.
must_run() {
  local out status
  set +e
  out="$("$@" 2>&1)"
  status=$?
  set -e
  printf '%s\n' "$out"
  [ "$status" -eq 0 ] || return "$status"
  if ! printf '%s\n' "$out" | grep -Eq '([1-9][0-9]* passed)|(Tests +[1-9][0-9]* passed)'; then
    echo "chay.sh: 0 ca chay" >&2
    return 1
  fi
}
# Two browser workers per run. A blank DATABASE_URL (a space, which Next keeps and the config reads as absent) makes the
# run match CI's browser runs, which have no database (as in _acceptance/chuan-hoa-he-design-3/rang/chay.sh).
pw() { must_run env DATABASE_URL=" " npx playwright test "$@" --workers=2 --reporter=list; }
pwdb() { must_run env DB_LANE="$LANE" DB_PORT="$PORT" npx playwright test -c playwright.db.config.ts "$@" --workers=2 --reporter=list; }
vt() { must_run npx vitest run "$@" --coverage.enabled=false --reporter=verbose; }

UNIT=tests/khung-luoi-3.test.tsx
E2E=tests/e2e/khung-luoi-3.spec.ts
E2EDB=tests/e2e-db/khung-luoi-3.spec.ts

# The count a measuring test asserts: the first `assertCount(measured, N` after its title in its spec file.
wanted() {
  awk -v t="$2" 'index($0, t) { on = 1 } on && match($0, /assertCount\(measured, [0-9]+/) {
    print substr($0, RSTART + 22, RLENGTH - 22); exit }' "$1"
}
# Red unless the run's output shows the measuring test passed.
passed() {
  printf '%s\n' "$1" | grep -F "$2" | grep -q "✓" || { echo "chay.sh: «$2» did not pass" >&2; return 1; }
}
# E2 (owner 2026-12-12 16:27, «Cho sửa thước», question h-20261212T090842Z-78 (a)): AC-2's cases without a database
# plus AC-2b's two changed-view cases, which need a saved view and so the database. Each test asserts its own count;
# the total of the two must be 12.
e2() {
  local t1="AC-2 · toolbar order on the three grid screens" t2="AC-2b · toolbar order with a changed view: the two saves"
  local n1 n2 out1 out2
  n1="$(wanted "$E2E" "$t1")"
  n2="$(wanted "$E2EDB" "$t2")"
  out1="$(pw "$E2E" -g "AC-2 · ")" || { printf '%s\n' "$out1"; return 1; }
  printf '%s\n' "$out1"
  out2="$(pwdb "$E2EDB" -g "AC-2b · ")" || { printf '%s\n' "$out2"; return 1; }
  printf '%s\n' "$out2"
  passed "$out1" "$t1"
  passed "$out2" "$t2"
  if [ "$((${n1:-0} + ${n2:-0}))" -ne 12 ]; then
    echo "chay.sh: E2 counts ${n1:-?} + ${n2:-?} cases, not 12" >&2
    return 1
  fi
  echo "chay.sh: E2 ${n1} + ${n2} = 12 cases"
}

case "${1:-}" in
  E1) pw "$E2E" -g "AC-1 · " ;;
  E2) e2 ;;
  E3) pw "$E2E" -g "AC-3 · " ;;
  E4) pw "$E2E" -g "AC-4 · " ;;
  E5) pwdb "$E2EDB" -g "AC-5 · " ;;
  E6) vt "$UNIT" -t "busy words" ;;
  E7) pw "$E2E" -g "AC-6 · " ;;
  E8) pwdb "$E2EDB" -g "AC-7 · " ;;
  E9) pw "$E2E" -g "AC-8 · " ;;
  E10) vt "$UNIT" -t "behaviors rows" && pw tests/e2e/may-giu-nut.spec.ts ;;
  *) echo "chay.sh: unknown eval '${1:-}'" >&2; exit 2 ;;
esac
