#!/usr/bin/env bash
# Commands of the record gia-so-tran-dung-don-vi, one per eval, run from the repository root.
# Usage: bash _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh <E1|E2|E4|E5|anh>
# E1b to E1f run with E1 and E5b with E5 (evals.yaml gives them the same command). E4 needs this record's lane DB first:
# make db-up DB_LANE=a DB_PORT=5583. «anh» takes E6's pictures, no database.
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
RANG=_acceptance/gia-so-tran-dung-don-vi/rang
UNIT=tests/gia-so-tran-dung-don-vi.test.ts
REVIEW=tests/gia-so-tran-dung-don-vi-soat.test.ts
SCREEN=tests/gia-so-tran-dung-don-vi-man.test.tsx
DB=tests/db/gia-so-tran-dung-don-vi.db.test.ts
SPEC=tests/e2e/gia-so-tran-dung-don-vi.spec.ts
vt() { passed npx vitest run "$@" --coverage.enabled=false; }

case "${1:-}" in
  E1) need "$UNIT" "$REVIEW"; vt "$UNIT" "$REVIEW" --reporter=verbose ;;
  # (1) the matrix against the snapshot of the base commit; (2) every import test that stood on the base commit is
  # there word for word (a line added is fine, one taken away or changed is not), and all of them are green.
  E2)
    need "$UNIT"
    base=$(cat "$RANG/goc.txt")
    git merge-base --is-ancestor "$base" HEAD || { echo "the base commit is not under HEAD: $base" >&2; exit 5; }
    old=$(git ls-tree -r --name-only "$base" -- tests | grep -E '^tests/(nap-tep|nhap-tep|nhap-excel)[^/]*\.test\.tsx?$')
    [ -n "$old" ] || { echo "no import test on the base commit" >&2; exit 5; }
    # shellcheck disable=SC2086
    need $old
    # shellcheck disable=SC2086
    taken=$(git diff --no-color --unified=0 "$base" -- $old | grep -E '^-' | grep -vE '^--- ' || true)
    [ -z "$taken" ] || { echo "a signed import test was changed:" >&2; printf '%s\n' "$taken" >&2; exit 5; }
    echo "E2 runs $(printf '%s\n' "$old" | wc -l | tr -d ' ') import tests of the base commit, none changed"
    vt "$UNIT" -t "matrix before this row" --reporter=verbose
    # shellcheck disable=SC2086
    vt $old
    ;;
  E4) need "$DB"; passed npx vitest run -c vitest.db.config.ts "$DB" --reporter=verbose ;;
  E5) need "$SCREEN"; vt "$SCREEN" --reporter=verbose ;;
  anh) need "$SPEC"; GIA_SO_TRAN_ANH=1 passed npx playwright test "$SPEC" --project=1440 -g "pictures for E6" --reporter=list ;;
  *) echo "unknown eval: ${1:-}" >&2; exit 2 ;;
esac
