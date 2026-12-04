#!/usr/bin/env bash
# Runs one eval of the may-giu-nut record (row VP12) from the repository root. Red when the run finds 0 cases.
set -euo pipefail
cd "$(dirname "$0")/../../.."
VT="npx vitest run --coverage.enabled=false --reporter=verbose"
case "${1:-}" in
  E1) $VT tests/may-giu-nut-ban-do.test.ts ;;
  E2) $VT tests/may-giu-nut-luat.test.ts -t "AC-3" ;;
  E10) $VT tests/may-giu-nut-luat.test.ts -t "AC-4" ;;
  E11) $VT tests/may-giu-nut-luat.test.ts -t "AC-5" ;;
  E12) $VT tests/may-giu-nut-luat.test.ts -t "AC-6" ;;
  E13) $VT tests/may-giu-nut-luat.test.ts -t "AC-7" ;;
  E3) npx playwright test tests/e2e/may-giu-nut.spec.ts ;;
  E4) DB_LANE="${DB_LANE:-vp12}" DB_PORT="${DB_PORT:-5583}" npx playwright test -c playwright.db.config.ts --project 'vai-*' tests/e2e-db/may-giu-nut.spec.ts ;;
  E5) $VT tests/may-giu-nut-so.test.ts ;;
  E6) $VT tests/may-giu-nut-ten-ba-cham.test.tsx ;;
  E7) $VT tests/bo-nut-vai-man.test.ts -t "Chỗ" ;;
  *) echo "chay.sh: unknown eval '${1:-}'" >&2; exit 2 ;;
esac
