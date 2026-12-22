#!/usr/bin/env bash
# Commands of the record ma-can-khong-co-day (row DT-9), one per eval, run from the repository root.
# Usage: bash _acceptance/ma-can-khong-co-day/rang/chay.sh <E1..E13|anh>
# No eval takes a picture, so a grading run never rewrites the images E10 reads; `anh` takes them, once, before grading.
set -euo pipefail
cd "$(dirname "$0")/../../.."

T=tests/ma-can-khong-co-day
DBT=tests/db/ma-can-khong-co-day.db.test.ts

# DATABASE_URL is blank: a developer's .env.local never reaches a measure. Lane B has its own Postgres on 5584.
lane() { DATABASE_URL= DB_LANE="${DB_LANE:-b}" DB_PORT="${DB_PORT:-5584}" "$@"; }
# One database eval at a time: the grading round starts them side by side, and two runs of one test file drop each
# other's scratch database. The kernel holds the lock on descriptor 9 while this script or a child of it lives.
one_at_a_time() {
  mkdir -p .acceptance-runs/ma-can-khong-co-day
  exec 9>.acceptance-runs/ma-can-khong-co-day/csdl.lock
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

# browser <how many must pass> <title> <project>...: fewer passes than asked is red.
browser() {
  local want=$1 title=$2 out
  shift 2
  need tests/e2e-db/ma-can-khong-co-day.spec.ts
  out=$(lane npx playwright test -c playwright.db.config.ts tests/e2e-db/ma-can-khong-co-day.spec.ts -g "$title" \
    "${@/#/--project=}" --reporter=list 2>&1) || { printf '%s\n' "$out"; exit 1; }
  printf '%s\n' "$out"
  printf '%s\n' "$out" | grep -qE "^ *$want passed" || { echo "fewer than $want cases passed" >&2; exit 1; }
}

case "${1:-}" in E3 | E4 | E5 | E6 | E8 | E9 | E11 | E12 | E13 | anh) one_at_a_time ;; esac

case "${1:-}" in
  E1)
    group "tep dung" vt "$T.test.ts"
    group "tep sai" vt "$T.test.ts"
    ;;
  E2)
    group "doc ma" vt "$T.test.ts"
    OLD=(src/modules/catalog/unit-code.test.ts src/modules/catalog/resolve.test.ts tests/ma-can-thap-tang.test.ts)
    need "${OLD[@]}"
    vt "${OLD[@]}"
    ;;
  E3) group "nap" vdb "$DBT" ;;
  E4)
    group "rang buoc" vdb "$DBT"
    group "do sql" vdb "$DBT"
    ;;
  E5) group "tra ma" vdb "$DBT" ;;
  E6)
    group "tu khop" vdb "$DBT"
    group "mot lan chao" vdb tests/db/mot-can-mot-lan-chao.db.test.ts
    ;;
  E7)
    group "noi" vt "$T-noi.test.ts"
    group "nhom" vt "$T-nhom.test.ts"
    group "dong nhom" vt "$T-luoi.test.tsx"
    ;;
  E8)
    group "doan loai hinh" vt "$T.test.ts"
    group "cau" vt "$T-man.test.ts"
    group "bang ca" vt "$T-bang-ca.test.ts"
    group "ten can" vdb "$DBT"
    group "doc that" vdb "$DBT"
    ;;
  E13)
    group "phan khach" vt "$T-man.test.ts"
    group "phan khach" vdb "$DBT"
    ;;
  E9)
    browser 4 "places and groups" 360 414 1024 1440
    browser 4 "find, read and send" 360 414 1024 1440
    ;;
  E11)
    lane bash db/scripts/cach-ly.sh
    group "vai api" vdb "$DBT"
    vdb
    ;;
  E12)
    python3 _acceptance/ma-can-khong-co-day/rang/bai-cu.py
    OLD_UNIT=(tests/danh-muc-thap-tang.test.ts tests/ma-can-thap-tang.test.ts tests/bang-hang-ma-can-tron*.test.ts*
      tests/du-an-cho-khop*.test.ts* tests/bo-truong-theo-loai-hinh*.test.ts* tests/dat-va-duong-thap-tang*.test.ts*)
    OLD_DB=(tests/db/danh-muc.db.test.ts tests/db/danh-muc-thap-tang.db.test.ts tests/db/bang-hang-ma-can-tron.db.test.ts
      tests/db/du-an-cho-khop.db.test.ts tests/db/bo-truong-theo-loai-hinh.db.test.ts
      tests/db/dat-va-duong-thap-tang.db.test.ts)
    need "${OLD_UNIT[@]}" "${OLD_DB[@]}"
    vt "${OLD_UNIT[@]}"
    vdb "${OLD_DB[@]}"
    ;;
  anh)
    export MA_CAN_ANH=1
    browser 4 "anh:" 360 414 1024 1440
    (cd _acceptance/ma-can-khong-co-day/evidence && ls ./*.png) | sed 's|^\./|_acceptance/ma-can-khong-co-day/evidence/|' \
      >_acceptance/ma-can-khong-co-day/evidence/anh.txt
    ;;
  *)
    echo "unknown eval: ${1:-}" >&2
    exit 2
    ;;
esac
