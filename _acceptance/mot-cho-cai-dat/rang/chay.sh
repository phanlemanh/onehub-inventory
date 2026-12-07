#!/usr/bin/env bash
# Grading commands of mot-cho-cai-dat (row IA-1), one case per eval id. Vitest and Playwright fail on zero tests run.
set -euo pipefail
cd "$(dirname "$0")/../../.."
V="npx vitest run --coverage.enabled=false --reporter=verbose"
PWDB="npx playwright test -c playwright.db.config.ts"
export DB_LANE="${DB_LANE:-i}" DB_PORT="${DB_PORT:-5592}"
case "${1:-}" in
  E1) $V tests/mot-cho-cai-dat.test.ts ;;
  E2) $PWDB tests/e2e-db/mot-cho-cai-dat.spec.ts --grep "AC-[1-6]" ;;
  E3) $V tests/language.test.ts tests/mot-cho-cai-dat.test.ts -t "label" \
      && ! grep -rn "Cài đặt sàn" src --include=*.ts --include=*.tsx ;;
  E4) $PWDB tests/e2e-db/mot-cho-cai-dat.spec.ts --grep "AC-7|AC-9" ;;
  *) echo "usage: chay.sh E1..E4" >&2; exit 2 ;;
esac
