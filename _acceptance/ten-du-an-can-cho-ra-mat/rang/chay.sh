#!/usr/bin/env bash
# Commands of the record ten-du-an-can-cho-ra-mat (row DT-5a), one per eval, run from the repository root.
# Usage: bash _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh <E1..E8>
# Database evals run on lane H's Postgres unless DB_LANE and DB_PORT say otherwise.
set -euo pipefail
cd "$(dirname "$0")/../../.."

DBT=tests/db/ten-du-an-can-cho.db.test.ts
TREE=src/modules/listings/ui/geo-tree.test.ts
# The main this branch last merged (#357): a fixed commit, since a merge-base would move onto the branch once it merges.
# A merge of a newer main moves it in the same commit.
BASE=260847a7

# DATABASE_URL is blank: a developer's .env.local never reaches a measure.
lane() { DATABASE_URL= DB_LANE="${DB_LANE:-h}" DB_PORT="${DB_PORT:-5597}" "$@"; }
vt() { lane npx vitest run "$@" --coverage.enabled=false --reporter=verbose; }
# The case must have run: a name that matches nothing passes in silence otherwise.
named() {
  local want=$1 out
  shift
  out=$("$@" 2>&1) || { printf '%s\n' "$out"; return 1; }
  printf '%s\n' "$out"
  printf '%s\n' "$out" | grep -qE "✓.*$want" || { echo "case «$want» did not run" >&2; return 1; }
}
# Older test files keep every line they had on main; `added` files may only gain lines.
unchanged() { git diff --exit-code "$BASE" -- "$@" || { echo "an older test changed" >&2; return 1; }; }
only_added() {
  local gone
  gone=$(git diff --numstat "$BASE" -- "$1" | cut -f2)
  [ "${gone:-0}" = 0 ] || { echo "$1 lost $gone lines of main" >&2; return 1; }
}

case "${1:-}" in
  E1) named "mot ten" vt "$DBT" -t "mot ten:" ;;
  E2)
    out=$(lane npx playwright test -c playwright.db.config.ts tests/e2e-db/ten-du-an-can-cho.spec.ts \
      --project=360 --project=1440 --reporter=list 2>&1) || { printf '%s\n' "$out"; exit 1; }
    printf '%s\n' "$out"
    printf '%s\n' "$out" | grep -qE "^ *2 passed" || { echo "measured fewer than 2 widths" >&2; exit 1; }
    ;;
  E3) named "ban chep" vt "$DBT" -t "ban chep:" ;;
  E4)
    OLD=(tests/db/can-cho-khop-muon-du-an.db.test.ts tests/db/bang-hang-that.db.test.ts
      tests/db/danh-muc-thap-tang.db.test.ts tests/db/bang-hang-ma-can-tron.db.test.ts
      src/modules/listings/inventory-read.test.ts)
    unchanged "${OLD[@]}"
    named "nhu hom nay" vt "$DBT" -t "nhu hom nay:"
    named "giu phan khu" vt "$DBT" -t "giu phan khu:"
    named "thu tu" vt "$DBT" -t "thu tu:"
    vt "${OLD[@]}"
    ;;
  E5)
    named "hai san" vt "$DBT" -t "hai san:"
    named "nam nghin can cho" vt "$DBT" -t "nam nghin can cho:"
    ;;
  E6) named "nap ten" vt "$DBT" -t "nap ten:" ;;
  E7) TEN_DU_AN=1 named "at least one project" vt tests/ten-du-an-danh-muc.test.ts ;;
  E8)
    unchanged tests/dia-ly.test.tsx tests/bang-hang-phan-khu.test.tsx
    only_added "$TREE"
    named "khong ten toa" vt "$TREE"
    vt tests/dia-ly.test.tsx tests/bang-hang-phan-khu.test.tsx
    ;;
  *)
    echo "unknown eval: ${1:-}" >&2
    exit 2
    ;;
esac
