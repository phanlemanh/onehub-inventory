#!/usr/bin/env bash
# Commands of the record hop-da-ban-tranh-cho-vua-cham, one per eval, run from anywhere. The sample company, no Postgres.
# Usage: bash _acceptance/hop-da-ban-tranh-cho-vua-cham/rang/chay.sh <E1|E2|E4|anh|soat>
#   E1 the box in a real browser · E2 the unit cases: each runs HEAD, then its breaks (pha.mjs)
#   E4 signed tests of the other rows that share the box, as they are
#   anh the pictures of E5 · soat only asks whether every break still finds its place; runs no test
set -euo pipefail
cd "$(dirname "$0")/../../.."
SLUG=hop-da-ban-tranh-cho-vua-cham
export NO_COLOR=1 DATABASE_URL="" ANTHROPIC_API_KEY=""
unset HDB_ANH
name="${1:-}"

case "$name" in
  E1 | E2 | soat) node "_acceptance/$SLUG/rang/pha.mjs" "$name" ;;
  E4)
    unit=(tests/form-dialog.test.tsx tests/go-chu-khong-chon-nham.test.tsx tests/gia-chua-ro-don-vi-man.test.tsx
      tests/cham-hai-lan-khong-doi-gia.test.tsx tests/mot-khoi-mot-kieu tests/don-mot-kieu tests/hop-hoi
      src/modules/listings/ui/listing-cell-edit.test.tsx)
    page=(tests/e2e/sua-tren-o.spec.ts tests/e2e/sua-nhanh-tren-dien-thoai.spec.ts)
    # Neither runner says anything of a name that matches no file, as long as another one does.
    for f in "${unit[@]}" "${page[@]}"; do [ -e "$f" ] || { echo "no such test: $f" >&2; exit 2; }; done
    # Against main as this row found it: a newer main merged into the branch may change them, this row may not.
    base=$(git merge-base HEAD origin/main)
    changed=$(git diff --name-only "$base" HEAD -- "${unit[@]}" "${page[@]}")
    [ -z "$changed" ] || { echo "a signed test was changed by this row: $changed" >&2; exit 1; }
    npx vitest run "${unit[@]}" --coverage.enabled=false
    npx playwright test "${page[@]}" --workers="${HDB_WORKERS:-2}" --retries=0 --reporter=list
    ;;
  anh)
    mkdir -p "_acceptance/$SLUG/evidence"
    HDB_ANH="$PWD/_acceptance/$SLUG/evidence" npx playwright test "tests/e2e/$SLUG.spec.ts" --project=360 --project=1440 \
      --workers=1 --retries=0 --reporter=list -g "pictures"
    ;;
  *) echo "unknown command: $name" >&2; exit 2 ;;
esac
