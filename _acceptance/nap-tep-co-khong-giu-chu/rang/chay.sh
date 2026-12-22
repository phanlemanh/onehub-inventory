#!/usr/bin/env bash
# Commands of the record nap-tep-co-khong-giu-chu, one per eval, run from the repository root.
# Usage: bash _acceptance/nap-tep-co-khong-giu-chu/rang/chay.sh <E-id>
# E3 (with E3b and E4b) needs this record's lane DB first: make db-up DB_LANE=a DB_PORT=5583. E1b, E1c and E1d run
# with E1 (evals.yaml gives them the same command). No command calls the real API.
set -euo pipefail
cd "$(dirname "$0")/../../.."

# A name filter that matches no case still exits 0 with every case skipped: ask for at least one passed case.
passed() {
  local out rc=0
  out="$("$@" 2>&1)" || rc=$?
  printf '%s\n' "$out"
  [ "$rc" -eq 0 ] || return "$rc"
  printf '%s\n' "$out" | sed $'s/\033\\[[0-9;]*m//g' | grep -E 'Tests +[1-9][0-9]* passed' >/dev/null || {
    echo "no case ran" >&2
    return 3
  }
}
# vitest reads a path as a name filter: a missing test file would let the others pass alone, so name it first.
need() {
  local f
  for f in "$@"; do [ -f "$f" ] || { echo "missing test file: $f" >&2; return 4; }; done
}
export DB_LANE="${DB_LANE:-a}" DB_PORT="${DB_PORT:-5583}" DATABASE_URL= ANTHROPIC_API_KEY= NO_COLOR=1
UNIT=tests/nhap-tep-co-khong-giu-chu.test.ts
SCREEN=tests/nhap-tep-co-khong-giu-chu-man.test.tsx
DB=tests/db/nhap-tep-co-khong-giu-chu.db.test.ts
vt() { passed npx vitest run "$@" --coverage.enabled=false --reporter=verbose; }
vdb() { passed npx vitest run -c vitest.db.config.ts "$@" --reporter=verbose; }

case "${1:-}" in
  E1)
    need "$UNIT" "$SCREEN"
    vt "$UNIT" -t "readYesNo|markTable yes-no|whole-cell question|one-word cells"
    vt "$SCREEN"
    ;;
  E2) need "$UNIT"; vt "$UNIT" -t "char count" ;;
  E4) need "$UNIT"; vt "$UNIT" -t "personal data" ;;
  E3)
    need "$DB" tests/db/nhap-tep-tach-o.db.test.ts
    vdb "$DB"
    vdb tests/db/nhap-tep-tach-o.db.test.ts -t "every split kind keeps its text"
    ;;
  E5) npx tsx _acceptance/nap-tep-co-khong-giu-chu/rang/quet-lop.ts ;;
  E7)
    need tests/nap-tep-ai-cho-qua.test.ts tests/nhap-excel-gia-tri.test.ts tests/nhap-tep-tach-o.test.ts
    vt tests/nap-tep-ai-cho-qua.test.ts tests/nhap-excel-gia-tri.test.ts tests/nhap-tep-tach-o*.test.ts
    ;;
  # E6's frames: the import screen on the two trial files at the four widths, light and dark, into evidence/.
  anh)
    need _acceptance/nap-tep-co-khong-giu-chu/rang/anh.pw.ts
    CO_KHONG_ANH=1 npx playwright test -c _acceptance/nap-tep-co-khong-giu-chu/rang/anh.config.ts
    ;;
  *) echo "unknown eval: ${1:-}" >&2; exit 2 ;;
esac
