#!/usr/bin/env bash
# Grading commands of ho-so-va-cac-san-cua-toi (row IA-2), one case per eval id. Vitest and Playwright fail on zero tests run.
set -euo pipefail
cd "$(dirname "$0")/../../.."
V="npx vitest run --coverage.enabled=false --reporter=verbose"
PWDB="npx playwright test -c playwright.db.config.ts"
export DB_LANE="${DB_LANE:-i}" DB_PORT="${DB_PORT:-5592}"
case "${1:-}" in
  E1) $V tests/ho-so-va-cac-san-cua-toi.test.tsx ;;
  E2) $PWDB tests/e2e-db/ho-so-va-cac-san-cua-toi.spec.ts --grep "AC-[1-7] " ;;
  E3) $V tests/language.test.ts tests/ia-dat-ten.test.ts tests/ho-so-va-cac-san-cua-toi.test.tsx -t "label|T-" ;;
  E4) $PWDB tests/e2e-db/ho-so-va-cac-san-cua-toi.spec.ts --grep "AC-9|AC-10" \
      && $PWDB tests/e2e-db/mot-cho-cai-dat.spec.ts --grep "AC-7" ;;
  *) echo "usage: chay.sh E1..E4" >&2; exit 2 ;;
esac
