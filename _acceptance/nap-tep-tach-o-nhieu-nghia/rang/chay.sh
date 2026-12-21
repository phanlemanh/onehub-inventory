#!/usr/bin/env bash
# Commands of the record nap-tep-tach-o-nhieu-nghia (row NT-C3), one per eval, run from the repository root.
# Usage: bash _acceptance/nap-tep-tach-o-nhieu-nghia/rang/chay.sh <E-id | anh>
# E5, E6, E8, E9 (with E10) and E11 need this record's lane first: make db-up DB_LANE=a DB_PORT=5583; E7 too, for its
# browser run. E4 runs with E3 and E10 with E9 (evals.yaml gives them the same command). No command calls the real API.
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
# vitest reads a path as a name filter: a missing test file would let the others pass alone, so name it first.
need() {
  local f
  for f in "$@"; do [ -f "$f" ] || { echo "missing test file: $f" >&2; return 4; }; done
}
export DB_LANE="${DB_LANE:-a}" DB_PORT="${DB_PORT:-5583}" DATABASE_URL= ANTHROPIC_API_KEY= NO_COLOR=1
vdb() {
  passed npx vitest run -c vitest.db.config.ts tests/db/nhap-tep-tach-o.db.test.ts -t "$1" --reporter=verbose
}
pwdb() {
  npx playwright test -c playwright.db.config.ts tests/e2e-db/nhap-tep-tach-o.spec.ts --reporter=list
}

case "${1:-}" in
  E1) vt tests/nhap-tep-tach-o.test.ts tests/nhap-tep-tach-o-tin-hieu.test.ts tests/nhap-tep-tach-o-du-lieu-nguoi.test.ts tests/nhap-tep-tach-o-ghi.test.ts tests/nhap-tep-tach-o-toc-do.test.ts ;;
  E2) vt tests/nhap-tep-tach-o.test.ts -t "AC-2" ;;
  E3)
    need tests/nhap-tep-tach-o-man.test.tsx
    vt tests/nhap-tep-tach-o-man.test.tsx tests/nhap-tep-tach-o-de-xuat.test.ts tests/nhap-tep-tach-o-cua.test.ts
    ;;
  E5) vdb "undo \(E5\)" ;;
  E6)
    vt tests/chep-cho-khach-luat-an.test.ts -t "E6"
    vdb "customer page \(E6\)"
    bash db/scripts/cach-ly.sh
    ;;
  E7)
    need tests/e2e-db/nhap-tep-tach-o.spec.ts
    pwdb
    ;;
  E8) vdb "split thresholds \(E8\)" ;;
  E9) vdb "proposals \(E9, E10\)" ;;
  E11) vdb "written note \(E11\)" ;;
  # E12's frames: the design pass's pictures at the four widths, light and dark, into evidence/ (behind TACH_O_ANH).
  anh)
    need tests/e2e-db/nhap-tep-tach-o.spec.ts
    TACH_O_ANH=1 pwdb
    ;;
  *) echo "unknown eval: ${1:-}" >&2; exit 2 ;;
esac
