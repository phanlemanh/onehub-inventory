#!/usr/bin/env bash
# Commands of the record nap-tep-loi-excel-moi (row NT-H), one per eval, run from the repository root.
# Usage: bash _acceptance/nap-tep-loi-excel-moi/rang/chay.sh <E-id>
set -euo pipefail
cd "$(dirname "$0")/../../.."

vt() { npx vitest run "$@" --coverage.enabled=false --reporter=verbose; }

case "${1:-}" in
  E1) vt tests/nhap-tep-loi-excel-moi.test.ts ;;
  E2) vt tests/nhap-tep-loi-excel-moi-man.test.tsx ;;
  # Lane P's Postgres unless told otherwise.
  E3) DB_LANE="${DB_LANE:-p}" DB_PORT="${DB_PORT:-5595}" npx vitest run -c vitest.db.config.ts tests/db/nhap-tep-loi-excel-moi.db.test.ts --reporter=verbose ;;
  # The pictures E4 reads, taken at the graded commit, axe checked on each.
  anh) NAP_TEP_ANH=1 npx playwright test tests/e2e/nhap-tep-loi-excel-moi.spec.ts --project=1024 --project=1440 --reporter=list ;;
  E5) old=$(grep -lE "modules/imports" tests/*.test.ts tests/*.test.tsx | grep -v '/nhap-tep-loi-excel-moi')
      n=$(echo "$old" | wc -l | tr -d ' ')
      echo "E5 runs $n test files of the import module"
      [ "$n" -ge 40 ] || { echo "too few test files of the import module: $n" >&2; exit 1; }
      base=$(git merge-base origin/main HEAD)
      # shellcheck disable=SC2086
      got=$(git diff -U0 "$base" -- $old | grep -E '^[-+]' || true)
      want='--- a/tests/nap-tep-chon-tep-ro.test.ts
+++ b/tests/nap-tep-chon-tep-ro.test.ts
-    const rows = [HEAD, ...Array.from({ length: 12 }, (_, i) => unit(i + 1))];
+    const rows = [HEAD, ...Array.from({ length: 24 }, (_, i) => unit(i + 1))];'
      [ "$got" = "$want" ] || { echo "an old test file changed past the one data line:" >&2; echo "$got" >&2; exit 1; }
      # shellcheck disable=SC2086
      vt $old ;;
  *) echo "unknown eval: ${1:-}" >&2; exit 2 ;;
esac
