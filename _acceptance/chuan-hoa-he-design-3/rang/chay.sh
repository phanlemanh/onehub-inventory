#!/usr/bin/env bash
# Commands of the record chuan-hoa-he-design-3 (row VP11-3), one per eval, run from the repository root.
# Usage: bash _acceptance/chuan-hoa-he-design-3/rang/chay.sh <E-id>
# Red when a run finds no case: a filter that picks nothing must not pass.
set -euo pipefail
cd "$(dirname "$0")/../../.."

LANE="${DB_LANE:-u}"
PORT="${DB_PORT:-5587}"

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
# Two browser workers per run: a grading round starts ten of these runs at once (S4 round 1 ran under memory pressure).
# The browser runs of CI and the suite `DATABASE_URL= make e2e` have no database; .env.local of a checkout names one,
# and the page then sends a run without a session to sign-in (S4 rounds 1-2: «region not hydrated», «navigation»). A
# blank value (a space, which Next keeps and the config reads as absent) makes the run match them, as in
# _acceptance/ap-quyet-dinh-thiet-ke-0312/rang/chay.sh.
pw() { must_run env DATABASE_URL=" " npx playwright test "$@" --workers=2 --reporter=list; }
pwdb() { must_run env DB_LANE="$LANE" DB_PORT="$PORT" npx playwright test -c playwright.db.config.ts "$@" --workers=2 --reporter=list; }
vt() { must_run npx vitest run "$@" --coverage.enabled=false --reporter=verbose; }

UNIT=tests/loc-loi-thuong.test.ts
E2E=tests/e2e/loc-loi-thuong.spec.ts
E2EDB=tests/e2e-db/loc-loi-thuong.spec.ts

case "${1:-}" in
  E1) pw "$E2E" -g "AC-1 · " ;;
  E2) vt "$UNIT" -t "filterWords" ;;
  E3) vt "$UNIT" -t "money by transaction" && pw "$E2E" -g "AC-3 · " ;;
  E4) vt "$UNIT" -t "clearedFilters" && pw "$E2E" -g "AC-4 · " && pwdb "$E2EDB" -g "AC-4 · " ;;
  E5) pw "$E2E" -g "AC-5 · " ;;
  E6) pw "$E2E" -g "AC-6 · " ;;
  E7) vt "$UNIT" -t "filter address" && pw "$E2E" -g "AC-7 · " && pwdb "$E2EDB" -g "AC-7 · " ;;
  E8) vt "$UNIT" -t "never in the address" && pw "$E2E" -g "AC-8 · " ;;
  E9) pw "$E2E" -g "AC-9 · " ;;
  E10) pwdb "$E2EDB" -g "AC-10 · " ;;
  *) echo "chay.sh: unknown eval '${1:-}'" >&2; exit 2 ;;
esac
