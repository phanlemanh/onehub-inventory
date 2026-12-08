#!/usr/bin/env bash
# Commands of the record gui-link (roadmap row 16), one per eval, run from the repository root.
# Usage: bash _acceptance/gui-link/rang/chay.sh <E-id>
# Database measures run on lane B of batch macbook: DB_LANE=b, DB_PORT=5584 unless the caller sets them. A measure whose
# test is not written yet exits 1 with «chưa dựng», so a missing test can never pass; a browser step whose test name is
# not in its file makes Playwright find no test and exit 1 too.
#
# Every measure that touches that Postgres runs one at a time (the pattern of _acceptance/them-can/rang/chay.sh): each
# takes the lane's one lock and waits while another holds it. The pictures of E7 (E7-chup) are taken behind the spec's
# capture flag GUI_LINK_CHUP, so another run never sees them land in _acceptance/. The lock lives outside the repository.
set -euo pipefail
cd "$(dirname "$0")/../../.."

export DB_LANE="${DB_LANE:-b}" DB_PORT="${DB_PORT:-5584}"
need() { for f in "$@"; do [ -f "$f" ] || { echo "chưa dựng: $f"; exit 1; }; done; }
unit() { need "$@"; npx vitest run "$@" --coverage.enabled=false --reporter=verbose; }
db() { local f="$1"; shift; need "$f"; npx vitest run -c vitest.db.config.ts "$f" -t "$1" --reporter=verbose; }
# Browser steps on this lane's Postgres (tests/e2e-db/gui-link.spec.ts) and on the sample company (tests/e2e/gui-link.spec.ts).
e2e_db() { need tests/e2e-db/gui-link.spec.ts; npx playwright test -c playwright.db.config.ts tests/e2e-db/gui-link.spec.ts -g "$1" --reporter=list; }
# The sample company runs with no database, as on CI: an empty DATABASE_URL wins over a lane's .env.local (Next never
# overrides a variable the process already has).
e2e() { need tests/e2e/gui-link.spec.ts; DATABASE_URL= npx playwright test tests/e2e/gui-link.spec.ts -g "$1" --reporter=list; }

KHOA="${GUI_LINK_KHOA:-/tmp/onehub-gui-link-khoa-${DB_PORT}}"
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

# The permission table cell by cell, at the database (csdl-theo-bang: the share link tables) and at the API (api-theo-bang:
# GET and POST /api/v1/share-links), each against the table written before the code.
bang_quyen() {
  db tests/db/bang-quyen.db.test.ts "csdl-theo-bang" && db tests/db/bang-quyen-api.db.test.ts "api-theo-bang"
}

# The isolation suite with its break files; the share link cases and the break case of share_link must be among them.
cach_ly() {
  local out
  out="$(bash db/scripts/cach-ly.sh 2>&1)" || { printf '%s\n' "$out"; return 1; }
  printf '%s\n' "$out"
  grep -Eq '^ok gui-link-cach-ly( —|$)' <<<"$out" || { echo "chay.sh: thiếu ca gui-link-cach-ly"; return 1; }
  grep -q '^ok pha-thu-bo-ep-luat$' <<<"$out" || { echo "chay.sh: thiếu ca phá bo-ep-luat"; return 1; }
}

case "${1:-}" in
  E1) khoa; e2e_db "tao link" ;;
  E2) unit tests/gui-link-chia-se.test.tsx && e2e "khong gui ra ngoai" ;;
  E3) khoa; db tests/db/gui-link-cua-ghi.db.test.ts "E3" && e2e_db "can vua thoi san sang" ;;
  E4)
    khoa
    bang_quyen && db tests/db/gui-link-quyen-xem.db.test.ts "E4" \
      && e2e_db "da gui theo vai"
    ;;
  E5)
    khoa
    bang_quyen && db tests/db/gui-link-cua-ghi.db.test.ts "gui-link-quyen-tao" \
      && unit tests/sent-page.test.tsx && e2e_db "bang hang theo vai"
    ;;
  E6) khoa; cach_ly ;;
  # The sample company writes no link and has 16 units that may go: «quá 30 căn», «đang tạo link» and «tạo link lỗi» are
  # measured on the lane's Postgres (tests/e2e-db/gui-link.spec.ts «trang thai · co so du lieu»).
  E7) e2e "trang thai" && { khoa; e2e_db "trang thai"; } ;;
  E7-chup)
    mkdir -p _acceptance/gui-link/evidence
    DATABASE_URL= GUI_LINK_CHUP=_acceptance/gui-link/evidence npx playwright test tests/e2e/gui-link.spec.ts -g 'trang thai' \
      --project=1440 --project=1024 --project=360 --reporter=list
    khoa
    GUI_LINK_CHUP=_acceptance/gui-link/evidence npx playwright test -c playwright.db.config.ts tests/e2e-db/gui-link.spec.ts \
      -g 'trang thai' --project=1440 --project=1024 --project=360 --reporter=list
    ;;
  E8) unit tests/sent-page.test.tsx && { khoa; e2e_db "da gui doc that"; } ;;
  E9) unit tests/gui-link-ma.test.ts && { khoa; db tests/db/gui-link-cua-ghi.db.test.ts "E9"; } ;;
  E10) unit tests/gui-link-tin.test.ts && { khoa; db tests/db/gui-link-cua-ghi.db.test.ts "E10"; } ;;
  *) echo "chay.sh: unknown eval '${1:-}'" >&2; exit 2 ;;
esac
