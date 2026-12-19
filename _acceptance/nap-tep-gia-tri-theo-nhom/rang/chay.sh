#!/usr/bin/env bash
# Commands of the record nap-tep-gia-tri-theo-nhom (row NT-C2), one per eval, run from the repository root.
# Usage: bash _acceptance/nap-tep-gia-tri-theo-nhom/rang/chay.sh <E-id|anh>
# E3, E4 and E5 need this record's lane first: make db-up DB_LANE=a DB_PORT=5583. No command calls the real API.
# `anh` takes the two pictures E6 reads, once, before grading.
set -euo pipefail
cd "$(dirname "$0")/../../.."

# A name filter that matches no case still exits 0 with every case skipped: ask for at least one passed case.
passed() {
  local out rc=0
  out="$("$@" 2>&1)" || rc=$?
  printf '%s\n' "$out"
  [ "$rc" -eq 0 ] || return "$rc"
  # grep reads all its input: with pipefail, grep -q stopping early would kill sed with SIGPIPE on a long output.
  printf '%s\n' "$out" | sed $'s/\033\\[[0-9;]*m//g' | grep -E 'Tests +[1-9][0-9]* passed' >/dev/null || {
    echo "no case ran" >&2
    return 3
  }
}
vt() { passed npx vitest run "$@" --coverage.enabled=false --reporter=verbose; }
export DB_LANE="${DB_LANE:-a}" DB_PORT="${DB_PORT:-5583}" DATABASE_URL= ANTHROPIC_API_KEY=
lane() { "$@"; }
vdb() {
  passed npx vitest run -c vitest.db.config.ts tests/db/nhap-tep-gia-tri-nhom.db.test.ts -t "$1" --reporter=verbose
}
pwdb() {
  lane npx playwright test -c playwright.db.config.ts tests/e2e-db/nhap-tep-gia-tri-nhom.spec.ts \
    --project=1024 --project=1440 --reporter=list
}

case "${1:-}" in
  E1) vt tests/nhap-tep-gia-tri-nhom.test.ts src/modules/company-config/rules.test.ts ;;
  E2) vt tests/nhap-tep-gia-tri-nhom-man.test.tsx ;;
  E3) vdb "\(E3\)" ;;
  E4) vdb "\(E4\)" ;;
  E5) pwdb ;;
  E7) vt src/modules/imports src/modules/company-config tests/nhap-excel tests/nhap-tep tests/nap-tep tests/them-can-tren-luoi ;;
  anh) GIA_TRI_NHOM_ANH=1 pwdb ;;
  *) echo "unknown eval: ${1:-}" >&2; exit 2 ;;
esac
