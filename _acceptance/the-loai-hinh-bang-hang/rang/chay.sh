#!/usr/bin/env bash
# Commands of the record the-loai-hinh-bang-hang, one per eval, run from the repository root.
# Usage: bash _acceptance/the-loai-hinh-bang-hang/rang/chay.sh <E1|E2|E2b|E2c|E2d|E3|E3b|E3c|E3d|E4|E4b|anh>
# E1b to E1e run with E1 (evals.yaml gives them the same command). E3 to E3d and E4b need this record's lane DB first:
# make db-up DB_LANE=u DB_PORT=5587. The test files, ky-vong-cu.mjs and goc.txt are written after the scope gate; until then a
# command exits 4 and names the missing file. «anh» takes the pictures of E8, no database.
# cau-doi.json is written before the gate: the old test lines this row may change, word for word, and what each becomes.
set -euo pipefail
cd "$(dirname "$0")/../../.."
RANG=_acceptance/the-loai-hinh-bang-hang/rang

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
export DB_LANE="${DB_LANE:-u}" DB_PORT="${DB_PORT:-5587}" DATABASE_URL= ANTHROPIC_API_KEY= NO_COLOR=1
RULE=tests/the-loai-hinh-bang-hang.test.ts
SCREEN=tests/the-loai-hinh-bang-hang.test.tsx
PAGE=tests/the-loai-hinh-bang-hang-trang.test.tsx
SPEC=tests/e2e/the-loai-hinh-bang-hang.spec.ts
SPEC_DB=tests/e2e-db/the-loai-hinh-bang-hang.spec.ts
OLD=(tests/e2e/bang-hang-mot-dong-cong-cu.spec.ts tests/e2e/luoi-mot-kieu.spec.ts tests/e2e/khung-luoi-nut.spec.ts
  tests/e2e/khung-luoi-3.spec.ts tests/e2e/the-dien-thoai.spec.ts tests/e2e/can-cu-tra-gia.spec.ts
  tests/e2e/ghi-cuoc-goi.spec.ts)
OLD_DB=(tests/e2e-db/goc-nhin.spec.ts tests/e2e-db/bang-hang-mot-dong-cong-cu.spec.ts)
pw() { passed npx playwright test "$@" --reporter=list; }
pw_db() { passed npx playwright test -c playwright.db.config.ts "$@" --reporter=list; }

case "${1:-}" in
  E1) need "$RULE" "$SCREEN" "$PAGE"; passed npx vitest run "$RULE" "$SCREEN" "$PAGE" --coverage.enabled=false --reporter=verbose ;;
  E2) need "$SPEC"; pw "$SPEC" --project=1024 --project=1440 -g "AC-7 ·" ;;
  E2b) need "$SPEC"; pw "$SPEC" --project=360 --project=414 --project=1440 -g "AC-8 ·" ;;
  E2c) need "$SPEC"; pw "$SPEC" --project=1440 -g "AC-3 ·" ;;
  E2d) need "$SPEC"; pw "$SPEC" --project=1440 -g "AC-2 ·" ;;
  E3) need "$SPEC_DB"; pw_db "$SPEC_DB" --project=1440 -g "AC-6 ·" ;;
  E3b) need "$SPEC_DB"; pw_db "$SPEC_DB" --project=1440 -g "AC-9 ·" ;;
  E3c) need "$SPEC_DB"; pw_db "$SPEC_DB" --project=1440 -g "AC-3 ·" ;;
  E3d) need "$SPEC_DB"; pw_db "$SPEC_DB" --project=1024 --project=1440 -g "AC-7 ·" ;;
  E4)
    need "$RANG/cau-doi.json" "$RANG/ky-vong-cu.mjs" "$RANG/goc.txt" "${OLD[@]}"
    node "$RANG/ky-vong-cu.mjs" --red
    node "$RANG/ky-vong-cu.mjs"
    pw "${OLD[@]}"
    ;;
  E4b) need "${OLD_DB[@]}"; pw_db "${OLD_DB[@]}" ;;
  anh) need "$SPEC"; THE_LOAI_ANH=1 pw "$SPEC" --project=1440 -g "pictures for E8" ;;
  *) echo "unknown eval: ${1:-}" >&2; exit 2 ;;
esac
