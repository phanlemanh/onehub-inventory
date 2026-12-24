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
  E5) base=$(git merge-base origin/main HEAD)
      # Rows this branch stands on that are not in main yet (rang/nen-chong.txt, one commit a line): their tests are old
      # tests too, so the base is main with those rows merged into it, one after another. Once all are in main, main alone
      # is the base.
      stacked=$(grep -E '^[0-9a-f]{40}$' _acceptance/nap-tep-loi-excel-moi/rang/nen-chong.txt 2>/dev/null || true)
      for row in $stacked; do
        git merge-base --is-ancestor "$row" HEAD || { echo "the branch does not hold the row $row" >&2; exit 1; }
        git merge-base --is-ancestor "$row" "$base" && continue
        merged=$(git merge-tree --write-tree --name-only --no-messages "$base" "$row" || true)
        clash=$(echo "$merged" | tail -n +2 | grep -E '^tests/|\.test\.tsx?$' || true)
        [ -z "$clash" ] || { echo "the row $row clashes in a test, no base to compare with: $clash" >&2; exit 1; }
        # A commit no branch points at: the next row is merged into it.
        base=$(GIT_AUTHOR_NAME=e5 GIT_AUTHOR_EMAIL=e5@localhost GIT_COMMITTER_NAME=e5 GIT_COMMITTER_EMAIL=e5@localhost \
          git commit-tree "$(echo "$merged" | head -1)" -p "$base" -p "$row" -m "E5 base")
        echo "E5 compares with a row not in main yet: $row"
      done
      # The old tests are listed from the base, so a deleted one is missed by name, not silently skipped.
      old=$({ git grep -lE "modules/imports" "$base" -- 'tests/*.test.ts' 'tests/*.test.tsx'
        git grep -l "" "$base" -- 'src/modules/imports/*.test.ts'; } | sed "s/^$base://" | grep -vE '^tests/(db|e2e)')
      n=$(echo "$old" | wc -l | tr -d ' ')
      echo "E5 runs $n test files of the import module"
      [ "$n" -ge 60 ] || { echo "too few test files of the import module: $n" >&2; exit 1; }
      if [ "$base" = "$(git rev-parse HEAD)" ]; then
        echo "E5: the branch is in main, no base to compare the old tests with; the tests alone are run"
      else
        changed=$(git diff --no-renames --name-status "$base" -- tests 'src/**/*.test.ts' 'src/**/*.test.tsx' |
          grep -vE '^A[[:space:]]tests/((db|e2e)/)?nhap-tep-loi-excel-moi(-man|\.db)?\.(test|spec)\.tsx?$' || true)
        [ "$changed" = "$(printf 'M\ttests/nap-tep-chon-tep-ro.test.ts')" ] ||
          { echo "old test files changed past the one named:" >&2; echo "$changed" >&2; exit 1; }
        got=$(git diff -U0 "$base" -- tests/nap-tep-chon-tep-ro.test.ts | grep -E '^[-+]' | grep -vE '^(---|[+]{3}) ' || true)
        want='-    const rows = [HEAD, ...Array.from({ length: 12 }, (_, i) => unit(i + 1))];
+    const rows = [HEAD, ...Array.from({ length: 24 }, (_, i) => unit(i + 1))];'
        [ "$got" = "$want" ] || { echo "the old test changed past its one data line:" >&2; echo "$got" >&2; exit 1; }
      fi
      # shellcheck disable=SC2086
      vt $old ${E5_WORKERS:+--maxWorkers="$E5_WORKERS"} ;;
  *) echo "unknown eval: ${1:-}" >&2; exit 2 ;;
esac
