#!/usr/bin/env bash
# Commands of the record sua-nhanh-tren-dien-thoai (row 3d), one per eval, run from the repository root.
# Usage: bash _acceptance/sua-nhanh-tren-dien-thoai/rang/chay.sh <E-id>
# Red when a run finds no case: a filter that picks nothing must not pass.
set -euo pipefail
cd "$(dirname "$0")/../../.."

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
# The browser runs use the sample company (no database): a blank DATABASE_URL (a space, which Next keeps and the config
# reads as absent) keeps .env.local from naming one, as in _acceptance/chuan-hoa-he-design-3/rang/chay.sh.
pw() { must_run env DATABASE_URL=" " npx playwright test "$@" --workers=2 --reporter=list; }
vt() { must_run npx vitest run "$@" --coverage.enabled=false --reporter=verbose; }

UNIT=tests/sua-nhanh-tren-dien-thoai.test.tsx
E2E=tests/e2e/sua-nhanh-tren-dien-thoai.spec.ts

case "${1:-}" in
  E1) pw "$E2E" -g "AC-1 · " ;;
  E2) vt "$UNIT" -t "price asks again" && pw "$E2E" -g "AC-2 · " ;;
  E3) vt "$UNIT" -t "status steps" && pw "$E2E" -g "AC-3 · " ;;
  E4) vt "$UNIT" -t "status needs" && pw "$E2E" -g "AC-4 · " ;;
  E5) pw "$E2E" -g "AC-5 · " ;;
  E6) vt "$UNIT" -t "row 4 rules" ;;
  E7) vt "$UNIT" -t "permitted roles" && pw "$E2E" -g "AC-7 · " ;;
  E8) pw "$E2E" -g "AC-8 · " ;;
  E9) pw "$E2E" -g "AC-9 · " ;;
  *) echo "chay.sh: unknown eval '${1:-}'" >&2; exit 2 ;;
esac
