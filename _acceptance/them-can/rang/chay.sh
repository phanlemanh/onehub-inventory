#!/usr/bin/env bash
# Commands of the record them-can (roadmap row 12), one per eval, run from the repository root.
# Usage: bash _acceptance/them-can/rang/chay.sh <E-id>
# Database measures run on lane A of batch studio (rule 5): DB_LANE=a, DB_PORT=5583 unless the caller sets them. A
# measure whose test is not written yet exits 1 with «chưa dựng», so a missing test can never pass.
#
# Every measure that touches that Postgres runs one at a time (supervisor, 07/12, from lane L's rounds 3 and 4: run side
# by side, migrations were applied again and connections dropped under load). Each takes the lane's one lock and waits
# while another holds it; the evals that wait declare long_running. The pictures of E12 (E12-chup) are taken under the
# same lock and behind the spec's capture flag THEM_CAN_CHUP, so the record guard (tests/e2e-db/canh-ho-so.ts) of
# another run never sees them land in _acceptance/. The lock lives outside the repository.
set -euo pipefail
cd "$(dirname "$0")/../../.."

export DB_LANE="${DB_LANE:-a}" DB_PORT="${DB_PORT:-5583}"
need() { for f in "$@"; do [ -f "$f" ] || { echo "chưa dựng: $f"; exit 1; }; done; }
unit() { npx vitest run "$@" --coverage.enabled=false --reporter=verbose; }
db() { need tests/db/them-can.db.test.ts; npx vitest run -c vitest.db.config.ts tests/db/them-can.db.test.ts -t "$1" --reporter=verbose; }
e2e() { need tests/e2e-db/them-can.spec.ts; npx playwright test -c playwright.db.config.ts tests/e2e-db/them-can.spec.ts -g "$1" --reporter=list; }

KHOA="${THEM_CAN_KHOA:-/tmp/onehub-them-can-khoa-${DB_PORT}}"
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
  E1) khoa; db "them mot can" ;;
  E2) khoa; e2e "them can tren man" ;;
  E3) khoa; db "tra ma" ;;
  E4) khoa; db "da co tin" ;;
  E5) khoa; e2e "da co tin tren man" ;;
  E6) khoa; db "can tay" ;;
  E7) khoa; e2e "ma tran gia tri" ;;
  E8) khoa; db "vai va san" && bash db/scripts/cach-ly.sh ;;
  E9) khoa; e2e "nut theo vai" ;;
  E10) need tests/them-can-kiem.test.ts; unit tests/them-can-kiem.test.ts && { khoa; e2e "loi va mat mang"; } ;;
  E11) khoa; db "gan sang can khac tu can cho" && e2e "gan-sang-can-khac-tren-man" ;;
  E12-chup)
    khoa
    mkdir -p _acceptance/them-can/evidence/ui
    THEM_CAN_CHUP=_acceptance/them-can/evidence/ui npx playwright test -c playwright.db.config.ts \
      tests/e2e-db/them-can.spec.ts -g 'chup them can' --project=1440 --project=360 --reporter=list
    ;;
  E13) khoa; e2e "ban phim" ;;
  E16) make -s ontology && grep -q '^| `Catalog`' ontology/glossary.md && unit tests/them-can-mo-hinh.test.ts ;;
  E17) need tests/them-can-gan-dung.test.ts; unit tests/them-can-gan-dung.test.ts && { khoa; db "gan dung"; } ;;
  E18) khoa; db "lan chao truoc" && db "mac dinh lay lai" && e2e "lan truoc" ;;
  E19) khoa; e2e "con thieu sau khi luu" ;;
  *) echo "chay.sh: unknown eval '${1:-}'" >&2; exit 2 ;;
esac
