#!/usr/bin/env bash
# Commands of the record khung-luoi-va-ngan-chi-tiet (VP10), one per eval group, run from the repository root.
# Usage: bash _acceptance/khung-luoi-va-ngan-chi-tiet/rang/chay.sh <E-id>
set -euo pipefail
cd "$(dirname "$0")/../../.."

pw() { npx playwright test "$@" --reporter=list; }

case "${1:-}" in
  E1) pw tests/e2e/ho-so-can.spec.ts -g "E2 · the record floats beside the grid" ;;
  E2) pw tests/e2e/khung-luoi-nut.spec.ts -g "Q3 · " ;;
  E3) pw tests/e2e/ghim-ngan.spec.ts ;;
  E4) pw tests/e2e/khung-luoi-nut.spec.ts -g "Q2 · " ;;
  E5) pw tests/e2e/ho-so-can.spec.ts -g "toolbar" ;;
  E6) pw tests/e2e/ho-so-can.spec.ts -g "the record head on one line" ;;
  E7) pw tests/e2e/ho-so-can.spec.ts -g "44 px to press on a phone" ;;
  E8) pw tests/e2e/the-dien-thoai.spec.ts tests/e2e/sheet.spec.ts -g "vung-cham|sheet tab stops|tiep-can" ;;
  E9) pw tests/e2e/khung-luoi-nut.spec.ts -g "L2 · " ;;
  E10) pw tests/e2e/khung-luoi-nut.spec.ts -g "L3 · " ;;
  E11) pw tests/e2e/sheet.spec.ts -g "header buttons in view" ;;
  E12) pw tests/e2e/khung-luoi-nut.spec.ts -g "L6 · " ;;
  E22) pw tests/e2e/khung-luoi-nut.spec.ts -g "Hỏi-7 · " ;;
  E20) pw tests/e2e/khung-luoi-nut.spec.ts -g "Đã gửi · " ;;
  # E15 reads the signed-in browser suite from CI (the e2e-db job's co-phien step runs this same playwright config) on the
  # pinned commit instead of running it here again (ve-sinh-bai-do-va-luat-cham, owner's answer Hỏi-1 = K, 29/11):
  E15) make -s design-role-table && node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/doc-ci.mjs --cho 60 ;;
  # E16 measures VP10's own span, pinned after it merged (fixed after sign-off by row 11 on the supervisor's word that VP10 is on main; precedent d3694bcf):
  # base c55415fe = where the VP10 branch left main, head af17d93c = the VP10 branch tip merged in bc9d22f5.
  E16) git diff --exit-code --stat c55415fe3cd8cba215c31b56d5794600fd41093b af17d93c0453ec84bdd3941f85d5b1011e5d8992 -- src/components/ui src/components/reui && echo "vendor folders untouched" ;;
  *) echo "chay.sh: unknown eval '${1:-}'" >&2; exit 2 ;;
esac
