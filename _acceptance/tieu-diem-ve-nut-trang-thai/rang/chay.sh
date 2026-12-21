#!/usr/bin/env bash
# Commands of the record tieu-diem-ve-nut-trang-thai, one per group of evals.yaml, run from the repository root.
# Usage: bash _acceptance/tieu-diem-ve-nut-trang-thai/rang/chay.sh <don-vi|trinh-duyet|bh4|hai-chieu|nhan-cham|ca-tep|khong-noi>
set -uo pipefail
cd "$(dirname "$0")/../../.."
export FORCE_COLOR=0
HERE=_acceptance/tieu-diem-ve-nut-trang-thai/rang

# Runs a browser command and demands its count: a case skipped, retried or not reached is not a pass.
du() {
  local want="$1" log code
  shift
  log=$(mktemp)
  "$@" 2>&1 | tee "$log"
  code=${PIPESTATUS[0]}
  if [ "$code" -eq 0 ]; then
    grep -qE "^ +$want passed" "$log" || { echo "chay.sh: not «$want passed»" >&2; code=1; }
    grep -E "^ +[0-9]+ (skipped|flaky|did not run|interrupted)" "$log" >&2 && { echo "chay.sh: not every case ran" >&2; code=1; }
  fi
  rm -f "$log"
  return "$code"
}
PW="npx playwright test --project=1440 --retries=0"

case "${1:-}" in
  don-vi)
    npx vitest run tests/status-menu-focus.test.tsx tests/status-menu.test.tsx tests/cot-thu-hai-chi-noi-chon.test.tsx \
      tests/app-shell-status-shortcuts.test.tsx --coverage.enabled=false --reporter=verbose
    ;;
  trinh-duyet) du 15 $PW tests/e2e/tieu-diem-ve-nut-trang-thai.spec.ts --workers=1 --repeat-each=5 ;;
  bh4)
    # The «anh» case takes BH-4's pictures and skips itself unless BH4_ANH=1, so it is left out: it is no check of AC-9.
    du '[0-9]+' $PW tests/e2e/bang-hang-mot-dong-cong-cu.spec.ts --grep-invert "anh: the one-line toolbar" && du 1 $PW tests/e2e/cot-thu-hai-chi-noi-chon.spec.ts -g "AC-3 · one status filter"
    ;;
  hai-chieu) node $HERE/hai-chieu.mjs ;;
  nhan-cham)
    command -v taskpolicy >/dev/null || { echo "nhan-cham: needs macOS (taskpolicy -b keeps the run on the slow cores)" >&2; exit 2; }
    du 10 taskpolicy -b $PW tests/e2e/loc-dau-cot-an-dong.spec.ts --workers=1 --repeat-each=10 -g "red case: hiding"
    ;;
  ca-tep) du 4 $PW tests/e2e/loc-dau-cot-an-dong.spec.ts --workers=1 ;;
  khong-noi) node $HERE/khong-noi.mjs ;;
  *) echo "chay.sh: unknown group '${1:-}'" >&2; exit 2 ;;
esac
