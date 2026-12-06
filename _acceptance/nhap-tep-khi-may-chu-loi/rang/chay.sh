#!/usr/bin/env bash
# Commands of the record nhap-tep-khi-may-chu-loi (row 11a), one per eval, run from the repository root.
# Usage: bash _acceptance/nhap-tep-khi-may-chu-loi/rang/chay.sh <E-id|anh>
# E2 takes no pictures, so a grading run never rewrites the images E3 reads; `anh` takes them, once, before grading.
set -euo pipefail
cd "$(dirname "$0")/../../.."

vt() { npx vitest run "$@" --coverage.enabled=false --reporter=verbose; }
pwdb() {
  DB_LANE="${DB_LANE:-nt}" DB_PORT="${DB_PORT:-5597}" \
    npx playwright test -c playwright.db.config.ts tests/e2e-db/nhap-excel.spec.ts -g "danh sach dau chu loi" \
    --project=360 --project=414 --project=1024 --project=1440 --reporter=list "$@"
}

case "${1:-}" in
  E1) vt tests/nhap-tep-khi-may-chu-loi.test.tsx tests/nhap-excel-man.test.tsx ;;
  E2) pwdb ;;
  anh) DAU_CHU_LOI_ANH=1 pwdb ;;
  *) echo "unknown eval: ${1:-}" >&2; exit 2 ;;
esac
