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

case "${1:-}" in
  E1) pw "$E2E" -g "AC-1 · " ;;
  E2) pw "$E2E" -g "AC-2 · " ;;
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
