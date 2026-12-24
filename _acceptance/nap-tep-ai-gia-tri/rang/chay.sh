#!/usr/bin/env bash
# Commands of the record nap-tep-ai-gia-tri (row NT-J), one per eval, run from the repository root.
# Usage: bash _acceptance/nap-tep-ai-gia-tri/rang/chay.sh <E-id>
# E2, E5 and E6 need this record's lane first: make db-up DB_LANE=c DB_PORT=5581.
# Never two of them at once on a new Postgres: both create the shared roles, and one dies of a duplicate key.
# No command calls the real API. The red direction of each: rang/hai-chieu.mjs.
set -euo pipefail
cd "$(dirname "$0")/../../.."
RECORD=_acceptance/nap-tep-ai-gia-tri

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
# vitest reads a path as a name filter: a missing test file would let the others pass alone, so name it first.
need() {
  local f
  for f in "$@"; do [ -f "$f" ] || { echo "missing test file: $f" >&2; return 4; }; done
}
export DB_LANE="${DB_LANE:-c}" DB_PORT="${DB_PORT:-5581}" DATABASE_URL= ANTHROPIC_API_KEY= NO_COLOR=1
UNIT=tests/nap-tep-ai-gia-tri.test.ts
DB=tests/db/nap-tep-ai-gia-tri.db.test.ts
vt() { passed npx vitest run "$@" --coverage.enabled=false --reporter=verbose; }
vdb() { need "$DB"; passed npx vitest run -c vitest.db.config.ts "$DB" -t "$1" --reporter=verbose; }

case "${1:-}" in
  E1) need "$UNIT"; vt "$UNIT" -t "AC-1 · a word of the table is read in its own column" ;;
  E2) vdb "AC-2 · the company's own meaning stands over the shared words" ;;
  E3) NODE_OPTIONS=--conditions=react-server npx tsx "$RECORD/do/dem-ntj.ts" --kiem ;;
  E4) need "$UNIT"; vt "$UNIT" -t "AC-4 · a word left out of the table is read as before" ;;
  E5) vdb "AC-5 · an import made before the shared words is not filled by them" ;;
  E6)
    node "$RECORD/do/so-bai-cu.mjs"
    vt tests/nhap- tests/nap-tep- src/modules/imports
    passed npx vitest run -c vitest.db.config.ts tests/db/nhap- tests/db/nap-tep-
    npx playwright test -c playwright.db.config.ts tests/e2e-db/nhap- tests/e2e-db/nap-tep- tests/e2e-db/dan- \
      --reporter=list
    ;;
  *) echo "unknown eval: ${1:-}" >&2; exit 2 ;;
esac
