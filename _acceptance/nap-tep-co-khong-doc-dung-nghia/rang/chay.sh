#!/usr/bin/env bash
# Commands of the record nap-tep-co-khong-doc-dung-nghia, one per eval, run from the repository root.
# Usage: bash _acceptance/nap-tep-co-khong-doc-dung-nghia/rang/chay.sh <E-id>
# E1b to E1e run with E1, and E4 with E3 (evals.yaml gives them the same command). E3 and «anh» need this record's lane
# DB first: make db-up DB_LANE=a DB_PORT=5583. No command calls the real API.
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
RANG=_acceptance/nap-tep-co-khong-doc-dung-nghia/rang
UNIT=tests/nhap-tep-co-khong-doc-dung-nghia.test.ts
SCREEN=tests/nhap-tep-co-khong-doc-dung-nghia-man.test.tsx
DB=tests/db/nhap-tep-co-khong-doc-dung-nghia.db.test.ts
vt() { passed npx vitest run "$@" --coverage.enabled=false --reporter=verbose; }
vdb() { passed npx vitest run -c vitest.db.config.ts "$@" --reporter=verbose; }

case "${1:-}" in
  E1) need "$UNIT"; vt "$UNIT" -t "readYesNoPart meaning|gives no answer|yes-no meaning matrix" ;;
  E2) need "$UNIT"; vt "$UNIT" -t "word order" ;;
  E3) need "$DB"; vdb "$DB" ;;
  E5)
    npx tsx "$RANG/so-dap-an.ts"
    need tests/nhap-tep-co-khong-giu-chu.test.ts tests/nhap-tep-co-khong-giu-chu-man.test.tsx \
      tests/nhap-excel-gia-tri.test.ts tests/nap-tep-ai-cho-qua.test.ts tests/nhap-tep-tach-o.test.ts
    vt tests/nhap-tep-co-khong-giu-chu*.test.ts* tests/nhap-tep-tach-o*.test.ts* \
      tests/nhap-excel-gia-tri.test.ts tests/nap-tep-ai-cho-qua.test.ts
    ;;
  E6b) need "$SCREEN"; vt "$SCREEN" ;;
  # E6's frames: step 3 on nam-o.csv at 1024 and 1440, light and dark, into evidence/.
  anh)
    need "$RANG/anh.pw.ts"
    DUNG_NGHIA_ANH=1 npx playwright test -c "$RANG/anh.config.ts"
    ;;
  *) echo "unknown eval: ${1:-}" >&2; exit 2 ;;
esac
