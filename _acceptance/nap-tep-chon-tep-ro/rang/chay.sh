#!/usr/bin/env bash
# Commands of the record nap-tep-chon-tep-ro (row NT-P), one per eval, run from the repository root.
# Usage: bash _acceptance/nap-tep-chon-tep-ro/rang/chay.sh <E-id>
set -euo pipefail
cd "$(dirname "$0")/../../.."

vt() { npx vitest run "$@" --coverage.enabled=false --reporter=verbose; }

case "${1:-}" in
  E1) vt tests/nap-tep-chon-tep-ro.test.ts ;;
  E2) vt tests/nap-tep-chon-tep-ro-man.test.tsx ;;
  E3) npx playwright test tests/e2e/nap-tep-chon-tep-ro.spec.ts --project=1024 --project=1440 --reporter=list ;;
  # The pictures E4 reads, taken at the graded commit (1440, light).
  anh) NAP_TEP_ANH=1 npx playwright test tests/e2e/nap-tep-chon-tep-ro.spec.ts --project=1440 -g "pictures for E4" --reporter=list ;;
  E5) vt tests/nhap-tep-hinh-dang-man.test.tsx tests/nhap-excel-man.test.tsx tests/nhap-tep-qua-nhieu-dong-man.test.tsx \
        tests/nap-tep-chon-tep-ro-man.test.tsx ;;
  *) echo "unknown eval: ${1:-}" >&2; exit 2 ;;
esac
