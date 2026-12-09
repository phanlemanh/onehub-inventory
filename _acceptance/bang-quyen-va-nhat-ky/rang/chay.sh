#!/usr/bin/env bash
# Grading commands of bang-quyen-va-nhat-ky (row 19a), one case per eval id. Each case fails on zero tests run.
set -euo pipefail
cd "$(dirname "$0")/../../.."
export DB_LANE="${DB_LANE:-i19a}" DB_PORT="${DB_PORT:-5591}"
V="npx vitest run --coverage.enabled=false --reporter=verbose"
# Browser specs without a database run as CI does: DATABASE_URL empty, two workers (batch rule).
PW="env DATABASE_URL= npx playwright test --workers=2"
# One database test run at a time, the way of row 15 (lane B, ledger d-20261207T032513Z-51 of anh-va-san-sang-ban):
# tests/db/helpers.ts names its scratch database after the test, so two evals running the same file side by side drop
# each other's database (round 1: E1-E5 and E7 stopped on bang_quyen_lien_he).
VTDB_LOCK=".acceptance-runs/bang-quyen-va-nhat-ky/vtdb.lock"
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
CAY=".acceptance-runs/bang-quyen-va-nhat-ky/cay-e2e-db"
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
  E1) $V src/modules/identity/permission-page.test.ts -t "trang quyền" && $V tests/bang-quyen-va-nhat-ky.test.tsx -t "trang quyền" \
      && $PW tests/e2e/bang-quyen-va-nhat-ky.spec.ts --grep "trang quyền" ;;
  E2) $V src/modules/identity/permission-page.test.ts -t "không lệch" && node _acceptance/bang-quyen-va-nhat-ky/rang/pha-thu-trang-quyen.mjs ;;
  E3) VDB tests/db/nhat-ky-quan-tri.db.test.ts -t "ai mở trang quyền" && PWDB tests/e2e-db/bang-quyen-va-nhat-ky.spec.ts --grep "ai mở trang quyền" ;;
  E4) VDB tests/db/nhat-ky-quan-tri.db.test.ts -t "vai" && PWDB tests/e2e-db/bang-quyen-va-nhat-ky.spec.ts --grep "ghi đổi vai" ;;
  E5) VDB tests/db/nhat-ky-quan-tri.db.test.ts -t "cấu hình" ;;
  E6) VDB tests/db/nhat-ky-quan-tri.db.test.ts -t "mở số" ;;
  E7) $V tests/admin-log.test.ts -t "đọc nhật ký" && VDB tests/db/nhat-ky-quan-tri.db.test.ts -t "đọc nhật ký" \
      && $PW tests/e2e/bang-quyen-va-nhat-ky.spec.ts --grep "đọc nhật ký" && PWDB tests/e2e-db/bang-quyen-va-nhat-ky.spec.ts --grep "đọc nhật ký" ;;
  E8) VDB tests/db/nhat-ky-quan-tri.db.test.ts -t "ai đọc nhật ký|chỉ thêm|hai hàm" && PWDB tests/e2e-db/bang-quyen-va-nhat-ky.spec.ts --grep "ai đọc nhật ký" ;;
  E9) bash db/scripts/cach-ly.sh && VDB tests/db/cach-ly.db.test.ts tests/db/nhat-ky-quan-tri.db.test.ts -t "sàn khác|không số|hai hàm" \
      && $V tests/so-chu-nha-ra-ngoai.test.ts tests/product-invariants.test.ts ;;
  E10) $PW tests/e2e/bang-quyen-va-nhat-ky.spec.ts --grep "bốn khổ|axe" && python3 tools/proof_gate/check.py --root . ;;
  E11) make ontology && $V src/modules/identity/permission-table.test.ts tests/vai-man-nut-sinh.test.ts tests/vai-man-so-man.test.ts tests/boundaries.test.ts \
      && VDB tests/db/bang-quyen.db.test.ts tests/db/bang-quyen-api.db.test.ts ;;
  # E10U, point 1 (G-0912-50): the two real pages signed in as Quản trị sàn, inside Settings, at 360 and 1440. The
  # sample page has no settings column, so that point is answered on these frames only.
  anh-that) export CANH_ANH="$PWD/.acceptance-runs/bang-quyen-va-nhat-ky/e10u-that" && mkdir -p "$CANH_ANH" \
      && PWDB tests/e2e-db/bang-quyen-va-nhat-ky.spec.ts --grep "ảnh cạnh màn mẫu" --project=360 --project=1440 ;;
  *) echo "usage: chay.sh E1..E11 | anh-that" >&2; exit 2 ;;
esac
