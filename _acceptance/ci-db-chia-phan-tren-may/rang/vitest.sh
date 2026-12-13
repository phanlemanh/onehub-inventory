#!/usr/bin/env bash
# The test blocks of row 1z, one name at a time, so the evidence names a command file as the verifier.
#   bash _acceptance/ci-db-chia-phan-tren-may/rang/vitest.sh 1Z-<n>   the describe blocks named «(1Z-<n>)»
# Green only when at least one test of the name passed and none failed: a name that matches no block is red.
set -uo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/../../.." || exit 2
case "${1:-}" in
  1Z-[1-6]) ;;
  *)
    echo "vitest.sh: give 1Z-1 … 1Z-6" >&2
    exit 2
    ;;
esac
pattern="\\($1\\)"
out="$(npx vitest run tests/ci-db-chia-phan.test.ts -t "$pattern" --coverage.enabled=false --reporter=verbose 2>&1)"
code=$?
printf '%s\n' "$out"
summary="$(printf '%s\n' "$out" | grep -E '^ +Tests +' | tail -n 1 | sed 's/^ *Tests *//')"
if [ "$code" -ne 0 ] || printf '%s' "$summary" | grep -q failed || ! printf '%s' "$summary" | grep -Eq '[1-9][0-9]* passed'; then
  echo "vitest.sh: $1 HONG (${summary:-no summary}, exit $code)"
  exit 1
fi
echo "vitest.sh: $1 ok ($summary)"
