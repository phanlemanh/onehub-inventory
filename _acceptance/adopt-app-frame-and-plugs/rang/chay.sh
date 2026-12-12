#!/usr/bin/env bash
# Commands of this record that are not shared repository commands (LENH-HO-SO).
#   chay.sh frame     AC-2 measure
#   chay.sh plugs     AC-3 measure
#   chay.sh rules     AC-4 measure
#   chay.sh audit     AC-5 measure
#   chay.sh shape     AC-7 measure
#   chay.sh two-way   every measure, green on the repository and red on broken copies
set -euo pipefail
cd "$(dirname "$0")/../../.."
HERE=_acceptance/adopt-app-frame-and-plugs/rang
case "${1:-}" in
  frame | plugs | rules | audit | shape) node "$HERE/kiem.mjs" "$1" ;;
  two-way) node --test "$HERE/hai-chieu.mjs" ;;
  *) echo "usage: chay.sh frame|plugs|rules|audit|shape|two-way" >&2; exit 2 ;;
esac
