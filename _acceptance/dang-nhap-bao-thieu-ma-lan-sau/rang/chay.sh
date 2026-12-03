#!/usr/bin/env bash
# Commands of the record dang-nhap-bao-thieu-ma-lan-sau, one per eval, run from the repository root.
# Usage: bash _acceptance/dang-nhap-bao-thieu-ma-lan-sau/rang/chay.sh <E-id|anh>
# E2 takes no pictures, so a grading run never rewrites the images E3 reads; `anh` takes them, once, before grading.
set -euo pipefail
cd "$(dirname "$0")/../../.."

vt() { npx vitest run "$@" --coverage.enabled=false --reporter=verbose; }
pwdb() {
  DB_LANE="${DB_LANE:-bm}" DB_PORT="${DB_PORT:-5583}" \
    npx playwright test -c playwright.db.config.ts "$@" --project=360 --project=414 --project=1024 --project=1440 --reporter=list
}

case "${1:-}" in
  E1) vt tests/dang-nhap-bao-thieu-ma.test.tsx tests/ap-0312/nut-gui.test.tsx ;;
  E2) pwdb tests/e2e-db/dang-nhap-bao-thieu-ma.spec.ts ;;
  anh) THIEU_MA_ANH=1 pwdb tests/e2e-db/dang-nhap-bao-thieu-ma.spec.ts ;;
  *) echo "unknown eval: ${1:-}" >&2; exit 2 ;;
esac
