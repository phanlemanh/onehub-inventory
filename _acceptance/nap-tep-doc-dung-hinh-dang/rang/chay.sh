#!/usr/bin/env bash
# Commands of the record nap-tep-doc-dung-hinh-dang (row NT-A), one per eval, run from the repository root.
# Usage: bash _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh <E-id|anh>
# E5 takes no pictures, so a grading run never rewrites the images E6 reads; `anh` takes them, once, before grading.
set -euo pipefail
cd "$(dirname "$0")/../../.."

vt() { npx vitest run "$@" --coverage.enabled=false --reporter=verbose; }
lane() { DB_LANE="${DB_LANE:-nt}" DB_PORT="${DB_PORT:-5597}" "$@"; }
pwdb() {
  lane npx playwright test -c playwright.db.config.ts tests/e2e-db/nhap-excel.spec.ts -g "hinh dang" \
    --project=1024 --project=1440 --reporter=list "$@"
}

case "${1:-}" in
  E1) vt tests/nhap-tep-hinh-dang.test.ts tests/nhap-excel-doc-tep.test.ts tests/nhap-tep-qua-nhieu-dong.test.ts ;;
  E2) vt tests/nhap-tep-hinh-dang-man.test.tsx tests/nhap-excel-man.test.tsx tests/nhap-tep-qua-nhieu-dong-man.test.tsx ;;
  E3) vt tests/nhap-tep-o-loi.test.ts ;;
  E4) lane npx vitest run -c vitest.db.config.ts tests/db/nhap-excel.db.test.ts -t "o loi va ten trang" --reporter=verbose ;;
  E9) lane npx vitest run -c vitest.db.config.ts tests/db/nhap-excel.db.test.ts -t "dap an qua cua" --reporter=verbose ;;
  E5) pwdb ;;
  anh) HINH_DANG_ANH=1 pwdb ;;
  *) echo "unknown eval: ${1:-}" >&2; exit 2 ;;
esac
