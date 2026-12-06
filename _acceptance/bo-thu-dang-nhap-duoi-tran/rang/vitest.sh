#!/usr/bin/env bash
# The pinned test blocks of row 1w, one name at a time, so the evidence names a command file as the verifier.
#   bash _acceptance/bo-thu-dang-nhap-duoi-tran/rang/vitest.sh 1W-<n>   the describe blocks named «(1W-<n>)»
#   bash _acceptance/bo-thu-dang-nhap-duoi-tran/rang/vitest.sh AC-      every «(AC-n)» and «(PH-n)» block of the CI pins
# Green only when at least one test of the name passed and none failed: a name that matches no block is red.
set -uo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/../../.." || exit 2
case "${1:-}" in
  1W-1 | 1W-3) files=(tests/ci-yml-patch.test.ts) ;;
  1W-5) files=(tests/dem-giao-nhan.test.ts) ;;
  1W-8) files=(tests/ci-db.test.ts) ;;
  1W-9) files=(tests/rerun-red.test.ts tests/bai-do.test.ts) ;;
  AC-) files=(tests/ci-yml-patch.test.ts) ;;
  *)
    echo "vitest.sh: give 1W-1, 1W-3, 1W-5, 1W-8, 1W-9 or AC-" >&2
    exit 2
    ;;
esac
if [ "$1" = AC- ]; then
  pattern='\((AC|PH)-[0-9]'
else
  pattern="\\($1\\)"
fi
out="$(npx vitest run "${files[@]}" -t "$pattern" --coverage.enabled=false --reporter=verbose 2>&1)"
code=$?
printf '%s\n' "$out"
summary="$(printf '%s\n' "$out" | grep -E '^ +Tests +' | tail -n 1 | sed 's/^ *Tests *//')"
if [ "$code" -ne 0 ] || printf '%s' "$summary" | grep -q failed || ! printf '%s' "$summary" | grep -Eq '[1-9][0-9]* passed'; then
  echo "vitest.sh: $1 HONG (${summary:-no summary}, exit $code)"
  exit 1
fi
echo "vitest.sh: $1 ok ($summary)"
