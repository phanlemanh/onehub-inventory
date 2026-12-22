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

# every_db: all of tests/db. One after another they take over an hour, so files that are independent run in three lanes;
# those that touch the roles of the cluster, share a database name with another file or measure time run alone after them.
# Every file must have passed in exactly one lane: fewer files than the folder holds is red.
every_db() {
  local out=.acceptance-runs/ma-can-khong-co-day/moi-bai-csdl bad=0 n pids=() all ran
  mkdir -p "$out"
  python3 - "$out" <<'PY'
import glob, pathlib, re, sys
ALONE = re.compile(r"(vai-|mat-khau|chu-khong|thu-quyen|cach-ly|sao-luu|migrate|khoa-ban-giao|moi-nguoi|dang-nhap|bang-quyen|hoan-tac-lan-nhap-lon|khoa-khop-can)")
TOGETHER = re.compile(r"(nhap-tep-ghep-cot|ghep-cot-noi-ro)")  # one database name between them
files = sorted(glob.glob("tests/db/*.db.test.ts"))
name = lambda f: f.split("/")[-1]
lanes = {"alone": [f for f in files if ALONE.match(name(f))], "a": [f for f in files if TOGETHER.match(name(f))], "b": [], "c": []}
for f in sorted(set(files) - set(lanes["alone"]) - set(lanes["a"]), key=lambda f: -pathlib.Path(f).stat().st_size):
    min((lanes[n] for n in "abc"), key=lambda l: sum(pathlib.Path(x).stat().st_size for x in l)).append(f)
for n, l in lanes.items():
    pathlib.Path(sys.argv[1], f"{n}.txt").write_text("\n".join(l) + "\n")
PY
  # shellcheck disable=SC2046
  for n in a b c; do vdb $(cat "$out/$n.txt") >"$out/$n.log" 2>&1 & pids+=($!); done
  for n in "${pids[@]}"; do wait "$n" || bad=1; done
  # shellcheck disable=SC2046
  vdb $(cat "$out/alone.txt") >"$out/alone.log" 2>&1 || bad=1
  for n in a b c alone; do cat "$out/$n.log"; done
  all=$(find tests/db -maxdepth 1 -name '*.db.test.ts' | wc -l)
  ran=$(sed $'s/\x1b\\[[0-9;]*m//g' "$out"/{a,b,c,alone}.log | sed -nE 's/^ *Test Files .*[^0-9]([0-9]+) passed.*/\1/p' | paste -sd+ - | bc)
  echo "every_db: $((ran + 0)) of $((all + 0)) test files passed"
  [ "$bad" = 0 ] && [ "$((ran + 0))" = "$((all + 0))" ]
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
    every_db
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
