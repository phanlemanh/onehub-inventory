#!/usr/bin/env bash
# Commands of the record lich-su-muc-thue-phi (row 19b), one per eval id. Run from the repo root.
# Database cases use lane L's Postgres (batch studio, rule 5): DB_LANE=l, DB_PORT=5585 unless the caller sets them.
#
# The database cases run one at a time on that Postgres (the owner's word at the round-3 and round-4 evidence cards):
# E2, E3, E7, E9-db, E8 and E4 each take the lane's one lock and wait while another holds it. Round 3 lost E4's
# connection while it ran beside them; round 4 re-applied migrations while four of them ran at once.
# E4 runs its frame cases (LSMTP_ANH=1): their expects and axe scans run, and the frames go to the test output folder.
# They go into the record's evidence/ only when the caller sets LSMTP_HO_SO_ANH=1, as the ui-check steps of
# evals.yaml do; the record guard (tests/e2e-db/canh-ho-so.ts) accepts those writes. The re-pin lane runs E4 without it:
# the record is signed, and its run 20261207T105924Z-78275 stopped red on 22 frames E4 rewrote.
# The lock lives outside the repository.
set -euo pipefail
export DB_LANE="${DB_LANE:-l}" DB_PORT="${DB_PORT:-5585}"
unit() { npx vitest run "$@" --coverage.enabled=false --reporter=verbose; }
db() { npx vitest run -c vitest.db.config.ts "$@" --reporter=verbose; }

KHOA="${LSMTP_KHOA:-/tmp/onehub-lsmtp-khoa-${DB_PORT}}"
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
# One database case at a time: wait for the lock, hold it until this script exits.
khoa() {
  local bat_dau da_bao=0
  bat_dau=$(date +%s)
  until mkdir "$KHOA/rieng" 2>/dev/null; do
    if song; then
      [ "$da_bao" = 1 ] || echo "chay.sh: chờ — một ca cơ sở dữ liệu khác của hồ sơ đang chạy (khoá $KHOA)" >&2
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
  E1) unit src/modules/company-config/fee-version.test.ts ;;
  E2|E3|E7|E9-db) khoa; db tests/db/lich-su-muc-thue-phi.db.test.ts ;;
  E5|E6) unit src/modules/company-config/ui/fee-versions-part.test.tsx src/modules/listings/ui/net-to-seller-line.test.tsx tests/lich-su-muc-thue-phi-dong.test.ts ;;
  E4) khoa; LSMTP_ANH=1 npx playwright test -c playwright.db.config.ts tests/e2e-db/lich-su-muc-thue-phi.spec.ts ;;
  E8) khoa; bash db/scripts/cach-ly.sh ;;
  E9) unit tests/lich-su-muc-thue-phi-ranh-gioi.test.ts ;;
  E10) unit tests/lich-su-muc-thue-phi-ontology.test.ts ;;
  *) echo "chay.sh: unknown eval id «${1:-}»" >&2; exit 2 ;;
esac
