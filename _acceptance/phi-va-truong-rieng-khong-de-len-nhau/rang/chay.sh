#!/usr/bin/env bash
# Commands of the record phi-va-truong-rieng-khong-de-len-nhau, one per eval, run from the repository root.
# Usage: bash _acceptance/phi-va-truong-rieng-khong-de-len-nhau/rang/chay.sh <E1..E9|anh>
# E1, E2, E3, E5, E6, E7, E8 and «anh» need this lane's Postgres: make db-up DB_LANE=a2 DB_PORT=5584.
# Exit 2: a case could not set its scene up (DO-HONG), so nothing was measured. «anh» takes the pictures of E10.
set -euo pipefail
cd "$(dirname "$0")/../../.."
export DB_LANE="${DB_LANE:-a2}" DB_PORT="${DB_PORT:-5584}" DATABASE_URL= ANTHROPIC_API_KEY= NO_COLOR=1

# A name filter that matches no case still exits 0 with every case skipped: ask for at least one passed case.
passed() {
  local out rc=0
  out="$("$@" 2>&1)" || rc=$?
  printf '%s\n' "$out"
  if printf '%s\n' "$out" | grep -q 'DO-HONG'; then return 2; fi
  [ "$rc" -eq 0 ] || return "$rc"
  printf '%s\n' "$out" | grep -E 'Tests +[1-9][0-9]* passed|^ +[1-9][0-9]* passed' >/dev/null || {
    echo "no case ran" >&2
    return 3
  }
}
# vitest reads a path as a name filter: a missing test file would let the others pass alone, so name it first.
need() {
  local f
  for f in "$@"; do [ -f "$f" ] || { echo "missing test file: $f" >&2; return 4; }; done
}
# The old suites, by how many cases ran before this row: one switched off leaves the others green and says nothing.
# Reads what the runner printed from stdin; other rows may add cases, so more is fine.
counted() {
  local what=$1 least=$2 ran
  ran=$(sed -nE 's/^ *(Tests +)?([0-9]+) passed.*/\2/p' | tail -1)
  [ "${ran:-0}" -ge "$least" ] || { echo "bai-cu: $what: ${ran:-0} cases ran, $least before this row" >&2; return 1; }
}
DB=tests/db/phi-truong-khong-de.db.test.ts
SPEC=tests/e2e-db/phi-truong-khong-de.spec.ts
UI=src/modules/company-config/ui
# What ran in the old suites on 2026-12-26; this row added no case to them.
OLD_CASES=94
OLD_SCREENS=22
OLD=(thue-phi lich-su-muc-thue-phi lop-rieng nhat-ky-quan-tri bang-quyen-api bang-hang-du-cot-ten-cot du-lieu-thu-buoc)
# Every name asked for has to have passed: with several, one that is gone would leave the others green alone.
db() {
  local out rc=0 name
  need "$DB"
  out="$(passed npx vitest run -c vitest.db.config.ts "$DB" -t "$1" --reporter=verbose)" || rc=$?
  printf '%s\n' "$out"
  [ "$rc" -eq 0 ] || return "$rc"
  for name in ${1//|/ }; do
    printf '%s\n' "$out" | grep -E "✓.*$name" >/dev/null || { echo "no case ran: $name" >&2; return 3; }
  done
}
# The red side its «expected» promises, on a copy of the code: an eval that never turns red measures nothing.
red() { node "$(dirname "$0")/pha-thu.mjs" "$1"; }

case "${1:-}" in
  E1) db 'phi-ban-cu|phi-doc-mot-ban|giu-ban'; red E1 ;;
  E2) db 'phi-thieu-dau'; red E2 ;;
  E3) db 'doi-ten-giu-lua-chon'; red E3 ;;
  E4)
    need "$UI/layer-cell-edit.test.tsx" "$UI/layer-screen.test.tsx" "$UI/fee-part.test.tsx"
    passed npx vitest run "$UI/layer-cell-edit.test.tsx" "$UI/layer-screen.test.tsx" "$UI/fee-part.test.tsx" \
      --coverage.enabled=false --reporter=verbose
    red E4
    ;;
  E5) db 'lua-chon-ban-cu'; red E5 ;;
  E6) db 'cung-luc'; red E6 ;;
  E7) need "$SPEC"; passed npx playwright test -c playwright.db.config.ts "$SPEC" --reporter=list; red E7 ;;
  E8)
    node "$(dirname "$0")/bai-cu.mjs"
    db 'bam-lai'
    files=()
    for f in "${OLD[@]}"; do files+=("tests/db/$f.db.test.ts"); done
    need "${files[@]}" tests/e2e-db/thue-phi.spec.ts tests/e2e-db/lop-rieng.spec.ts
    RAN=$(mktemp)
    trap 'unlink "$RAN"' EXIT
    # The counter itself first: one case fewer has to be seen.
    if printf '      Tests  %s passed | 1 skipped (%s)\n' $((OLD_CASES - 1)) "$OLD_CASES" | counted thu "$OLD_CASES" 2>/dev/null; then
      echo "DO-HONG: the count does not see a case switched off" >&2
      exit 2
    fi
    passed npx vitest run -c vitest.db.config.ts "${files[@]}" --reporter=verbose | tee "$RAN"
    counted "tests/db" "$OLD_CASES" <"$RAN"
    passed npx playwright test -c playwright.db.config.ts tests/e2e-db/thue-phi.spec.ts tests/e2e-db/lop-rieng.spec.ts --reporter=list | tee "$RAN"
    counted "tests/e2e-db" "$OLD_SCREENS" <"$RAN"
    red E8
    ;;
  E9) need tests/cua-sua-so-ban.test.ts; passed npx vitest run tests/cua-sua-so-ban.test.ts --coverage.enabled=false --reporter=verbose ;;
  anh) need "$SPEC"; KHONG_DE_ANH=1 passed npx playwright test -c playwright.db.config.ts "$SPEC" -g "pictures for E10" --reporter=list ;;
  *) echo "unknown eval: ${1:-}" >&2; exit 2 ;;
esac
