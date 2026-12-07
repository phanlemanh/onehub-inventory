#!/usr/bin/env bash
# Commands of the record anh-va-san-sang-ban (row 15), one per eval, run from the repository root.
# Usage: bash _acceptance/anh-va-san-sang-ban/rang/chay.sh <E-id>
# Database runs use this record's lane (DB_LANE anh, DB_PORT 5633): make db-up DB_LANE=anh DB_PORT=5633 first.
# Each spec skips the widths its eval does not name, so the runner passes all four and the spec picks.
set -euo pipefail
cd "$(dirname "$0")/../../.."

vt() { npx vitest run "$@" --coverage.enabled=false --reporter=verbose; }
# One database test run at a time: tests/db/helpers.ts names its scratch database after the test, so two evals running
# the same file side by side drop each other's database (round 1: E5 and E6 cut off with 57P01).
VTDB_LOCK=".acceptance-runs/anh-va-san-sang-ban/vtdb.lock"
vtdb() {
  mkdir -p "$(dirname "$VTDB_LOCK")"
  until mkdir "$VTDB_LOCK" 2>/dev/null; do
    if [ -f "$VTDB_LOCK/pid" ] && ! kill -0 "$(cat "$VTDB_LOCK/pid" 2>/dev/null)" 2>/dev/null; then rm -rf "$VTDB_LOCK"; fi
    sleep 2
  done
  echo $$ >"$VTDB_LOCK/pid"
  # The EXIT trap outlived the release (found by row 13a, G-0712-33): when this script ended it removed a lock another
  # run had taken since, and two runs then shared one scratch database. The trap lives only while the lock is ours, and
  # the release removes the lock only when its pid is still ours.
  trap 'nha_khoa_vdb' EXIT
  local rc=0
  DB_LANE="${DB_LANE:-anh}" DB_PORT="${DB_PORT:-5633}" npx vitest run -c vitest.db.config.ts "$@" --reporter=verbose || rc=$?
  nha_khoa_vdb
  trap - EXIT
  return "$rc"
}
nha_khoa_vdb() {
  if [ "$(cat "$VTDB_LOCK/pid" 2>/dev/null)" = "$$" ]; then rm -rf "$VTDB_LOCK"; fi
}
# The browser runs of CI have no database. A blank value (a space, which Next keeps and the config reads as absent)
# makes a local run match CI: the record reads the sample photos.
# Two workers: a grading round runs evals side by side, and more browsers at once starve the dev server (batch rule).
pw() { DATABASE_URL=" " npx playwright test "$@" --project=360 --project=414 --project=1024 --project=1440 --workers=2 --reporter=list; }
# The signed-in suite runs from its own checkout of the same commit (ruling G-0712-7): a grading round's UI graders write
# their pictures into this tree's _acceptance/ while the suite runs, and the suite's guard watches the tree it runs in.
# The guard stays on; the checkout is removed after the round. node_modules is an APFS clone (Turbopack refuses links
# that leave the checkout).
CAY=".acceptance-runs/anh-va-san-sang-ban/cay-e2e-db"
cay_e2e_db() {
  local sha
  sha="$(git rev-parse HEAD)"
  if ! git diff --quiet HEAD -- . ':(exclude)_acceptance'; then
    echo "e2e-db: the tree differs from HEAD outside _acceptance/ — commit first, the checkout must be the graded commit" >&2
    return 2
  fi
  mkdir -p "$(dirname "$CAY")"
  until mkdir "$CAY.lock" 2>/dev/null; do sleep 2; done
  local rc=0
  if [ ! -e "$CAY/.git" ]; then
    git worktree add -q --detach "$CAY" "$sha" || rc=$?
    if [ "$rc" = 0 ]; then
      mkdir -p "$CAY/node_modules"
      for e in node_modules/* node_modules/.bin node_modules/.package-lock.json; do cp -cR "$e" "$CAY/node_modules/" || rc=$?; done
    fi
  elif [ "$(git -C "$CAY" rev-parse HEAD)" != "$sha" ]; then
    git -C "$CAY" checkout -q --detach "$sha" || rc=$?
  fi
  rmdir "$CAY.lock"
  [ "$rc" = 0 ] || return "$rc"
  echo "e2e-db: checkout $PWD/$CAY at $sha"
}
pwdb() {
  cay_e2e_db
  (cd "$CAY" && DB_LANE="${DB_LANE:-anh}" DB_PORT="${DB_PORT:-5633}" \
    npx playwright test -c playwright.db.config.ts "$@" --project=360 --project=414 --project=1024 --project=1440 --reporter=list)
}

case "${1:-}" in
  E1) pwdb tests/e2e-db/anh-can.spec.ts -g "E1 " ;;
  E2) vt tests/anh-can-gioi-han.test.ts tests/anh-can-cua.test.ts \
        && vtdb tests/db/anh-can.db.test.ts \
        && pw tests/e2e/anh-can.spec.ts -g "E2 " \
        && pwdb tests/e2e-db/anh-can.spec.ts -g "E2 " ;;
  E3) vt tests/anh-can-thong-tin-an.test.ts && vtdb tests/db/anh-can.db.test.ts -t "GPS|Exif|hidden block" \
        && pwdb tests/e2e-db/anh-can.spec.ts -g "E3 " ;;
  E4) pw tests/e2e/anh-can.spec.ts -g "E4 " ;;
  E5) vtdb tests/db/anh-can.db.test.ts && pwdb tests/e2e-db/anh-can.spec.ts -g "E5 " ;;
  E6) vtdb tests/db/anh-can.db.test.ts && pwdb tests/e2e-db/anh-can.spec.ts -g "E6 " ;;
  E7) vt src/modules/identity/permissions.test.ts \
        && vtdb tests/db/bang-quyen-api.db.test.ts \
        && pwdb tests/e2e-db/anh-can-quyen.spec.ts ;;
  E8) DB_LANE="${DB_LANE:-anh}" DB_PORT="${DB_PORT:-5633}" bash db/scripts/cach-ly.sh \
        && vtdb tests/db/anh-can.db.test.ts \
        && pw tests/e2e/anh-can.spec.ts -g "E8 " ;;
  E9) vt tests/anh-can-cong-khai.test.ts ;;
  E10) vt tests/san-sang-ban.test.ts && pwdb tests/e2e-db/san-sang-ban.spec.ts ;;
  E11) pw tests/e2e/anh-can.spec.ts -g "E11 " ;;
  E12) pw tests/e2e/anh-can.spec.ts -g "E12 " ;;
  *) echo "chay.sh: unknown eval '${1:-}'" >&2; exit 2 ;;
esac
