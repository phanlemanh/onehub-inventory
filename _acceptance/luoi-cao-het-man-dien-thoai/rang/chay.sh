#!/usr/bin/env bash
# Commands of the record luoi-cao-het-man-dien-thoai, one per eval, run from the repository root.
# Usage: bash _acceptance/luoi-cao-het-man-dien-thoai/rang/chay.sh <E-id>
# Browser runs without a database, as CI does (DATABASE_URL empty): the screens open with sample data.
set -euo pipefail
cd "$(dirname "$0")/../../.."

case "${1:-}" in
  E1) DATABASE_URL= npx playwright test tests/e2e/luoi-cao-het-man.spec.ts --project=1440 --workers=1 --reporter=line ;;
  E2) DATABASE_URL= npx playwright test tests/e2e/khung-luoi-nut.spec.ts --project=1024 --project=1440 --workers=2 --reporter=line -g "Q2" ;;
  E5) DATABASE_URL= npx playwright test tests/e2e/luoi-cao-het-man.spec.ts --project=1440 --workers=1 --reporter=line -g "edge AC-2" ;;
  E6) DATABASE_URL= npx playwright test tests/e2e/luoi-cao-het-man.spec.ts --project=1440 --workers=1 --reporter=line -g "edge AC-3" ;;
  E7) DATABASE_URL= npx playwright test tests/e2e/luoi-cao-het-man.spec.ts --project=1440 --workers=1 --reporter=line -g "edge AC-5" ;;
  E8) DATABASE_URL= npx playwright test tests/e2e/luoi-cao-het-man.spec.ts --project=1440 --workers=1 --reporter=line -g "row from the address" ;;
  E3) node _acceptance/luoi-cao-het-man-dien-thoai/rang/giu-dong.mjs --root . ;;
  *) echo "unknown eval: ${1:-}" >&2; exit 2 ;;
esac
