#!/usr/bin/env bash
# The test blocks of row ci-e2e-db-muoi-lam-phan, one name at a time, so the evidence names a command file as the verifier.
#   bash _acceptance/ci-e2e-db-muoi-lam-phan/rang/vitest.sh ML-<n>   the blocks and tests named «(ML-<n>)»; 8 and 9 are not here
# Green only when every file of the name has a passed test and no test failed: a name that matches no block is red.
set -uo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/../../.." || exit 2
case "${1:-}" in
  ML-1 | ML-6) tep=(tests/ci-db.test.ts) ;;
  ML-2) tep=(tests/ci-db.test.ts tests/ci-yml-patch.test.ts) ;;
  ML-3) tep=(tests/ci-yml-patch.test.ts) ;;
  ML-4) tep=(tests/dem-giao-nhan.test.ts tests/bai-do.test.ts) ;;
  ML-5) tep=(tests/dem-giao-nhan.test.ts) ;;
  ML-7) tep=(tests/ci-db-chia-phan.test.ts) ;;
  *)
    echo "vitest.sh: give ML-1 … ML-7" >&2
    exit 2
    ;;
esac
# Vitest colours its lines on some machines even when piped: the summary below is read as plain text.
export NO_COLOR=1
unset FORCE_COLOR
hong=0 tong=""
for t in "${tep[@]}"; do
  out="$(npx vitest run "$t" -t "\\($1\\)" --coverage.enabled=false --reporter=verbose 2>&1)"
  code=$?
  printf '%s\n' "$out"
  summary="$(printf '%s\n' "$out" | grep -E '^ +Tests +' | tail -n 1 | sed 's/^ *Tests *//')"
  if [ "$code" -ne 0 ] || printf '%s' "$summary" | grep -q failed || ! printf '%s' "$summary" | grep -Eq '[1-9][0-9]* passed'; then
    hong=1
  fi
  tong="${tong:+$tong; }$t: ${summary:-no summary}, exit $code"
done
if [ "$hong" -ne 0 ]; then
  echo "vitest.sh: $1 HONG ($tong)"
  exit 1
fi
echo "vitest.sh: $1 ok ($tong)"
