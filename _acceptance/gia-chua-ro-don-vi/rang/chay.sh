#!/usr/bin/env bash
# Commands of the record gia-chua-ro-don-vi, one per eval, run from the repository root.
# Usage: bash _acceptance/gia-chua-ro-don-vi/rang/chay.sh <E1|E2|E2b|E3|E4|E5|anh>
# E1b runs with E1 and E3b to E3f with E3 (evals.yaml gives them the same command). Each command then breaks a copy of the
# code (pha-thu.sh) and asks for the red its eval promises. E5 needs this record's lane DB first:
# make db-up DB_LANE=chuaro DB_PORT=5588. E2b is a browser on the sample company, with no break of its own: its red side is
# the graded code of round two, kept in evidence/bam-luu-hai-lan.md. «anh» takes the pictures of E7, no database.
set -euo pipefail
cd "$(dirname "$0")/../../.."

# A name filter that matches no case still exits 0 with every case skipped: ask for at least one passed case.
passed() {
  local out rc=0
  out="$("$@" 2>&1)" || rc=$?
  printf '%s\n' "$out"
  [ "$rc" -eq 0 ] || return "$rc"
  printf '%s\n' "$out" | sed $'s/\033\\[[0-9;]*m//g' | grep -E 'Tests +[1-9][0-9]* passed|^ +[1-9][0-9]* passed' >/dev/null || {
    echo "no case ran" >&2
    return 3
  }
}
# vitest reads a path as a name filter: a missing test file would let the others pass alone, so name it first.
need() {
  local f
  for f in "$@"; do [ -f "$f" ] || { echo "missing test file: $f" >&2; return 4; }; done
}
export DB_LANE="${DB_LANE:-chuaro}" DB_PORT="${DB_PORT:-5588}" DATABASE_URL= ANTHROPIC_API_KEY= NO_COLOR=1
UNIT=tests/gia-chua-ro-don-vi.test.ts
SCREEN=tests/gia-chua-ro-don-vi-man.test.tsx
SWEEP=tests/gia-chua-ro-don-vi-quet.test.ts
STATES=tests/gia-chua-ro-don-vi-cau-chung.test.ts
GRID=tests/gia-chua-ro-don-vi-quet-cau.test.ts
# The two signed cases this row opens stand in this file.
SIGNED=tests/gia-so-tran-dung-don-vi.test.ts
SPEC=tests/e2e/gia-chua-ro-don-vi.spec.ts
DB=tests/db/gia-chua-ro-don-vi.db.test.ts
red() { bash _acceptance/gia-chua-ro-don-vi/rang/pha-thu.sh "$1"; }
vt() { passed npx vitest run "$@" --coverage.enabled=false --reporter=verbose; }

case "${1:-}" in
  E1) need "$UNIT" "$SCREEN"; vt "$UNIT" "$SCREEN" -t '\(AC-[12]'; red E1 ;;
  E2) need "$SCREEN"; vt "$SCREEN" -t '\(AC-3\)'; red E2 ;;
  E2b) need "$SPEC"; passed npx playwright test "$SPEC" --project=1440 -g '\(AC-3\)' --reporter=list ;;
  E3) need "$UNIT" "$SCREEN" "$STATES" "$GRID"; vt "$UNIT" "$SCREEN" "$STATES" "$GRID" --silent=false -t '\(AC-([4-9]|10)'; red E3 ;;
  E4) need "$SWEEP" "$SIGNED"; vt "$SWEEP" "$SIGNED"; red E4 ;;
  E5) need "$DB"; passed npx vitest run -c vitest.db.config.ts "$DB" --reporter=verbose; red E5 ;;
  anh) need "$SPEC"; CHUA_RO_ANH=1 passed npx playwright test "$SPEC" --project=1440 -g "pictures for E7" --reporter=list ;;
  *) echo "unknown eval: ${1:-}" >&2; exit 2 ;;
esac
