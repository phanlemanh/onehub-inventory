#!/usr/bin/env bash
# Commands of the record trang-khach (roadmap row 17), one per eval, run from the repository root.
# Usage: bash _acceptance/trang-khach/rang/chay.sh <E-id>
# Database measures run on lane I of batch macbook: DB_LANE=i, DB_PORT=5591 unless the caller sets them. A measure whose
# test is not written yet exits 1 with «chưa dựng», so a missing test can never pass; a browser step whose test name is
# not in its file makes Playwright find no test and exit 1 too. Database measures take the lane's one lock, one at a time
# (the pattern of _acceptance/gui-link/rang/chay.sh); the lock lives outside the repository.
set -euo pipefail
cd "$(dirname "$0")/../../.."

export DB_LANE="${DB_LANE:-i}" DB_PORT="${DB_PORT:-5591}"
need() { for f in "$@"; do [ -f "$f" ] || { echo "chưa dựng: $f"; exit 1; }; done; }
unit() { need "$@"; npx vitest run "$@" --coverage.enabled=false --reporter=verbose; }
db() { local f="$1"; shift; need "$f"; npx vitest run -c vitest.db.config.ts "$f" -t "$1" --reporter=verbose; }
e2e_db() { need tests/e2e-db/trang-khach.spec.ts; npx playwright test -c playwright.db.config.ts tests/e2e-db/trang-khach.spec.ts -g "$1" --reporter=list; }

KHOA="${TRANG_KHACH_KHOA:-/tmp/onehub-trang-khach-khoa-${DB_PORT}}"
CHO_TOI_DA_GIAY=$((45 * 60))
mkdir -p "$KHOA"

song() {
  [ -d "$KHOA/rieng" ] || return 1
  local p
  p="$(cat "$KHOA/rieng/pid" 2>/dev/null || true)"
  [ -z "$p" ] && return 0
  kill -0 "$p" 2>/dev/null && return 0
  rm -rf "$KHOA/rieng"
  return 1
}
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

# The isolation suite with its break files; this record's case and its break case must be among them.
cach_ly() {
  local out
  out="$(bash db/scripts/cach-ly.sh 2>&1)" || { printf '%s\n' "$out"; return 1; }
  printf '%s\n' "$out"
  grep -Eq '^ok trang-khach-cach-ly( —|$)' <<<"$out" || { echo "chay.sh: thiếu ca trang-khach-cach-ly"; return 1; }
  grep -q '^ok pha-thu-trang-khach-noi-ham$' <<<"$out" || { echo "chay.sh: thiếu ca phá trang-khach-noi-ham"; return 1; }
}

case "${1:-}" in
  E1) khoa; e2e_db "danh sach va chi tiet" ;;
  E2) unit tests/trang-khach-luat-an.test.ts && { khoa; e2e_db "ro ri"; } ;;
  E3) khoa; db tests/db/trang-khach.db.test.ts "luat an mot nguon" ;;
  E4) khoa; cach_ly && db tests/db/bang-quyen.db.test.ts "quan-tri-nguoi-qua-bang" && db tests/db/trang-khach.db.test.ts "ham dac quyen" ;;
  E5) khoa; db tests/db/trang-khach.db.test.ts "ma khong mo duoc" && e2e_db "khong mo duoc" ;;
  E6) khoa; e2e_db "can khong con ban" ;;
  E7) khoa; e2e_db "anh" ;;
  E8) khoa; e2e_db "zalo" ;;
  E9) khoa; e2e_db "the xem truoc" ;;
  E11) khoa; e2e_db "trang thai" && python3 tools/proof_gate/check.py --root . ;;
  E11-chup)
    mkdir -p _acceptance/trang-khach/evidence
    khoa
    TRANG_KHACH_CHUP=_acceptance/trang-khach/evidence npx playwright test -c playwright.db.config.ts \
      tests/e2e-db/trang-khach.spec.ts -g 'trang thai' --project=414 --project=360 --reporter=list
    ;;
  *) echo "chay.sh: unknown eval '${1:-}'" >&2; exit 2 ;;
esac
