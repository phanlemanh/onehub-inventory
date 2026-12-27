#!/usr/bin/env bash
# Commands of the record cot-gia-hieu-phay-nghin, one per eval, run from the repository root.
# Usage: bash _acceptance/cot-gia-hieu-phay-nghin/rang/chay.sh <E1|E2|E4|E5|anh>
# E1b to E1e run with E1, E2b with E2 and E4b with E4 (evals.yaml gives them the same command). Each command then breaks a
# copy of the code (pha-thu.sh) and asks for the red its eval promises; the red of E3 runs with E1. E4 needs this record's
# lane DB first: make db-up DB_LANE=a DB_PORT=5583. The test files are written after the scope gate; until then a command exits 4.
# «anh» takes the pictures of E6, no database.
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
export DB_LANE="${DB_LANE:-a}" DB_PORT="${DB_PORT:-5583}" DATABASE_URL= ANTHROPIC_API_KEY= NO_COLOR=1
UNIT=tests/cot-gia-hieu-phay-nghin.test.ts
BESIDE=tests/cot-gia-hieu-phay-nghin-canh-gia-chao.test.ts
ANSWER=tests/cot-gia-hieu-phay-nghin-doi-y.test.ts
SWEEP=tests/cot-gia-hieu-phay-nghin-quet.test.ts
SIGNED=tests/gia-so-tran-dung-don-vi.test.ts
SCREEN=tests/cot-gia-hieu-phay-nghin-man.test.tsx
SPEC=tests/e2e/cot-gia-hieu-phay-nghin.spec.ts
DB=tests/db/cot-gia-hieu-phay-nghin.db.test.ts
red() { bash _acceptance/cot-gia-hieu-phay-nghin/rang/pha-thu.sh "$1"; }
vt() { passed npx vitest run "$@" --coverage.enabled=false --reporter=verbose; }

case "${1:-}" in
  E1) need "$UNIT" "$BESIDE" "$ANSWER"; vt "$UNIT" "$BESIDE" "$ANSWER"; red E1 ;;
  E2) need "$SWEEP" "$SIGNED" "$ANSWER"; vt "$SWEEP" "$SIGNED" "$ANSWER"; red E2 ;;
  E4) need "$DB"; passed npx vitest run -c vitest.db.config.ts "$DB" --reporter=verbose; red E4 ;;
  E5) need "$SCREEN"; vt "$SCREEN"; red E5 ;;
  anh) need "$SPEC"; PHAY_NGHIN_ANH=1 passed npx playwright test "$SPEC" --project=1440 -g "pictures for E6" --reporter=list ;;
  *) echo "unknown eval: ${1:-}" >&2; exit 2 ;;
esac
