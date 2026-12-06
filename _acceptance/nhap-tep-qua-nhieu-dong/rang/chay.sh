#!/usr/bin/env bash
# Commands of the record nhap-tep-qua-nhieu-dong (row 11b), one per eval, run from the repository root.
# Usage: bash _acceptance/nhap-tep-qua-nhieu-dong/rang/chay.sh <E-id|anh>
# E3 takes no pictures, so a grading run never rewrites the images E4 reads; `anh` takes them, once, before grading.
set -euo pipefail
cd "$(dirname "$0")/../../.."

vt() { npx vitest run "$@" --coverage.enabled=false --reporter=verbose; }
pwdb() {
  DB_LANE="${DB_LANE:-nt}" DB_PORT="${DB_PORT:-5597}" \
    npx playwright test -c playwright.db.config.ts tests/e2e-db/nhap-excel.spec.ts -g "qua nhieu dong" \
    --project=360 --project=414 --project=1024 --project=1440 --reporter=list "$@"
}

case "${1:-}" in
  E1) vt tests/nhap-tep-qua-nhieu-dong.test.ts tests/nhap-excel-doc-tep.test.ts ;;
  E2) vt tests/nhap-tep-qua-nhieu-dong-man.test.tsx tests/nhap-excel-man.test.tsx ;;
  E3) pwdb ;;
  anh) QUA_NHIEU_DONG_ANH=1 pwdb ;;
  *) echo "unknown eval: ${1:-}" >&2; exit 2 ;;
esac
