#!/usr/bin/env bash
# Commands of the record bai-kiem-da-gui-tren-linux, one per eval, run from anywhere.
# Usage: bash _acceptance/bai-kiem-da-gui-tren-linux/rang/chay.sh <E1|E2|E3|E4|vua>
set -euo pipefail
cd "$(dirname "$0")/../../.."
export NO_COLOR=1 DATABASE_URL="" MIGRATE_DATABASE_URL=""
unset FORCE_COLOR CI
HERE=_acceptance/bai-kiem-da-gui-tren-linux/rang
# A browser measure works in a folder and a container of its own, and both go at the end, also of a run that was stopped.
browser() {
  DA_GUI_TAM="$(mktemp -d)"
  DA_GUI_HOP="da-gui-linux-$$"
  export DA_GUI_TAM DA_GUI_HOP
  trap 'node "$HERE/thu.mjs" clean' EXIT
  trap 'exit 130' INT TERM HUP
  node "$HERE/thu.mjs" "$1"
}
case "${1:-}" in
  E1) exec node "$HERE/doi.mjs" ;;
  E2) browser widths ;;
  E3) browser axe ;;
  E4) browser words ;;
  vua) exec node "$HERE/thu.mjs" fit ;;
  *) echo "chay.sh: E1, E2, E3, E4 or vua" >&2; exit 2 ;;
esac
