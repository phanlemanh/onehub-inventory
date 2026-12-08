#!/usr/bin/env bash
# Grading commands of lien-he-tren-luoi (row 13a), one case per eval id. Each case fails on zero tests run.
set -euo pipefail
cd "$(dirname "$0")/../../.."
export DB_LANE="${DB_LANE:-p}" DB_PORT="${DB_PORT:-5573}"
V="npx vitest run --coverage.enabled=false --reporter=verbose"
# Browser specs without a database run as CI does: DATABASE_URL empty, two workers (batch rule).
PW="env DATABASE_URL= npx playwright test --workers=2"
# One database test run at a time, the way of row 15 (lane B, ledger d-20261207T032513Z-51 of anh-va-san-sang-ban):
# tests/db/helpers.ts names its scratch database after the test, so two evals running the same file side by side drop
# each other's database (round 1: E1-E5 and E7 stopped on bang_quyen_lien_he).
VTDB_LOCK=".acceptance-runs/lien-he-tren-luoi/vtdb.lock"
VDB() {
  mkdir -p "$(dirname "$VTDB_LOCK")"
  until mkdir "$VTDB_LOCK" 2>/dev/null; do
    if [ -f "$VTDB_LOCK/pid" ] && ! kill -0 "$(cat "$VTDB_LOCK/pid" 2>/dev/null)" 2>/dev/null; then rm -rf "$VTDB_LOCK"; fi
    sleep 2
  done
  echo $$ >"$VTDB_LOCK/pid"
  # Round 2 (G-0712-33): the EXIT trap outlived the release, so when this script ended it removed a lock another run
  # had taken since, and two runs then shared the scratch database bang_quyen_lien_he. The trap lives only while the
  # lock is ours, and the release removes the lock only when its pid is still ours.
  trap 'nha_khoa_vdb' EXIT
  local rc=0
  npx vitest run -c vitest.db.config.ts "$@" --reporter=verbose || rc=$?
  nha_khoa_vdb
  trap - EXIT
  return "$rc"
}
nha_khoa_vdb() {
  if [ "$(cat "$VTDB_LOCK/pid" 2>/dev/null)" = "$$" ]; then rm -rf "$VTDB_LOCK"; fi
}
# The signed-in suite runs from its own checkout of the same commit, as row 15 does (ruling G-0712-7, ledger
# d-20261207T034114Z-52 of anh-va-san-sang-ban): a grading round's UI graders write their pictures into this tree's
# _acceptance/ while the suite runs, and the suite's guard watches the tree it runs in. The guard stays on; the
# checkout is removed after the round. node_modules is an APFS clone (Turbopack refuses links that leave the checkout).
CAY=".acceptance-runs/lien-he-tren-luoi/cay-e2e-db"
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
PWDB() {
  cay_e2e_db
  (cd "$CAY" && npx playwright test -c playwright.db.config.ts "$@")
}
case "${1:-}" in
  E1) $V src/modules/contacts/contacts-http.test.ts -t "danh sách" && $V tests/contacts-screen-ui.test.tsx -t "second column's type entry" \
      && VDB tests/db/lien-he.db.test.ts -t "danh sách" && $PW tests/e2e/lien-he.spec.ts --grep "danh sách" && PWDB tests/e2e-db/lien-he.spec.ts --grep "danh sách" ;;
  E2) $V src/modules/contacts/contacts-http.test.ts -t "hiện số" && VDB tests/db/lien-he.db.test.ts -t "hiện số" \
      && $PW tests/e2e/lien-he.spec.ts --grep "hiện số" && PWDB tests/e2e-db/lien-he.spec.ts --grep "hiện số" ;;
  E3) $V src/modules/contacts/contacts-http.test.ts tests/contacts-screen.test.ts -t "thêm|checks the e-mail, the source and the note" \
      && VDB tests/db/lien-he.db.test.ts -t "thêm" && $PW tests/e2e/lien-he.spec.ts --grep "thêm" ;;
  E4) $V src/modules/contacts/contacts-http.test.ts -t "sửa" && VDB tests/db/lien-he.db.test.ts -t "sửa" \
      && $PW tests/e2e/lien-he.spec.ts --grep "sửa" && PWDB tests/e2e-db/lien-he.spec.ts --grep "sửa" ;;
  E5) $V src/modules/contacts/contacts-http.test.ts -t "xoá" && VDB tests/db/lien-he.db.test.ts -t "xoá" \
      && $PW tests/e2e/lien-he.spec.ts --grep "xoá" ;;
  E6) $V src/modules/contacts/contacts-http.test.ts -t "gộp" && VDB tests/db/lien-he.db.test.ts -t "gộp" \
      && $PW tests/e2e/lien-he.spec.ts --grep "gộp" && PWDB tests/e2e-db/lien-he.spec.ts --grep "gộp" ;;
  E7) VDB tests/db/lien-he.db.test.ts -t "ai làm được gì" && $V tests/bo-nut-vai-man.test.ts tests/bo-nut-kiem.test.ts \
      && PWDB tests/e2e-db/lien-he.spec.ts --grep "ai làm được gì" ;;
  E8) bash db/scripts/cach-ly.sh && VDB tests/db/cach-ly.db.test.ts tests/db/lien-he.db.test.ts -t "sàn khác|vai công khai" \
      && $V tests/so-chu-nha-ra-ngoai.test.ts tests/product-invariants.test.ts ;;
  E9) $PW tests/e2e/lien-he.spec.ts --grep "bốn khổ|axe" && python3 tools/proof_gate/check.py --root . ;;
  E10) make ontology && $V tests/lien-he-mo-hinh.test.ts src/modules/identity/permission-table.test.ts tests/vai-man-nut-sinh.test.ts tests/boundaries.test.ts \
      && VDB tests/db/bang-quyen.db.test.ts tests/db/bang-quyen-api.db.test.ts && VDB tests/db/so-chu-nha.db.test.ts ;;
  E12) $V src/modules/contacts/contacts-http.test.ts -t "tra số" && VDB tests/db/lien-he.db.test.ts -t "tra số" \
      && $V tests/contacts-screen-ui.test.tsx -t "whole number" && PWDB tests/e2e-db/lien-he.spec.ts --grep "tra số" ;;
  *) echo "usage: chay.sh E1..E12" >&2; exit 2 ;;
esac
