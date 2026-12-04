#!/usr/bin/env bash
# Grading commands of khuon-tao-moi-va-luat-truong (VP10-4), one case per eval id. Each case fails on zero tests run.
set -euo pipefail
cd "$(dirname "$0")/../../.."
V="npx vitest run --coverage.enabled=false --reporter=verbose"
PW="npx playwright test"
DB_LANE="${DB_LANE:-k4}"; DB_PORT="${DB_PORT:-5571}"
case "${1:-}" in
  E1) $PW tests/e2e/khuon-tao-moi.spec.ts --grep "Thêm căn ở đầu màn" ;;
  E2) $V tests/khuon-tao-moi-nav.test.ts tests/vai-man-so-man.test.ts && $PW tests/e2e/khuon-tao-moi.spec.ts --grep "Nạp tệp ở Tuỳ chỉnh" \
      && DB_LANE=$DB_LANE DB_PORT=$DB_PORT $PW -c playwright.db.config.ts tests/e2e-db/khuon-tao-moi.spec.ts --grep "Nạp tệp ở Tuỳ chỉnh" ;;
  E3) $V src/modules/listings/ui/record-parts/khuon.test.tsx && $PW tests/e2e/khuon-tao-moi.spec.ts --grep "bản nháp" ;;
  E4) $PW tests/e2e/khuon-tao-moi.spec.ts --grep "đóng bản nháp" ;;
  E5) $PW tests/e2e/sua-ca-ho-so.spec.ts --grep "một Sửa" ;;
  E6) $V src/modules/listings/save-door.test.ts src/modules/listings/listings-http.test.ts \
      && DB_LANE=$DB_LANE DB_PORT=$DB_PORT npx vitest run -c vitest.db.config.ts tests/db/sua-ca-ho-so.db.test.ts --reporter=verbose \
      && $PW tests/e2e/sua-ca-ho-so.spec.ts --grep "một Lưu" \
      && DB_LANE=$DB_LANE DB_PORT=$DB_PORT $PW -c playwright.db.config.ts tests/e2e-db/khuon-tao-moi.spec.ts --grep "một Lưu" ;;
  E7) $PW tests/e2e/sua-ca-ho-so.spec.ts --grep "rời khi đang sửa" ;;
  E8) $V tests/khuon-tao-moi-luat-truong.test.ts && $PW tests/e2e/khuon-tao-moi.spec.ts tests/e2e/sua-ca-ho-so.spec.ts --grep "T[0-9]+ ·" ;;
  E9) $V tests/khuon-tao-moi-khoi-goi-y.test.ts && $PW tests/e2e/khuon-tao-moi.spec.ts --grep "ô mã căn có gợi ý" ;;
  E10) $PW tests/e2e/ho-so-can.spec.ts tests/e2e/ho-so-can-khuon.spec.ts tests/e2e/sua-thong-tin-can.spec.ts ;;
  *) echo "usage: chay.sh E1..E10" >&2; exit 2 ;;
esac
