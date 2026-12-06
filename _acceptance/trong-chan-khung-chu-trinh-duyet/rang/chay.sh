#!/usr/bin/env bash
# Grading commands of trong-chan-khung-chu-trinh-duyet (VP13), one case per eval id. Each case fails on zero tests run.
# Browser cases run on this lane's Postgres (DB_LANE, DB_PORT); playwright.db.config.ts makes its own scratch database.
set -euo pipefail
cd "$(dirname "$0")/../../.."
V="npx vitest run --coverage.enabled=false --reporter=verbose"
PWDB="npx playwright test -c playwright.db.config.ts"
export DB_LANE="${DB_LANE:-vp13}" DB_PORT="${DB_PORT:-5598}"
case "${1:-}" in
  E1) $V tests/vp13-trong.test.tsx && $PWDB tests/e2e-db/vp13.spec.ts --grep "trống" ;;
  E2) $PWDB tests/e2e-db/vp13.spec.ts --grep "chân khung" ;;
  E3) $V src/modules/company-config/ui/fee-part.test.tsx && $PWDB tests/e2e-db/vp13.spec.ts --grep "thêm khoản" ;;
  E4) $PWDB tests/e2e-db/vp13.spec.ts --grep "ô tệp" ;;
  E5) $V tests/vp13-moi-nguoi.test.tsx && $PWDB tests/e2e-db/vp13.spec.ts --grep "hộp mời" ;;
  E6) $PWDB tests/e2e-db/vp13.spec.ts --grep "vùng thông báo" ;;
  E7) node -e "const l=require('./tests/e2e/may-giu-nut.lech.json');const a=(Array.isArray(l)?l:l.lech||[]).filter(x=>x.hang==='VP13');if(a.length){console.error('VP13 drift rows left: '+a.length);process.exit(1)}console.log('no VP13 drift row')" \
      && npx playwright test tests/e2e/may-giu-nut.spec.ts && $PWDB tests/e2e-db/may-giu-nut.spec.ts ;;
  E8) $PWDB tests/e2e-db/vp13.spec.ts --grep "cột thứ hai" ;;
  E9) $PWDB tests/e2e-db/vp13.spec.ts --grep "không tìm thấy" ;;
  E10) $V tests/vp13-so-thiet-ke.test.ts && make check ;;
  *) echo "usage: chay.sh E1..E10" >&2; exit 2 ;;
esac
