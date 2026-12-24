#!/usr/bin/env bash
# Commands of the record man-ket-neu-dong-bi-bo, one per eval, run from the repository root.
# Usage: bash _acceptance/man-ket-neu-dong-bi-bo/rang/chay.sh <E1|E2|E3|E6|anh> [more arguments of vitest or playwright]
set -euo pipefail
cd "$(dirname "$0")/../../.."
export NO_COLOR=1
name="${1:-}"
shift || true
# This lane's Postgres unless told otherwise.
db() { DB_LANE="${DB_LANE:-tbm}" DB_PORT="${DB_PORT:-5652}" "$@"; }

case "$name" in
  E1) db npx vitest run -c vitest.db.config.ts tests/db/man-ket-neu-dong-bi-bo.db.test.ts --reporter=verbose "$@" ;;
  E2) npx vitest run tests/man-ket-neu-dong-bi-bo.test.tsx --coverage.enabled=false --reporter=verbose "$@" ;;
  E3) base=$(git merge-base origin/main HEAD)
      # A row this branch stands on that is not in main yet is the base in its place (rang/nen-chong.txt).
      row=$(grep -E '^[0-9a-f]{40}$' _acceptance/man-ket-neu-dong-bi-bo/rang/nen-chong.txt || true)
      if [ -n "$row" ] && git merge-base --is-ancestor "$row" HEAD && ! git merge-base --is-ancestor "$row" "$base"; then
        echo "E3 compares with a row not in main yet: $row"
        base=$row
      fi
      if [ "$base" = "$(git rev-parse HEAD)" ]; then
        echo "E3: the branch is in main, no base to compare with; the two old tests alone are run"
      else
        bad=0
        for f in src/modules/imports/store.ts src/modules/imports/table.ts src/modules/imports/mark.ts \
          tests/db/nap-tep-ap-giong-truoc.db.test.ts tests/db/nap-tep-ap-theo-lo.db.test.ts \
          tests/fixtures/nhap-excel/ap-giong-truoc.json; do
          was=$(git show "$base:$f" | shasum -a 256 | cut -c1-16)
          now=$(shasum -a 256 <"$f" | cut -c1-16)
          echo "$was $now $f"
          [ "$was" = "$now" ] || { echo "FAIL $f changed since $base"; bad=1; }
        done
        [ "$bad" = 0 ] || exit 1
      fi
      db npx vitest run -c vitest.db.config.ts tests/db/nap-tep-ap-giong-truoc.db.test.ts \
        tests/db/nap-tep-ap-theo-lo.db.test.ts --reporter=verbose "$@" ;;
  # The browser scenes themselves. No picture is kept: a pin of a signed record must not write into its folder.
  E6) db env -u MAN_KET_ANH npx playwright test -c playwright.db.config.ts tests/e2e-db/man-ket-neu-dong-bi-bo.spec.ts \
        --project=1024 --project=1440 --reporter=list "$@" ;;
  # The pictures E4 reads, taken at the graded commit, axe and the page width checked on each.
  anh) db env MAN_KET_ANH="$PWD/_acceptance/man-ket-neu-dong-bi-bo/evidence" npx playwright test -c playwright.db.config.ts tests/e2e-db/man-ket-neu-dong-bi-bo.spec.ts \
        --project=1024 --project=1440 --reporter=list "$@" ;;
  *) echo "unknown eval: $name" >&2; exit 2 ;;
esac
