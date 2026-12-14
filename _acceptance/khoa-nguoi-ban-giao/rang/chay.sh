#!/usr/bin/env bash
# Runner of the machine evals of khoa-nguoi-ban-giao (row 18a): `bash chay.sh <eval id>`, from any folder of the repo,
# on this lane's Postgres (DB_LANE, DB_PORT). Each case runs exactly its own tests and fails when the filter finds none.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
DIR=_acceptance/khoa-nguoi-ban-giao/rang
MAIN=tests/db/khoa-ban-giao.db.test.ts
BREAK=tests/db/khoa-ban-giao-pha.db.test.ts
SPEC=tests/e2e-db/khoa-ban-giao.spec.ts
# This record's own Postgres lane (make db-up DB_LANE=kb DB_PORT=5611) when the caller names none, and no DATABASE_URL
# from a worktree's .env.local: the database suites take their lane from DB_LANE and DB_PORT alone.
export DB_LANE="${DB_LANE:-kb}" DB_PORT="${DB_PORT:-5611}" DATABASE_URL=

# A vitest run whose filter matched nothing passes with every test skipped: the run is red unless at least one test
# passed and none failed.
counted() {
  local out rc=0
  out="$(mktemp "${TMPDIR:-/tmp}/khoa-ban-giao.XXXXXX")"
  "$@" 2>&1 | tee "$out" || rc=$?
  # The summary line carries colour codes; read it with them taken out.
  if [ "$rc" = 0 ] && ! sed $'s/\x1b\\[[0-9;]*m//g' "$out" | grep -Eq 'Tests +[0-9]+ passed'; then
    echo "chay.sh: bộ lọc không ra ca nào — $*" >&2
    rc=1
  fi
  rm -f "$out"
  return "$rc"
}

V() { counted npx vitest run --coverage.enabled=false --reporter=verbose "$@"; }

# One database test run at a time: tests/db/helpers.ts names its scratch database after the test, so two evals
# running the same file side by side drop each other's database (the way of row 19a, bang-quyen-va-nhat-ky).
LOCK_DIR=".acceptance-runs/khoa-nguoi-ban-giao/vtdb.lock"
release() {
  if [ "$(cat "$LOCK_DIR/pid" 2>/dev/null)" = "$$" ]; then rm -rf "$LOCK_DIR"; fi
}
VDB() {
  mkdir -p "$(dirname "$LOCK_DIR")"
  until mkdir "$LOCK_DIR" 2>/dev/null; do
    if [ -f "$LOCK_DIR/pid" ] && ! kill -0 "$(cat "$LOCK_DIR/pid" 2>/dev/null)" 2>/dev/null; then rm -rf "$LOCK_DIR"; fi
    sleep 2
  done
  echo $$ >"$LOCK_DIR/pid"
  trap release EXIT
  local rc=0
  counted npx vitest run -c vitest.db.config.ts --reporter=verbose "$@" || rc=$?
  release
  trap - EXIT
  return "$rc"
}

# One Playwright run at a time (round 5): the record guard of the signed-in suite (tests/e2e-db/canh-ho-so.ts) compares
# _acceptance/ before and after each run, and E16 writes its pictures there behind its capture flag. A run beside E16
# saw those pictures as its own writes and went red with every case green (round 4, E6 and E9). Run after run, each
# run's before and after both hold what the run before it wrote.
PW_LOCK=".acceptance-runs/khoa-nguoi-ban-giao/pw.lock"
pw_release() {
  if [ "$(cat "$PW_LOCK/pid" 2>/dev/null)" = "$$" ]; then rm -rf "$PW_LOCK"; fi
}
PWRUN() {
  mkdir -p "$(dirname "$PW_LOCK")"
  until mkdir "$PW_LOCK" 2>/dev/null; do
    if [ -f "$PW_LOCK/pid" ] && ! kill -0 "$(cat "$PW_LOCK/pid" 2>/dev/null)" 2>/dev/null; then rm -rf "$PW_LOCK"; fi
    sleep 2
  done
  echo $$ >"$PW_LOCK/pid"
  trap pw_release EXIT
  local rc=0
  npx playwright test -c playwright.db.config.ts "$@" || rc=$?
  pw_release
  trap - EXIT
  return "$rc"
}
# Playwright exits 1 on "No tests found", so a grep that matches nothing is red on its own.
PWDB() { PWRUN "$SPEC" "$@"; }
# Round 4: the button guard walks the same dialogs as a role (opener and submit differ in the first word, rule AC-7).
PWNUT() { PWRUN tests/e2e-db/may-giu-nut.spec.ts "$@"; }

case "${1:-}" in
  E1) V src/modules/identity/members-http.test.ts -t "locks and unlocks" && VDB "$MAIN" -t "khoa-ghi-dong" ;;
  E2) PWDB --grep "khoa-tren-man-thanh-vien" ;;
  E3) VDB "$MAIN" "$BREAK" -t "khoa-day-khoi-phien|pha-thu-phien-bo-khoa" ;;
  E4) VDB "$MAIN" "$BREAK" -t "nguoi-khoa-bi-chan-moi-cua|the door list|pha-thu-allowed-bo-khoa|pha-thu-luat-doc-bo-khoa" ;;
  E5) VDB "$MAIN" "$BREAK" -t "bien-khoa|pha-thu-quan-tri-cuoi" ;;
  E6) PWDB --grep "loi-khoa-tren-hop|nut-theo-vai|cot-thang-hang-thanh-vien" && PWNUT --grep "hop Khoa duoc di qua" ;;
  E7) VDB "$MAIN" -t "mo-khoa-vao-lai" ;;
  E7b) PWDB --grep "mo-khoa-tren-man" ;;
  E8) V src/modules/identity/handover-http.test.ts -t "hands over" \
      && VDB "$MAIN" "$BREAK" -t "ban-giao-tron|pha-thu-ban-giao-thieu-khach" ;;
  E9) PWDB --grep "ban-giao-tren-man|khoa-lai-ban-giao-lai|cot-thang-hang-ban-giao" && PWNUT --grep "hai hop Ban giao" ;;
  E10) VDB "$MAIN" -t "nguoi-nhan-hop-le|danh-sach-chon-bo-nguoi-khoa|khong-con-gi-khong-ban-giao" ;;
  E10b) PWDB --grep "o-chon-bo-nguoi-khoa" ;;
  E11) V src/modules/identity/handover-http.test.ts -t "undoes" \
      && VDB "$MAIN" "$BREAK" -t "hoan-tac-chi-dong-chua-doi|pha-thu-hoan-tac-de-dong-da-doi" ;;
  E12) PWDB --grep "hoan-tac-tren-man" ;;
  E13) V src/modules/identity/admin-log-khoa.test.ts && VDB "$MAIN" -t "nhat-ky-bon-dong|nhat-ky-ten-nguoi-nhan" ;;
  E14) VDB tests/db/bang-quyen.db.test.ts tests/db/bang-quyen-api.db.test.ts \
      && VDB "$MAIN" "$BREAK" -t "cach-ly-ban-giao|pha-thu-ban-giao-moi-san" ;;
  E16) KHOA_BAN_GIAO_ANH=1 PWDB --grep "axe-sang-toi" ;;
  E19) node "$DIR/e19.mjs" . ;;
  *) echo "chay.sh: không có eval '${1:-}'" >&2; exit 2 ;;
esac
