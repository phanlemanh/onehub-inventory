#!/usr/bin/env bash
# Commands of the record cham-hai-lan-khong-doi-gia, one per eval, run from anywhere.
# Usage: bash _acceptance/cham-hai-lan-khong-doi-gia/rang/chay.sh <E1|E2|E3|E4|E7|anh>
#   E1 the two places that ask about a price · E2 the box that closes a sale · E3 the unit cases: each runs HEAD, then its breaks
#   E4 signed tests of other rows, as they are · anh the pictures of E5
#   E7 the button that answered while its write is on the way, on Postgres (DB_LANE, DB_PORT), with its breaks
set -euo pipefail
cd "$(dirname "$0")/../../.."
SLUG=cham-hai-lan-khong-doi-gia
# The sample company is what a page without a database shows, and nothing here asks for one.
export NO_COLOR=1 DATABASE_URL="" ANTHROPIC_API_KEY=""
unset CHL_ANH
name="${1:-}"

case "$name" in
  E1 | E2 | E3) node "_acceptance/$SLUG/rang/pha-thu.mjs" "$name" ;;
  E4)
    unit=(tests/ap-0312/nut-gui.test.tsx tests/ngan-goi-hoi-truoc-khi-bo.test.tsx tests/hom-nay-ngan.test.tsx
      tests/don-mot-kieu/call-press.test.tsx)
    page=(tests/e2e/nut-luu-dung-cho.spec.ts tests/e2e/sua-tren-o.spec.ts tests/e2e/sua-nhanh-tren-dien-thoai.spec.ts
      tests/e2e/ngan-goi-hoi-truoc-khi-bo.spec.ts)
    # Neither runner says anything of a name that matches no file, as long as another one does.
    for f in "${unit[@]}" "${page[@]}"; do [ -f "$f" ] || { echo "no such test: $f" >&2; exit 2; }; done
    # Against the state this row was written on, not against main: main may still be without the row before it. A newer main
    # merged into the branch moves base.txt with it.
    base=$(cat "_acceptance/$SLUG/rang/base.txt")
    git merge-base --is-ancestor "$base" HEAD || { echo "base.txt names nothing this branch stands on: $base" >&2; exit 2; }
    changed=$(git diff --name-only "$base" HEAD -- "${unit[@]}" "${page[@]}")
    [ -z "$changed" ] || { echo "a signed test was changed by this row: $changed" >&2; exit 1; }
    npx vitest run "${unit[@]}" --coverage.enabled=false
    npx playwright test "${page[@]}" --workers="${CHL_WORKERS:-2}" --retries=0 --reporter=list
    ;;
  E7)
    unset DATABASE_URL
    export DB_LANE="${DB_LANE:-cchl}" DB_PORT="${DB_PORT:-5694}"
    # A Postgres that already answers is the caller's and stays; one started here goes when the run ends.
    if ! nc -z 127.0.0.1 "$DB_PORT" 2>/dev/null; then
      make db-up
      trap 'make db-down' EXIT
    fi
    node "_acceptance/$SLUG/rang/pha-thu.mjs" E7
    ;;
  anh) CHL_ANH="$PWD/_acceptance/$SLUG/evidence/sau" npx playwright test "tests/e2e/$SLUG.spec.ts" --project=360 --project=1440 \
    --workers=1 --retries=0 --reporter=list -g "pictures" ;;
  *) echo "unknown command: $name" >&2; exit 2 ;;
esac
