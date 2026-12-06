#!/usr/bin/env bash
# Commands of the record lich-su-muc-thue-phi (row 19b), one per eval id. Run from the repo root.
# Database cases use lane L's Postgres (batch studio, rule 5): DB_LANE=l, DB_PORT=5585 unless the caller sets them.
#
# E4 runs alone on that Postgres (the owner's word at the round-3 evidence card): it takes the lane's lock for itself
# and waits until no other database case of this record runs; E2, E3, E7, E9-db and E8 share the lock with each other
# and wait while E4 holds it. Rounds 2 and 3 lost E4's connection only while it ran beside them; alone it passed.
# The lock lives outside the repository (a run must not write _acceptance/, tests/e2e-db/canh-ho-so.ts).
set -euo pipefail
export DB_LANE="${DB_LANE:-l}" DB_PORT="${DB_PORT:-5585}"
unit() { npx vitest run "$@" --coverage.enabled=false --reporter=verbose; }
db() { npx vitest run -c vitest.db.config.ts "$@" --reporter=verbose; }

KHOA="${LSMTP_KHOA:-/tmp/onehub-lsmtp-khoa-${DB_PORT}}"
CHO_TOI_DA_GIAY=$((45 * 60))
mkdir -p "$KHOA/doc"

# The holder of E4's lock is alive. A lock without its pid yet is being taken right now: alive.
rieng_song() {
  [ -d "$KHOA/rieng" ] || return 1
  local p
  p="$(cat "$KHOA/rieng/pid" 2>/dev/null || true)"
  [ -z "$p" ] && return 0
  kill -0 "$p" 2>/dev/null && return 0
  rm -rf "$KHOA/rieng"
  return 1
}
# Some other database case of this record is running; leftovers of killed runs are cleared.
doc_song() {
  local f p song=1
  for f in "$KHOA"/doc/*; do
    [ -e "$f" ] || continue
    p="${f##*/}"
    if kill -0 "$p" 2>/dev/null; then song=0; else rm -f "$f"; fi
  done
  return $song
}
cho() {
  local ly_do="$1" da_bao="$2" bat_dau="$3"
  [ "$da_bao" = 1 ] || echo "chay.sh: chờ — $ly_do (khoá $KHOA)" >&2
  if [ $(($(date +%s) - bat_dau)) -ge "$CHO_TOI_DA_GIAY" ]; then
    echo "chay.sh: chờ quá $((CHO_TOI_DA_GIAY / 60)) phút — $ly_do; không chạy" >&2
    exit 3
  fi
  sleep 2
}

khoa_rieng() {
  local bat_dau da_bao=0
  bat_dau=$(date +%s)
  until mkdir "$KHOA/rieng" 2>/dev/null; do
    rieng_song && { cho "một lần chạy E4 khác đang giữ Postgres dãy L" "$da_bao" "$bat_dau"; da_bao=1; }
  done
  echo $$ >"$KHOA/rieng/pid"
  trap 'rm -rf "$KHOA/rieng"' EXIT
  da_bao=0
  while doc_song; do
    cho "ca cơ sở dữ liệu khác của hồ sơ đang chạy, E4 chạy riêng" "$da_bao" "$bat_dau"
    da_bao=1
  done
}
khoa_doc() {
  local bat_dau da_bao=0
  bat_dau=$(date +%s)
  while :; do
    while rieng_song; do
      cho "E4 đang chạy riêng trên Postgres dãy L" "$da_bao" "$bat_dau"
      da_bao=1
    done
    : >"$KHOA/doc/$$"
    rieng_song || break
    rm -f "$KHOA/doc/$$"
  done
  trap 'rm -f "$KHOA/doc/$$"' EXIT
}

case "${1:-}" in
  E1) unit src/modules/company-config/fee-version.test.ts ;;
  E2|E3|E7|E9-db) khoa_doc; db tests/db/lich-su-muc-thue-phi.db.test.ts ;;
  E5|E6) unit src/modules/company-config/ui/fee-versions-part.test.tsx src/modules/listings/ui/net-to-seller-line.test.tsx tests/lich-su-muc-thue-phi-dong.test.ts ;;
  E4) khoa_rieng; npx playwright test -c playwright.db.config.ts tests/e2e-db/lich-su-muc-thue-phi.spec.ts ;;
  E8) khoa_doc; bash db/scripts/cach-ly.sh ;;
  E9) unit tests/lich-su-muc-thue-phi-ranh-gioi.test.ts ;;
  E10) unit tests/lich-su-muc-thue-phi-ontology.test.ts ;;
  *) echo "chay.sh: unknown eval id «${1:-}»" >&2; exit 2 ;;
esac
