#!/usr/bin/env bash
# Two-way grading of row 1w: the good run must be green with its `ok` line, and each break must be red with the line
# its eval pins. A break that comes out green is a check that cannot see the fault.
#   bash _acceptance/bo-thu-dang-nhap-duoi-tran/rang/hai-chieu.sh E2|E6|E7|E10
set -uo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/../../.." || exit 2
R=_acceptance/bo-thu-dang-nhap-duoi-tran/rang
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
  printf '%s\n' "$out" | tail -n 5
  if [ "$code" -ne 1 ] || ! printf '%s\n' "$out" | grep -qF "$want"; then
    echo "hai-chieu: break not caught — exit $code, «$want» not printed: $*"
    hong=1
  fi
}

case "${1:-}" in
  E2)
    lanh "1W-2 ok:" node "$R/phan.mjs"
    pha "1W-2 HONG: missing from the parts:" node "$R/phan.mjs" --pha
    ;;
  E6)
    lanh "1W-6 ok:" node "$R/do-luot.mjs"
    pha "1W-6 HONG: heavy work" node "$R/do-luot.mjs" --nen 47522724112
    pha "1W-6 HONG: red shows after" node "$R/do-luot.mjs" --nguong-phan 1
    pha "1W-6 HONG: no finished run of this branch measured the code at HEAD" node "$R/do-luot.mjs" --pha-khac
    pha "1W-6 HONG: HEAD differs from the run's commit outside the record" node "$R/do-luot.mjs" --run 47543455942 --pha-khac
    ;;
  E7)
    lanh "1W-7 ok:" node "$R/chay-lai.mjs"
    pha "1W-7 HONG: attempt 2 ran" node "$R/chay-lai.mjs" --pha
    pha "1W-7 HONG: rerun took" node "$R/chay-lai.mjs" --nguong 1
    ;;
  E10)
    lanh "1W-10 ok:" node "$R/khong-noi.mjs"
    pha "1W-10 HONG: weaker:" node "$R/khong-noi.mjs" --pha
    ;;
  *)
    echo "hai-chieu.sh: give E2, E6, E7 or E10" >&2
    exit 2
    ;;
esac
if [ "$hong" -ne 0 ]; then
  echo "hai-chieu: $1 HONG"
  exit 1
fi
echo "hai-chieu: $1 ok (good run green, every break red with its line)"
