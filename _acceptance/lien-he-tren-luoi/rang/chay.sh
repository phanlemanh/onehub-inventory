#!/usr/bin/env bash
# Grading commands of lien-he-tren-luoi (row 13a), one case per eval id. Each case fails on zero tests run.
set -euo pipefail
cd "$(dirname "$0")/../../.."
V="npx vitest run --coverage.enabled=false --reporter=verbose"
VDB="npx vitest run -c vitest.db.config.ts --reporter=verbose"
# Browser specs without a database run as CI does: DATABASE_URL empty, two workers (batch rule).
PW="env DATABASE_URL= npx playwright test --workers=2"
PWDB="npx playwright test -c playwright.db.config.ts"
export DB_LANE="${DB_LANE:-p}" DB_PORT="${DB_PORT:-5573}"
case "${1:-}" in
  E1) $V src/modules/contacts/contacts-http.test.ts -t "danh sách" && $VDB tests/db/lien-he.db.test.ts -t "danh sách" \
      && $PW tests/e2e/lien-he.spec.ts --grep "danh sách" && $PWDB tests/e2e-db/lien-he.spec.ts --grep "danh sách" ;;
  E2) $V src/modules/contacts/contacts-http.test.ts -t "hiện số" && $VDB tests/db/lien-he.db.test.ts -t "hiện số" \
      && $PW tests/e2e/lien-he.spec.ts --grep "hiện số" && $PWDB tests/e2e-db/lien-he.spec.ts --grep "hiện số" ;;
  E3) $V src/modules/contacts/contacts-http.test.ts src/modules/contacts/contact-input.test.ts -t "thêm" \
      && $VDB tests/db/lien-he.db.test.ts -t "thêm" && $PW tests/e2e/lien-he.spec.ts --grep "thêm" ;;
  E4) $V src/modules/contacts/contacts-http.test.ts -t "sửa" && $VDB tests/db/lien-he.db.test.ts -t "sửa" \
      && $PW tests/e2e/lien-he.spec.ts --grep "sửa" && $PWDB tests/e2e-db/lien-he.spec.ts --grep "sửa" ;;
  E5) $V src/modules/contacts/contacts-http.test.ts -t "xoá" && $VDB tests/db/lien-he.db.test.ts -t "xoá" \
      && $PW tests/e2e/lien-he.spec.ts --grep "xoá" ;;
  E6) $V src/modules/contacts/contacts-http.test.ts -t "gộp" && $VDB tests/db/lien-he.db.test.ts -t "gộp" \
      && $PW tests/e2e/lien-he.spec.ts --grep "gộp" && $PWDB tests/e2e-db/lien-he.spec.ts --grep "gộp" ;;
  E7) $VDB tests/db/lien-he.db.test.ts -t "ai làm được gì" && $V tests/bo-nut-vai-man.test.ts tests/bo-nut-kiem.test.ts \
      && $PWDB tests/e2e-db/lien-he.spec.ts --grep "ai làm được gì" ;;
  E8) bash db/scripts/cach-ly.sh && $VDB tests/db/cach-ly.db.test.ts tests/db/lien-he.db.test.ts -t "sàn khác|vai công khai" \
      && $V tests/so-chu-nha-ra-ngoai.test.ts tests/product-invariants.test.ts ;;
  E9) $PW tests/e2e/lien-he.spec.ts --grep "bốn khổ|axe" && python3 tools/proof_gate/check.py --root . ;;
  E10) make ontology && $V tests/lien-he-mo-hinh.test.ts src/modules/identity/permission-table.test.ts tests/vai-man-nut-sinh.test.ts tests/boundaries.test.ts \
      && $VDB tests/db/bang-quyen.db.test.ts tests/db/bang-quyen-api.db.test.ts && $VDB tests/db/so-chu-nha.db.test.ts ;;
  E12) $V src/modules/contacts/contacts-http.test.ts -t "tra số" && $VDB tests/db/lien-he.db.test.ts -t "tra số" \
      && $V tests/contacts-screen-ui.test.tsx -t "whole number" && $PWDB tests/e2e-db/lien-he.spec.ts --grep "tra số" ;;
  *) echo "usage: chay.sh E1..E12" >&2; exit 2 ;;
esac
