#!/usr/bin/env bash
# Commands of the record nap-tep-trang-dau-qua-dai (row NT-I), one per eval, run from the repository root.
# Usage: bash _acceptance/nap-tep-trang-dau-qua-dai/rang/chay.sh <E-id>
set -euo pipefail
cd "$(dirname "$0")/../../.."
HERE=_acceptance/nap-tep-trang-dau-qua-dai/rang

vt() { npx vitest run "$@" --coverage.enabled=false --reporter=verbose; }

case "${1:-}" in
  E1) vt tests/nap-tep-trang-dau.test.ts ;;
  E2) vt tests/nap-tep-trang-dau-man.test.tsx ;;
  E3) npx playwright test tests/e2e/nap-tep-trang-dau.spec.ts --project=1024 --project=1440 --reporter=list ;;
  # The pictures E4 reads, taken at the graded commit (1440, light).
  anh) NAP_TEP_ANH=1 npx playwright test tests/e2e/nap-tep-trang-dau.spec.ts --project=1440 -g "pictures for E4" --reporter=list ;;
  # Every unit and screen test that imports the module, found by what it imports, less this row's own two.
  E5) old=$(grep -lE "modules/imports" tests/*.test.ts tests/*.test.tsx | grep -v '/nap-tep-trang-dau')
      n=$(echo "$old" | wc -l | tr -d ' ')
      echo "E5 runs $n test files of the import module"
      [ "$n" -ge 40 ] || { echo "too few test files of the import module: $n" >&2; exit 1; }
      node "$HERE/doi-chieu.mjs"
      # shellcheck disable=SC2086
      vt $old ;;
  *) echo "unknown eval: ${1:-}" >&2; exit 2 ;;
esac
