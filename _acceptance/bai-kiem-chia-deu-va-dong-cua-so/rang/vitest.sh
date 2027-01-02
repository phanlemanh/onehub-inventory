#!/usr/bin/env bash
# The test blocks of row bai-kiem-chia-deu-va-dong-cua-so, one eval at a time.
#   bash _acceptance/bai-kiem-chia-deu-va-dong-cua-so/rang/vitest.sh E1|E2|E3|E4|E8|E9|E10
# Green only when every file has a passed test and none is red: a name that matches no test is red.
set -uo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/../../.." || exit 2
ten=""
case "${1:-}" in
  E1) tep=(tests/ci-db.test.ts) ten="\\(CP-[234]\\)" ;;
  E2) tep=(tests/ci-db.test.ts) ten="\\(CP-[124]\\)" ;;
  E3) tep=(tests/ci-db.test.ts tests/ci-yml-patch.test.ts) ten="\\(ML-2\\)" ;;
  E4) tep=(tests/giao-san-dong-cua-so.test.ts) ;;
  E8) tep=(tests/dem-giao-nhan.test.ts) ten="a slow reader gets every line" ;;
  E9) tep=(tests/rerun-red.test.ts) ten="a slow reader gets every red test" ;;
  E10) tep=(tests/ci-yml-patch.test.ts tests/ci-db-chia-phan.test.ts) ;;
  *)
    echo "vitest.sh: give E1, E2, E3, E4, E8, E9 or E10" >&2
    exit 2
    ;;
esac
export NO_COLOR=1
unset FORCE_COLOR
hong=0 tong=""
for t in "${tep[@]}"; do
  out="$(npx vitest run "$t" ${ten:+-t "$ten"} --coverage.enabled=false --reporter=verbose 2>&1)"
  code=$?
  printf '%s\n' "$out"
  summary="$(printf '%s\n' "$out" | grep -E '^ +Tests +' | tail -n 1 | sed 's/^ *Tests *//')"
  if [ "$code" -ne 0 ] || printf '%s' "$summary" | grep -q failed || ! printf '%s' "$summary" | grep -Eq '[1-9][0-9]* passed'; then
    hong=1
  fi
  tong="${tong:+$tong; }$t: ${summary:-no summary}, exit $code"
done
[ "$hong" -eq 0 ] || { echo "vitest.sh: $1 HONG ($tong)"; exit 1; }
echo "vitest.sh: $1 ok ($tong)"
