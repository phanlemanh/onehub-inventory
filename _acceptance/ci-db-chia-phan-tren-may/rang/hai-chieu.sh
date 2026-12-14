#!/usr/bin/env bash
# Two-way grading of row 1z: the good run must be green with its `ok` line, and each break must be red with the line
# its eval pins. A break that comes out green is a check that cannot see the fault.
#   bash _acceptance/ci-db-chia-phan-tren-may/rang/hai-chieu.sh E7|E8|E9
# E7 and E8 read the measurement folder do/ of the record; DO=<folder> reads another one (rang/mau/dung.mjs builds a
# sample, to run these checks before the measurement exists).
set -uo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/../../.." || exit 2
R=_acceptance/ci-db-chia-phan-tren-may/rang
do_=()
[ -n "${DO:-}" ] && do_=(--do "$DO")
hong=0

# lanh <ok text> <command…>: exit 0 and the ok line.
lanh() {
  local want="$1"
  shift
  local out code
  out="$("$@" 2>&1)"
  code=$?
  printf '%s\n' "$out"
  if [ "$code" -ne 0 ] || ! printf '%s\n' "$out" | grep -qF "$want"; then
    echo "hai-chieu: good run HONG — exit $code, or «$want» not printed: $*"
    hong=1
  fi
}
# pha <pinned text> <command…>: exit 1 and the pinned line.
pha() {
  local want="$1"
  shift
  local out code
  out="$("$@" 2>&1)"
  code=$?
  printf '%s\n' "$out" | tail -n 3
  if [ "$code" -ne 1 ] || ! printf '%s\n' "$out" | grep -qF "$want"; then
    echo "hai-chieu: break not caught — exit $code, «$want» not printed: $*"
    hong=1
  fi
}

case "${1:-}" in
  E7)
    lanh "1Z-7 ok:" node "$R/so-tung-bai.mjs" ${do_[@]+"${do_[@]}"}
    pha "1Z-7 HONG: missing:" node "$R/so-tung-bai.mjs" ${do_[@]+"${do_[@]}"} --pha bo-bai
    pha "1Z-7 HONG: chia-phan-only:" node "$R/so-tung-bai.mjs" ${do_[@]+"${do_[@]}"} --pha chi-chia-phan
    pha "1Z-7 HONG: dirty tree" node "$R/so-tung-bai.mjs" ${do_[@]+"${do_[@]}"} --pha cay-ban
    pha "differs from HEAD on: package-lock.json" node "$R/so-tung-bai.mjs" ${do_[@]+"${do_[@]}"} --pha doi-lock
    pha ", tests/e2e-db/" node "$R/so-tung-bai.mjs" ${do_[@]+"${do_[@]}"} --pha doi-ten
    ;;
  E8)
    lanh "1Z-8 ok:" node "$R/so-tung-bai.mjs" ${do_[@]+"${do_[@]}"} --phut
    pha "1Z-8 HONG: default" node "$R/so-tung-bai.mjs" ${do_[@]+"${do_[@]}"} --phut --pha mac-dinh
    pha "1Z-8 HONG: not lowered" node "$R/so-tung-bai.mjs" ${do_[@]+"${do_[@]}"} --phut --pha khong-ha
    pha "1Z-8 HONG: slower" node "$R/so-tung-bai.mjs" ${do_[@]+"${do_[@]}"} --phut --pha cham
    pha "1Z-8 HONG: default lowered to 2 without a line" node "$R/so-tung-bai.mjs" ${do_[@]+"${do_[@]}"} --phut --pha bo-dong-so
    pha "1Z-8 HONG: default lowered to 2 without a line" node "$R/so-tung-bai.mjs" ${do_[@]+"${do_[@]}"} --phut --pha bo-dong-ha
    ;;
  E9)
    lanh "1Z-9 ok:" node "$R/khong-noi.mjs"
    pha "1Z-9 HONG: weaker:" node "$R/khong-noi.mjs" --pha
    ;;
  *)
    echo "hai-chieu.sh: give E7, E8 or E9" >&2
    exit 2
    ;;
esac
if [ "$hong" -ne 0 ]; then
  echo "hai-chieu: $1 HONG"
  exit 1
fi
echo "hai-chieu: $1 ok (good run green, every break red with its line)"
