# shellcheck shell=bash
# One turn at a time on the isolation runner (row 18d, S4-r2). E12 runs db/scripts/cach-ly.sh and the tests/db step of E15
# runs the cases that start cach-ly themselves (cach-ly.db.test.ts E9b, cach-ly-hai-luot.db.test.ts), both on this lane's
# Postgres. Grading starts every eval at once, so the two overlapped and E15's control run timed out at 300 s (S4-r2) or
# 480 s (trial at 8a0956488). `mot_luot <command…>` runs the command while it holds one lock directory; the other waits.
# It changes only when the command runs: the command, its exit code and what it measures are the same.
# Sourced by chay.sh and by khoa-doi-chung.sh, which proves both directions.

KHOA_CACH_LY="${KHOA_CACH_LY:-.acceptance-runs/nhan-can-va-doi-nguoi-giu/khoa-cach-ly}"

# The lock is free, or left by a run that no longer lives (killed with -9, so no trap ran).
khoa_bo_lai() {
  local p
  p="$(cat "$KHOA_CACH_LY/pid" 2>/dev/null || true)"
  [ -n "$p" ] && ! kill -0 "$p" 2>/dev/null
}

mot_luot() {
  mkdir -p "$(dirname "$KHOA_CACH_LY")"
  until mkdir "$KHOA_CACH_LY" 2>/dev/null; do
    # Known limit: two waiters that both find a dead holder may race on the removal; grading has two holders only.
    if khoa_bo_lai; then rm -rf "$KHOA_CACH_LY"; continue; fi
    sleep 2
  done
  echo "$$" > "$KHOA_CACH_LY/pid"
  echo "khoa-cach-ly: giữ khoá (pid $$): $*" >&2
  trap 'rm -rf "$KHOA_CACH_LY"' EXIT
  trap 'exit 130' INT
  trap 'exit 143' TERM
  trap 'exit 129' HUP
  local code=0
  "$@" || code=$?
  rm -rf "$KHOA_CACH_LY"
  trap - EXIT INT TERM HUP
  echo "khoa-cach-ly: nhả khoá (pid $$, mã $code)" >&2
  return "$code"
}
