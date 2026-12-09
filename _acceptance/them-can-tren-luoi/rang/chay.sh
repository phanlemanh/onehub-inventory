#!/usr/bin/env bash
# Commands of the record them-can-tren-luoi (roadmap row 12b), one per eval, run from the repository root.
# Usage: bash _acceptance/them-can-tren-luoi/rang/chay.sh <E-id>
# Database measures run on lane A of batch studio: DB_LANE=a, DB_PORT=5583 unless the caller sets them. A measure whose
# test is not written yet exits 1 with «chưa dựng», so a missing test can never pass.
#
# Every measure that touches that Postgres runs one at a time (the same rule as _acceptance/them-can/rang/chay.sh): each
# takes the record's one lock and waits while another holds it; the evals that wait declare long_running. The pictures
# of E16 (E16-chup) are taken under the same lock and behind the spec's capture flag THEM_CAN_TREN_LUOI_CHUP, so the
# record guard of another run never sees them land in _acceptance/. The lock lives outside the repository.
set -euo pipefail
cd "$(dirname "$0")/../../.."

export DB_LANE="${DB_LANE:-a}" DB_PORT="${DB_PORT:-5583}"
DB_TEST=tests/db/them-can-tren-luoi.db.test.ts
E2E_TEST=tests/e2e-db/them-can-tren-luoi.spec.ts
need() { for f in "$@"; do [ -f "$f" ] || { echo "chưa dựng: $f"; exit 1; }; done; }
db() { need "$DB_TEST"; npx vitest run -c vitest.db.config.ts "$DB_TEST" -t "$1" --reporter=verbose; }
e2e() { need "$E2E_TEST"; npx playwright test -c playwright.db.config.ts "$E2E_TEST" -g "$1" --reporter=list; }

KHOA="${THEM_CAN_TREN_LUOI_KHOA:-/tmp/onehub-them-can-tren-luoi-khoa-${DB_PORT}}"
CHO_TOI_DA_GIAY=$((45 * 60))
mkdir -p "$KHOA"

# The holder of the lock is alive. A lock without its pid yet is being taken right now: alive.
song() {
  [ -d "$KHOA/rieng" ] || return 1
  local p
  p="$(cat "$KHOA/rieng/pid" 2>/dev/null || true)"
  [ -z "$p" ] && return 0
  kill -0 "$p" 2>/dev/null && return 0
  rm -rf "$KHOA/rieng"
  return 1
}
# One database measure at a time: wait for the lock, hold it until this script exits.
khoa() {
  local bat_dau da_bao=0
  bat_dau=$(date +%s)
  until mkdir "$KHOA/rieng" 2>/dev/null; do
    if song; then
      [ "$da_bao" = 1 ] || echo "chay.sh: chờ — một phép đo cơ sở dữ liệu khác của hồ sơ đang chạy (khoá $KHOA)" >&2
      da_bao=1
      if [ $(($(date +%s) - bat_dau)) -ge "$CHO_TOI_DA_GIAY" ]; then
        echo "chay.sh: chờ quá $((CHO_TOI_DA_GIAY / 60)) phút; không chạy" >&2
        exit 3
      fi
      sleep 2
    fi
  done
  echo $$ >"$KHOA/rieng/pid"
  trap 'rm -rf "$KHOA/rieng"' EXIT
}

case "${1:-}" in
  E1) khoa; db "vai khong quyen" ;;
  E2) khoa; e2e "dong trong theo vai" ;;
  E3) khoa; db "goi y moi can mot lan" ;;
  E4) khoa; e2e "goi y o dong trong" ;;
  E5) khoa; e2e "enter them can" ;;
  E6) khoa; e2e "khong tao lang le" ;;
  E7) khoa; db "xem truoc dan" ;;
  E8) khoa; e2e "dan vao dong trong" ;;
  E9) khoa; e2e "ap huy hoan tac|cot dan" ;;
  E10) khoa; e2e "dan tran va vai khong quyen" ;;
  E11) khoa; e2e "truong nhom" ;;
  E12) khoa; e2e "dien thoai" ;;
  E13) khoa; db "lay lai gia" ;;
  E17) khoa; e2e "nhanh bien" ;;
  E16-chup)
    khoa
    need "$E2E_TEST"
    mkdir -p _acceptance/them-can-tren-luoi/evidence/ui
    THEM_CAN_TREN_LUOI_CHUP=_acceptance/them-can-tren-luoi/evidence/ui npx playwright test -c playwright.db.config.ts \
      "$E2E_TEST" -g 'chup them can tren luoi' --project=1440 --project=360 --reporter=list
    ;;
  *) echo "chay.sh: unknown eval '${1:-}'" >&2; exit 2 ;;
esac
