#!/usr/bin/env bash
# Commands of the record ap-quyet-dinh-thiet-ke-0312 (PR #168), one per eval, run from the repository root.
# Usage: bash _acceptance/ap-quyet-dinh-thiet-ke-0312/rang/chay.sh <E-id>
set -euo pipefail
cd "$(dirname "$0")/../../.."

vt() { npx vitest run "$@" --coverage.enabled=false --reporter=verbose; }
# The browser runs of CI have no database. .env.development of a local checkout names one; a blank value (a space,
# which Next keeps and the config reads as absent) makes the run match CI.
pw() { DATABASE_URL=" " npx playwright test "$@" --reporter=list; }
pwdb() {
  DB_LANE="${DB_LANE:-sheet}" DB_PORT="${DB_PORT:-5590}" \
    npx playwright test -c playwright.db.config.ts "$@" --project=1440 --project=1024 --reporter=list
}
# One width of the lane's database: db1 <width> <spec> [args].
db1() {
  local width="$1"
  shift
  DB_LANE="${DB_LANE:-sheet}" DB_PORT="${DB_PORT:-5590}" \
    npx playwright test -c playwright.db.config.ts "$@" --project="$width" --reporter=list
}

case "${1:-}" in
  E1) vt tests/ap-0312/mau-trang-thai.test.ts && make -s design-assembly ;;
  E2) vt tests/ap-0312/nut-gui.test.tsx ;;
  E3) pwdb tests/e2e-db/nhap-excel.spec.ts -g "nut tiep khong khoa" ;;
  E4) vt tests/ap-0312/bo-thay-doi.test.tsx tests/form-dialog.test.tsx ;;
  E5) vt tests/ap-0312/dong-tu-nut.test.tsx ;;
  E7) pwdb tests/e2e-db/nhap-excel.spec.ts -g "nguoi giu trong than|chan buoc" ;;
  E8) vt tests/ap-0312/tieu-diem-sau-go.test.tsx ;;
  E9) vt tests/ap-0312/thanh-duoi-vai.test.ts && pw tests/e2e/thanh-duoi.spec.ts -g "thanh duoi" && db1 360 tests/e2e-db/ap-0312.spec.ts -g "thanh duoi theo vai" ;;
  E10) pw tests/e2e/thanh-duoi.spec.ts -g "x tren tam" ;;
  E17) pwdb tests/e2e-db/ap-0312.spec.ts -g "tieu diem sau go" ;;
  E18) DB_LANE="${DB_LANE:-sheet}" DB_PORT="${DB_PORT:-5590}" npx playwright test -c playwright.db.config.ts tests/e2e-db/ap-0312.spec.ts -g "bo thay doi" --project=1024 --reporter=list ;;
  E19) vt tests/ap-0312/co-bieu-tuong.test.ts && db1 1440 tests/e2e-db/ap-0312.spec.ts -g "co bieu tuong" ;;
  E20) db1 360 tests/e2e-db/ap-0312.spec.ts -g "hang cong cu dien thoai" ;;
  E12)
    ids="color-roles-status submit-not-disabled leave-unsaved-asks button-verbs-by-task form-field-layout focus-after-action navigation-in-frame way-back"
    for id in $ids; do
      note="$(awk -v id="$id" '$0 ~ "- id: "id"$" {f=1; next} f && /^  - id:/ {exit} f && /note:/ {print}' design/decisions.yaml)"
      [ -n "$note" ] || { echo "$id has no note"; exit 1; }
      if printf '%s' "$note" | grep -q "not yet applied"; then echo "$id still says not yet applied"; exit 1; fi
      paths="$(printf '%s' "$note" | grep -oE 'tests/[A-Za-z0-9_./-]+\.(ts|tsx)' || true)"
      [ -n "$paths" ] || { echo "$id names no test"; exit 1; }
      for p in $paths; do [ -f "$p" ] || { echo "$id names a test that does not exist: $p"; exit 1; }; done
    done
    if grep -q "chưa có thanh dưới" design/behaviors.md; then echo "behaviors.md still says there is no bottom bar"; exit 1; fi
    grep -q "thanh dưới" design/behaviors.md || { echo "behaviors.md says nothing of the bottom bar"; exit 1; }
    echo "8 ledger rows applied, each names a test that exists" ;;
  *) echo "chay.sh: unknown eval '${1:-}'" >&2; exit 2 ;;
esac
