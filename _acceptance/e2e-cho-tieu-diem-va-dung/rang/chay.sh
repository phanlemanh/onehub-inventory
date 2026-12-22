#!/usr/bin/env bash
# Grading commands of e2e-cho-tieu-diem-va-dung, one case per eval id, run from any folder.
# E1, E3, E5: the case as the merge-base wrote it goes red under the injection, at the pinned message, and the fixed
# case goes green under the same injection (doi-chieu.mjs). E2, E4: the class sweep and its red direction (kiem-lop.mjs).
# E6: no check dropped or loosened, and its red direction (kiem-bo.mjs). E7: the three cases with no injection at every
# width the config runs them, two more runs at 1440 for the two e2e cases. E8: the row's area (vung.mjs).
# The e2e-db cases run on the lane's Postgres: DB_LANE and DB_PORT from the environment, q and 5617 when unset.
# Logs go under .acceptance-runs/e2e-cho-tieu-diem-va-dung/.
set -euo pipefail
cd "$(dirname "$0")/../../.."
T=e2e-cho-tieu-diem-va-dung
R="_acceptance/$T/rang"
LOG=".acceptance-runs/$T/log"
mkdir -p "$LOG"
export DB_LANE="${DB_LANE:-q}" DB_PORT="${DB_PORT:-5617}" DATABASE_URL=

# Runs doi-chieu into a log named $1; the rest are its arguments. Its own exit code 2 (no report) stops the eval.
chay() {
  local name="$1"
  shift
  node "$R/doi-chieu.mjs" "$@" >"$LOG/$name.log" 2>&1 || {
    tail -20 "$LOG/$name.log"
    echo "doi-chieu failed: $name"
    return 2
  }
  grep -E "^(space|ac9|toast) " "$LOG/$name.log" || true
}
# Two-way: case $1, injection $2, project $3, pinned words of the red side $4.
hai_chieu() {
  chay "$1-cu" "$1" cu "$2" --project "$3"
  node "$R/ket.mjs" do "$LOG/$1-cu.log" "$4"
  chay "$1-moi" "$1" moi "$2" --project "$3"
  node "$R/ket.mjs" xanh "$LOG/$1-moi.log"
}

case "${1:-}" in
  E1) hai_chieu space DELAY_RAF=150 1440 record-panel ;;
  E2)
    node "$R/kiem-lop.mjs" --lop A
    node "$R/kiem-lop.mjs" --thu
    # Row 2 in the browser: the fix without its wait before ArrowDown goes red at the focused cell under late frames.
    chay space-bo-hang2 space moi-bo-hang2 DELAY_RAF=150 --project 1440
    node "$R/ket.mjs" do "$LOG/space-bo-hang2.log" data-cell-focused
    ;;
  E3) hai_chieu ac9 DELAY_RAF=150 1440 status=Active ;;
  E4)
    node "$R/kiem-lop.mjs"
    node "$R/kiem-lop.mjs" --thu
    ;;
  E5)
    hai_chieu toast SLOW_TOAST 360 color-contrast
    # dungYen alone is not enough: the fix without the toast's final-state wait goes red at the same check.
    chay toast-bo-toast toast moi-bo-toast SLOW_TOAST --project 360
    node "$R/ket.mjs" do "$LOG/toast-bo-toast.log" color-contrast
    ;;
  E6)
    node "$R/kiem-bo.mjs"
    node "$R/kiem-bo.mjs" --thu
    ;;
  E7)
    for ca in space ac9; do
      chay "$ca-thuong" "$ca" moi none
      node "$R/ket.mjs" du "$LOG/$ca-thuong.log"
      chay "$ca-thuong-1440" "$ca" moi none --project 1440 --repeat 2
      node "$R/ket.mjs" du "$LOG/$ca-thuong-1440.log"
    done
    chay toast-thuong toast moi none
    node "$R/ket.mjs" du "$LOG/toast-thuong.log"
    ;;
  E8)
    node "$R/vung.mjs"
    node "$R/vung.mjs" --thu
    ;;
  *)
    echo "usage: chay.sh E1..E8" >&2
    exit 2
    ;;
esac
