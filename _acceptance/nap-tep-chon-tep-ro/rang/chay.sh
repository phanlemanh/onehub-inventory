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
  # Every screen test of the import screen the row found, by the names E5 promises, less this row's own test (round 1
  # found a hand list of three): the list is read from the tree at run time, so a test added later is run too.
  E5) old=$(ls tests/nhap-*-man.test.tsx tests/nap-tep-*-man.test.tsx | grep -v '/nap-tep-chon-tep-ro-man\.test\.tsx$')
      [ -n "$old" ] || { echo "no screen test of the import screen found" >&2; exit 1; }
      echo "E5 runs $(echo "$old" | wc -l | tr -d ' ') screen tests:" $old
      # shellcheck disable=SC2086
      vt $old ;;
  *) echo "unknown eval: ${1:-}" >&2; exit 2 ;;
esac
