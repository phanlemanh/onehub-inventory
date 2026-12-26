#!/usr/bin/env bash
# Commands of the record lien-he-da-gui-tim-va-the, one per eval, run from the repository root.
# Usage: bash _acceptance/lien-he-da-gui-tim-va-the/rang/chay.sh <E1|E2|E2b|E2c|E2d|E3|E3b|E3c|E3d|E4|E4b|E5|anh>
# E1b runs with E1. E3 to E3d and E4b need this record's lane DB first: make db-up DB_LANE=bh10 DB_PORT=5596 (the lane that
# takes the row may give its own). The test files, cau-doi.json, ky-vong-cu.mjs and goc.txt are written after the scope gate;
# until then a command exits 4 and names the missing file. «anh» takes the pictures of E8, no database.
set -euo pipefail
cd "$(dirname "$0")/../../.."
RANG=_acceptance/lien-he-da-gui-tim-va-the/rang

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
# vitest and Playwright read a path as a filter: a missing test file would let the others pass alone, so name it first.
need() {
  local f
  for f in "$@"; do [ -f "$f" ] || { echo "missing file: $f" >&2; return 4; }; done
}
export DB_LANE="${DB_LANE:-bh10}" DB_PORT="${DB_PORT:-5596}" DATABASE_URL= ANTHROPIC_API_KEY= NO_COLOR=1
RULE=tests/lien-he-o-tim.test.ts
SCREEN=tests/lien-he-o-tim.test.tsx
SPEC=tests/e2e/lien-he-o-tim.spec.ts
SPEC_DB=tests/e2e-db/lien-he-o-tim.spec.ts
OLD=(tests/e2e/lien-he.spec.ts tests/e2e/sua-go-xoa-du-lieu.spec.ts tests/e2e/nut-do-du-tuong-phan.spec.ts tests/e2e/luoi-mot-kieu.spec.ts
  tests/e2e/ma-can-khong-cat.spec.ts tests/e2e/bang-hang-keo-gian-cot.spec.ts tests/e2e/khung-luoi-3.spec.ts)
OLD_DB=(tests/e2e-db/lien-he.spec.ts tests/e2e-db/sua-go-xoa-du-lieu.spec.ts tests/e2e-db/xoa-du-lieu-khong-sot.spec.ts
  tests/e2e-db/dong-hop-xoa.spec.ts tests/e2e-db/screens.spec.ts
  tests/e2e-db/luoi-mot-kieu.spec.ts tests/e2e-db/khung-luoi-3.spec.ts)
GUARDS=(tests/mot-khoi-mot-kieu tests/khong-o-tim.test.ts tests/grid.test.tsx tests/behavior.test.tsx tests/contacts-screen-ui.test.tsx
  src/modules/contacts/ui/erase-item.test.tsx src/modules/contacts/ui/erase-paths.test.tsx tools/e2e_templates/e2e-templates.test.ts)
unit() { passed npx vitest run "$@" --coverage.enabled=false --reporter=verbose; }
pw() { passed npx playwright test "$@" --reporter=list; }
pw_db() { passed npx playwright test -c playwright.db.config.ts "$@" --reporter=list; }

case "${1:-}" in
  E1) need "$RULE" "$SCREEN"; unit "$RULE" "$SCREEN" ;;
  # playwright.config.ts has no 768 project: the cases of E2 set that width themselves.
  E2) need "$SPEC"; pw "$SPEC" --project=360 --project=414 --project=1024 --project=1440 -g "AC-1 ·" ;;
  E2b) need "$SPEC"; pw "$SPEC" --project=360 --project=414 -g "AC-7 ·" ;;
  E2c) need "$SPEC"; pw "$SPEC" --project=360 --project=1440 -g "AC-8 ·" ;;
  E2d) need "$SPEC"; pw "$SPEC" --project=1440 -g "AC-6 ·" ;;
  E3) need "$SPEC_DB"; pw_db "$SPEC_DB" --project=360 --project=1440 -g "AC-3 ·" ;;
  E3b) need "$SPEC_DB"; pw_db "$SPEC_DB" --project=1440 -g "AC-5 ·" ;;
  E3c) need "$SPEC_DB"; pw_db "$SPEC_DB" --project=360 -g "AC-7 ·" ;;
  E3d) need "$SPEC_DB"; pw_db "$SPEC_DB" --project=360 --project=1440 -g "AC-10 ·" ;;
  E4)
    need "$RANG/cau-doi.json" "$RANG/ky-vong-cu.mjs" "$RANG/goc.txt" "${OLD[@]}"
    node "$RANG/ky-vong-cu.mjs" --red
    node "$RANG/ky-vong-cu.mjs"
    pw "${OLD[@]}"
    ;;
  E4b) need "${OLD_DB[@]}"; pw_db "${OLD_DB[@]}" ;;
  E5) need "$SCREEN" "${GUARDS[@]}"; unit "${GUARDS[@]}" "$SCREEN" ;;
  anh) need "$SPEC"; O_TIM_ANH=1 pw "$SPEC" --project=1440 -g "pictures for E8" ;;
  *) echo "unknown eval: ${1:-}" >&2; exit 2 ;;
esac
