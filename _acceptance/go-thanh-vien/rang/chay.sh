#!/usr/bin/env bash
# Runner of the machine evals of go-thanh-vien (row 18c): `bash chay.sh <eval id>`, from any folder of the repo,
# on this lane's Postgres (DB_LANE, DB_PORT). Each case runs exactly its own tests and fails when the filter finds none.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
DIR=_acceptance/go-thanh-vien/rang
MAIN=tests/db/go-thanh-vien.db.test.ts
BREAK=tests/db/go-thanh-vien-pha.db.test.ts
SPEC=tests/e2e-db/go-thanh-vien.spec.ts
# This record's own Postgres lane (make db-up DB_LANE=p DB_PORT=5595) when the caller names none, and no DATABASE_URL
# from a worktree's .env.local: the database suites take their lane from DB_LANE and DB_PORT alone.
export DB_LANE="${DB_LANE:-p}" DB_PORT="${DB_PORT:-5595}" DATABASE_URL=

# A vitest run whose filter matched nothing passes with every test skipped: the run is red unless at least one test
# passed and none failed.
counted() {
  local out rc=0
  out="$(mktemp "${TMPDIR:-/tmp}/go-thanh-vien.XXXXXX")"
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
LOCK_DIR=".acceptance-runs/go-thanh-vien/vtdb.lock"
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
PW_LOCK=".acceptance-runs/go-thanh-vien/pw.lock"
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
  E1) V src/modules/identity/members-http.test.ts -t "removes" && VDB "$MAIN" -t "go-ghi-dong" ;;
  E2) PWDB --grep "go-tren-man-thanh-vien" ;;
  E3) VDB "$MAIN" "$BREAK" -t "go-dong-moi-cua|the door list|pha-thu-mo-khoa-nguoi-da-go" ;;
  E4) PWDB --grep "loi-go-tren-hop" ;;
  E5) VDB "$MAIN" "$BREAK" -t "go-khi-con-giu|pha-thu-go-bo-dem-khach|pha-thu-go-dem-can-da-xoa|pha-thu-go-dem-lien-he-da-go" ;;
  E6) V src/modules/identity/members-http.test.ts -t "remove refused" \
      && VDB "$MAIN" "$BREAK" -t "bien-go|pha-thu-go-nguoi-chua-khoa" ;;
  # Round 2 (finding t4 of round 1): the remove item's own filter, two ways on the same rows, before the browser.
  E7) V "src/app/(app)/settings/members/remove-dialog.test.tsx" -t "remove item follows removeMember|no «…» and no remove item" \
      && PWDB --grep "nut-go-theo-vai" && PWNUT --grep "hop Go duoc di qua" ;;
  E8) VDB "$MAIN" "$BREAK" -t "go-dong-ban-giao|pha-thu-hoan-tac-sau-go|pha-thu-gan-cho-nguoi-da-go" ;;
  E9) PWDB --grep "ban-giao-sau-go" ;;
  E10) VDB "$MAIN" "$BREAK" -t "moi-lai-nguoi-da-go|pha-thu-moi-lai-con-khoa" ;;
  E11) PWDB --grep "moi-lai-tren-man" ;;
  E12) V src/modules/identity/admin-log-go.test.ts && VDB "$MAIN" -t "nhat-ky-go" && PWDB --grep "nhat-ky-go-tren-man" ;;
  E13) V tests/vong-doi-thao-tac.test.ts \
      && VDB tests/db/bang-quyen.db.test.ts tests/db/bang-quyen-api.db.test.ts \
      && VDB "$MAIN" "$BREAK" -t "cach-ly-go|pha-thu-go-moi-san" ;;
  E15) GO_THANH_VIEN_ANH=1 PWDB --grep "axe-go-sang-toi" ;;
  *) echo "chay.sh: không có eval '${1:-}'" >&2; exit 2 ;;
esac
