#!/usr/bin/env bash
# Commands of the record du-an-cho-khop (row DT-5), one per eval, run from the repository root.
# Usage: bash _acceptance/du-an-cho-khop/rang/chay.sh <E1..E12|anh>
# No eval takes a picture, so a grading run never rewrites the images E13 reads; `anh` takes them, once, before grading.
set -euo pipefail
cd "$(dirname "$0")/../../.."

RANG=_acceptance/du-an-cho-khop/rang
DBT=tests/db/du-an-cho-khop.db.test.ts
# The main this branch last merged: a fixed commit, since a merge-base would move onto the branch once it merges. A merge
# of a newer main moves it in the same commit.
BASE=4102bc80bd59ba14447e71f6d3304141af7b7a75

# DATABASE_URL is blank: a developer's .env.local never reaches a measure. Lane B has its own Postgres on 5584.
lane() { DATABASE_URL= DB_LANE="${DB_LANE:-b}" DB_PORT="${DB_PORT:-5584}" "$@"; }
# One database eval at a time: the grading round starts them side by side, and two runs of one test file drop each
# other's scratch database. The kernel holds the lock on descriptor 9 while this script or a child of it lives.
one_at_a_time() {
  mkdir -p .acceptance-runs/du-an-cho-khop
  exec 9>.acceptance-runs/du-an-cho-khop/csdl.lock
  python3 -c 'import fcntl; fcntl.flock(9, fcntl.LOCK_EX)'
}
need() { for f in "$@"; do [ -f "$f" ] || { echo "missing test file $f" >&2; exit 1; }; done; }
vt() { lane npx vitest run "$@" --coverage.enabled=false --reporter=verbose; }
# The unit configuration leaves tests/db out: those files run under their own.
vdb() { vt --config vitest.db.config.ts "$@"; }
# group <describe> <runner> <file>: the group must have run; a name that matches nothing passes in silence otherwise.
group() {
  local want=$1 run=$2 file=$3 out
  need "$file"
  out=$("$run" "$file" -t "$want" 2>&1) || { printf '%s\n' "$out"; exit 1; }
  printf '%s\n' "$out"
  printf '%s\n' "$out" | grep -qE "✓.*$want" || { echo "group «$want» did not run" >&2; exit 1; }
}
# browser <how many must pass> <title> <project>..., on SPEC when it is set: fewer passes than widths asked is red.
browser() {
  local want=$1 title=$2 out
  shift 2
  out=$(lane npx playwright test -c playwright.db.config.ts "${SPEC:-tests/e2e-db/du-an-cho-khop.spec.ts}" -g "$title" \
    "${@/#/--project=}" --reporter=list 2>&1) || { printf '%s\n' "$out"; exit 1; }
  printf '%s\n' "$out"
  printf '%s\n' "$out" | grep -qE "^ *$want passed" || { echo "measured fewer than $want widths" >&2; exit 1; }
}

case "${1:-}" in E2 | E3 | E5 | E6 | E7 | E8 | E9 | E10 | E11 | E12 | anh) one_at_a_time ;; esac

case "${1:-}" in
  E1) group "project search" vt tests/du-an-cho-khop.test.ts ;;
  E2) browser 2 "AC-1 · pick or create a project" 360 1440 ;;
  # E16 reads the same run for the server side of AC-1: what its search door answers, and what its save writes.
  E3)
    group "AC-1 · the search door" vdb "$DBT"
    group "AC-2 · the unit carries the project" vdb "$DBT"
    ;;
  E4)
    group "ask before creating" vt tests/du-an-cho-khop-o.test.tsx
    group "AC-6 · the assign dialog uses the project field" vt tests/du-an-cho-khop-gan.test.tsx
    group "AC-1 · the project in the add-unit draft" vt tests/du-an-cho-khop-man.test.tsx
    ;;
  E5) group "AC-3 · one project per name" vdb "$DBT" ;;
  E6)
    group "AC-4 · read order" vdb "$DBT"
    browser 2 "AC-4 · one name everywhere" 360 1440
    ;;
  E7) browser 2 "AC-5 · change it in the record" 360 1440 ;;
  E8) group "AC-5 · the unit changes, once" vdb "$DBT" ;;
  E9)
    group "AC-6 · one project for many units" vdb "$DBT"
    browser 1 "AC-6 · one project for three units in Settings" 1440
    ;;
  E10)
    group "AC-7 · the catalog grows" vdb "$DBT"
    python3 "$RANG/mot-luat-ten.py"
    ;;
  E11)
    lane bash db/scripts/cach-ly.sh
    group "AC-8 · two companies" vdb "$DBT"
    group "AC-8 · link stays in the company" vdb "$DBT"
    group "AC-8 · rules of company projects ask once" vdb tests/db/du-an-cho-hoi-quyen-mot-lan.db.test.ts
    ;;
  E12)
    python3 "$RANG/bai-cu.py" "$BASE"
    # Rule L3 of decision 0056: every red sentence the record pins has a break that says it.
    python3 "$RANG/cau-do.py"
    OLD_DB=(tests/db/them-can.db.test.ts tests/db/them-can-tren-luoi.db.test.ts
      tests/db/can-cho-khop-muon-du-an.db.test.ts tests/db/nap-tep-ap-theo-lo.db.test.ts
      tests/db/nap-tep-ap-giong-truoc.db.test.ts tests/db/nhap-excel.db.test.ts tests/db/nhap-tep-*.db.test.ts
      tests/db/ten-du-an-can-cho.db.test.ts)
    OLD_UNIT=(src/modules/company-config/ui/layer-screen.test.tsx tests/them-can*.test.ts tests/nhap-tep*.test.ts*
      tests/nap-tep*.test.ts* tests/nhap-excel-*.test.ts* src/modules/listings/ui/listing-paste.test.ts)
    need "${OLD_DB[@]}" "${OLD_UNIT[@]}"
    vt "${OLD_UNIT[@]}"
    vdb "${OLD_DB[@]}"
    SPEC=tests/e2e-db/thap-tang.spec.ts browser 2 "list agent assigns a project" 360 1440
    SPEC=tests/e2e-db/ten-du-an-can-cho.spec.ts browser 2 "a project given in Settings" 360 1440
    # Pasting from a Sheet, on the screens without a database: their own configuration.
    out=$(lane npx playwright test tests/e2e/dan-tu-excel.spec.ts --reporter=list 2>&1) || { printf '%s\n' "$out"; exit 1; }
    printf '%s\n' "$out"
    printf '%s\n' "$out" | grep -qE "^ *[1-9][0-9]* passed" || { echo "no paste from a Sheet ran" >&2; exit 1; }
    browser 2 "AC-9 · old paths stay: a unit without a project" 360 1440
    browser 4 "AC-9 · old paths stay: the field in its three places" 360 414 1024 1440
    browser 4 "AC-9 · old paths stay: a long project name" 360 414 1024 1440
    ;;
  anh)
    export DU_AN_ANH=1
    browser 2 "anh: the field's three answers" 360 1440
    browser 4 "anh: Settings beside the inventory" 360 414 1024 1440
    ;;
  *)
    echo "unknown eval: ${1:-}" >&2
    exit 2
    ;;
esac
