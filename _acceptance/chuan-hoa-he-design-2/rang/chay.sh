#!/usr/bin/env bash
# Commands of the record chuan-hoa-he-design-2 (row VP11-2), one per eval, run from the repository root.
# Usage: bash _acceptance/chuan-hoa-he-design-2/rang/chay.sh <E-id>
# Red when a run finds no case: a filter that picks nothing must not pass.
set -euo pipefail
cd "$(dirname "$0")/../../.."

LANE="${DB_LANE:-vp112}"
PORT="${DB_PORT:-5591}"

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
pw() { must_run npx playwright test "$@" --reporter=list; }
pwdb() { must_run env DB_LANE="$LANE" DB_PORT="$PORT" npx playwright test -c playwright.db.config.ts "$@" --reporter=list; }
vt() { must_run npx vitest run "$@" --coverage.enabled=false --reporter=verbose; }

case "${1:-}" in
  E1) pw tests/e2e/chuan-hoa-mo-can.spec.ts -g "AC-1 · " ;;
  E2) vt tests/chuan-hoa-mo-can.test.tsx -t "recordHref" && pw tests/e2e/chuan-hoa-mo-can.spec.ts -g "AC-2 · " && pwdb tests/e2e-db/chuan-hoa-mo-can.spec.ts -g "AC-2 · " ;;
  E3) pw tests/e2e/chuan-hoa-mo-can.spec.ts -g "AC-3 · " ;;
  E5) vt tests/chuan-hoa-mo-can.test.tsx -t "follow" && pw tests/e2e/chuan-hoa-mo-can.spec.ts -g "AC-4 · " ;;
  E6) pw tests/e2e/chuan-hoa-mo-can.spec.ts -g "AC-5 · " ;;
  E7) pw tests/e2e/chuan-hoa-mo-can.spec.ts -g "AC-6 · " ;;
  E8) pw tests/e2e/chuan-hoa-mo-can.spec.ts -g "AC-7 · " ;;
  E10) pwdb tests/e2e-db/chuan-hoa-tuy-chinh.spec.ts -g "AC-8 · " ;;
  E12) pwdb tests/e2e-db/chuan-hoa-vai.spec.ts -g "AC-9 · " ;;
  E13) pw tests/e2e/chuan-hoa-goi-y-but-chi.spec.ts -g "AC-10 · " && pwdb tests/e2e-db/chuan-hoa-tuy-chinh.spec.ts -g "AC-10 · " ;;
  *) echo "chay.sh: unknown eval '${1:-}'" >&2; exit 2 ;;
esac
