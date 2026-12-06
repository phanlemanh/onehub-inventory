#!/usr/bin/env bash
# Grading commands of so-chu-nha (row 13), one case per eval id. Each case fails on zero tests run.
set -euo pipefail
cd "$(dirname "$0")/../../.."
V="npx vitest run --coverage.enabled=false --reporter=verbose"
VDB="npx vitest run -c vitest.db.config.ts --reporter=verbose"
PW="npx playwright test"
PWDB="npx playwright test -c playwright.db.config.ts"
export DB_LANE="${DB_LANE:-c13}" DB_PORT="${DB_PORT:-5613}"
case "${1:-}" in
  E1) $V src/modules/contacts/owners-http.test.ts -t "ghi chủ nhà" && $VDB tests/db/so-chu-nha.db.test.ts -t "ghi chủ nhà" \
      && $PW tests/e2e/so-chu-nha.spec.ts --grep "ghi chủ nhà" && $PWDB tests/e2e-db/so-chu-nha.spec.ts --grep "ghi chủ nhà" ;;
  E2) $VDB tests/db/so-chu-nha.db.test.ts -t "một người một liên hệ" && $PWDB tests/e2e-db/so-chu-nha.spec.ts --grep "số đã có" ;;
  E3) $V src/modules/contacts/phone.test.ts src/modules/contacts/owners-http.test.ts -t "số sai" && $PW tests/e2e/so-chu-nha.spec.ts --grep "số sai" ;;
  E4) $V src/modules/contacts/owners-http.test.ts -t "mở số" && $VDB tests/db/so-chu-nha.db.test.ts -t "mở số" \
      && $PW tests/e2e/so-chu-nha.spec.ts --grep "mở số" && $PWDB tests/e2e-db/so-chu-nha.spec.ts --grep "mở số" ;;
  E5) $VDB tests/db/so-chu-nha.db.test.ts -t "ai thấy số" && $PWDB tests/e2e-db/so-chu-nha.spec.ts --grep "ai thấy số" ;;
  E6) $V src/modules/contacts/owners-http.test.ts -t "gỡ" && $VDB tests/db/so-chu-nha.db.test.ts -t "gỡ" \
      && $PW tests/e2e/so-chu-nha.spec.ts --grep "gỡ khỏi căn" && $PWDB tests/e2e-db/so-chu-nha.spec.ts --grep "gỡ khỏi căn" ;;
  E7) bash db/scripts/cach-ly.sh && $VDB tests/db/cach-ly.db.test.ts tests/db/so-chu-nha.db.test.ts -t "sàn khác" ;;
  E8) $V tests/so-chu-nha-ra-ngoai.test.ts tests/sent.test.tsx tests/product-invariants.test.ts && $VDB tests/db/so-chu-nha.db.test.ts -t "vai công khai" ;;
  E9) $V src/modules/listings/ui/record-parts/khuon.test.tsx && $PW tests/e2e/so-chu-nha.spec.ts --grep "bốn khổ" \
      && $PW tests/e2e/may-giu-nut.spec.ts && $PW tests/e2e/so-chu-nha.spec.ts --grep "axe" ;;
  E10) make ontology && $V tests/so-chu-nha-mo-hinh.test.ts src/modules/identity/permission-table.test.ts tests/vai-man-nut-sinh.test.ts tests/boundaries.test.ts \
      && $VDB tests/db/bang-quyen.db.test.ts tests/db/bang-quyen-api.db.test.ts ;;
  *) echo "usage: chay.sh E1..E10" >&2; exit 2 ;;
esac
