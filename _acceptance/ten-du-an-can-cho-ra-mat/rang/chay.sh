#!/usr/bin/env bash
# Commands of the record ten-du-an-can-cho-ra-mat (row DT-5a), one per eval, run from the repository root.
# Usage: bash _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh <E1..E12>
# Database evals run on lane H's Postgres unless DB_LANE and DB_PORT say otherwise.
set -euo pipefail
cd "$(dirname "$0")/../../.."

DBT=tests/db/ten-du-an-can-cho.db.test.ts
TREE=src/modules/listings/ui/geo-tree.test.ts
# The main this branch last merged (#379): a fixed commit, since a merge-base would move onto the branch once it merges.
# A merge of a newer main moves it in the same commit.
BASE=8b421ff0

# DATABASE_URL is blank: a developer's .env.local never reaches a measure.
lane() { DATABASE_URL= DB_LANE="${DB_LANE:-h}" DB_PORT="${DB_PORT:-5597}" "$@"; }
vt() { lane npx vitest run "$@" --coverage.enabled=false --reporter=verbose; }
# The unit configuration leaves tests/db out: those files run under their own.
vdb() { vt --config vitest.db.config.ts "$@"; }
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
  E1) named "mot ten" vdb "$DBT" -t "mot ten:" ;;
  E2)
    browser() {
      local want=$1 out
      shift
      out=$(lane npx playwright test -c playwright.db.config.ts tests/e2e-db/ten-du-an-can-cho.spec.ts \
        "$@" --reporter=list 2>&1) || { printf '%s\n' "$out"; return 1; }
      printf '%s\n' "$out"
      printf '%s\n' "$out" | grep -qE "^ *$want passed" || { echo "measured fewer than $want widths" >&2; return 1; }
    }
    browser 2 -g "a project given in Settings" --project=360 --project=1440
    # The project column at its opening width: the launch's names whole, so they read apart.
    browser 2 -g "shows each name of the launch whole" --project=1024 --project=1440
    ;;
  E3) named "ban chep" vdb "$DBT" -t "ban chep:" ;;
  E4)
    OLD=(tests/db/can-cho-khop-muon-du-an.db.test.ts tests/db/bang-hang-that.db.test.ts
      tests/db/danh-muc-thap-tang.db.test.ts tests/db/bang-hang-ma-can-tron.db.test.ts)
    UNIT=src/modules/listings/inventory-read.test.ts
    unchanged "${OLD[@]}" "$UNIT"
    named "nhu hom nay" vdb "$DBT" -t "nhu hom nay:"
    named "giu phan khu" vdb "$DBT" -t "giu phan khu:"
    named "thu tu" vdb "$DBT" -t "thu tu:"
    vdb "${OLD[@]}"
    vt "$UNIT"
    ;;
  E5)
    named "hai san" vdb "$DBT" -t "hai san:"
    named "nam nghin can cho" vdb "$DBT" -t "nam nghin can cho:"
    ;;
  E6)
    named "nap ten: a file that only names" vdb "$DBT" -t "nap ten: a file that only names"
    named "nap ten: the files of db/danh-muc/ fill" vdb "$DBT" -t "nap ten: the files of db/danh-muc/ fill"
    named "nap ten: the files of db/danh-muc/ change nothing" vdb "$DBT" \
      -t "nap ten: the files of db/danh-muc/ change nothing"
    ;;
  E7) TEN_DU_AN=1 named "at least one project" vt tests/ten-du-an-danh-muc.test.ts ;;
  E8)
    unchanged tests/dia-ly.test.tsx tests/bang-hang-phan-khu.test.tsx
    only_added "$TREE"
    named "khong ten toa" vt "$TREE"
    vt tests/dia-ly.test.tsx tests/bang-hang-phan-khu.test.tsx
    ;;
  E10)
    ASK=tests/db/can-cho-hoi-quyen-mot-lan.db.test.ts
    for c in "ai doc gi" "doi vai" "mot luat" "mot lan"; do named "$c" vdb "$ASK" -t "$c:"; done
    # The whole isolation suite: it pins every rule's exact text, this one included, and must go red on its break files.
    lane bash db/scripts/cach-ly.sh
    ;;
  E11) vt tests/ten-du-an-cot.test.ts ;;
  E12)
    # The signed test of row bang-hang-ma-can-tron, as main has it: «Về tay» stays in the frame beside long unit codes.
    OLD=tests/e2e-db/bang-hang-ma-can-tron.spec.ts
    unchanged "$OLD"
    out=$(lane npx playwright test -c playwright.db.config.ts "$OLD" -g "1440: every unit code shows whole" \
      --project=1440 --reporter=list 2>&1) || { printf '%s\n' "$out"; exit 1; }
    printf '%s\n' "$out"
    printf '%s\n' "$out" | grep -qE "^ *1 passed" || { echo "the old width case did not run" >&2; exit 1; }
    ;;
  *)
    echo "unknown eval: ${1:-}" >&2
    exit 2
    ;;
esac
