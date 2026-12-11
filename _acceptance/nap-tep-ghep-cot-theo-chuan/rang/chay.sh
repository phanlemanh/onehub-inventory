#!/usr/bin/env bash
# Commands of the record nap-tep-ghep-cot-theo-chuan (row NT-B), one per eval, run from the repository root.
# Usage: bash _acceptance/nap-tep-ghep-cot-theo-chuan/rang/chay.sh <E-id|anh>
# E7 takes no pictures, so a grading run never rewrites the images E8 reads; `anh` takes them, once, before grading.
set -euo pipefail
cd "$(dirname "$0")/../../.."

vt() { npx vitest run "$@" --coverage.enabled=false --reporter=verbose; }
lane() { DB_LANE="${DB_LANE:-p}" DB_PORT="${DB_PORT:-5595}" "$@"; }
vdb() { lane npx vitest run -c vitest.db.config.ts tests/db/nhap-tep-ghep-cot.db.test.ts -t "$1" --reporter=verbose; }
pwdb() {
  lane npx playwright test -c playwright.db.config.ts tests/e2e-db/nhap-excel.spec.ts -g "ghep cot theo chuan" \
    --project=1024 --project=1440 --reporter=list "$@"
}

case "${1:-}" in
  E1) vt tests/nhap-tep-ghep-cot.test.ts tests/nhap-excel-ghep-cot.test.ts tests/nhap-tep-hinh-dang.test.ts ;;
  E2) vt tests/nhap-tep-ghep-cot-man.test.tsx tests/nhap-excel-man.test.tsx tests/nhap-tep-hinh-dang-man.test.tsx ;;
  E3) vt tests/nhap-tep-ghep-cot-dap-an.test.ts ;;
  E4) vdb "truong rieng ma ghep mau mot phan chu nha" ;;
  E5) vdb "dau dong" ;;
  E6) vdb "bo tep thu qua cua" ;;
  E7) pwdb ;;
  anh) GHEP_COT_ANH=1 pwdb ;;
  *) echo "unknown eval: ${1:-}" >&2; exit 2 ;;
esac
