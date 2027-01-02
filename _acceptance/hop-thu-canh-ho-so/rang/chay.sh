#!/usr/bin/env bash
# Commands of the record hop-thu-canh-ho-so, one per eval, run from anywhere.
# Usage: bash _acceptance/hop-thu-canh-ho-so/rang/chay.sh <E1|E3|anh|soat>
#   E1 the pages on Postgres (DB_LANE, DB_PORT): HEAD, then its breaks (pha.mjs)
#   E3 the record in Today and on the inventory: its width, the pin, the frame of a call, at 1440 and 1024; no Postgres
#   anh the pictures of E2, on Postgres · soat only asks whether every break still finds its place; runs no test
set -euo pipefail
cd "$(dirname "$0")/../../.."
SLUG=hop-thu-canh-ho-so
export NO_COLOR=1 ANTHROPIC_API_KEY=""
unset CANH_HO_SO_ANH
name="${1:-}"

postgres() {
  unset DATABASE_URL
  export DB_LANE="${DB_LANE:-canhhoso}" DB_PORT="${DB_PORT:-5697}"
  # A Postgres that already answers is the caller's and stays; one started here goes when the run ends.
  if ! nc -z 127.0.0.1 "$DB_PORT" 2>/dev/null; then
    make db-up
    trap 'make db-down' EXIT
  fi
}

case "$name" in
  soat) node "_acceptance/$SLUG/rang/pha.mjs" soat ;;
  E1)
    postgres
    node "_acceptance/$SLUG/rang/pha.mjs" E1
    ;;
  E3)
    npx playwright test tests/e2e/ghim-ngan.spec.ts tests/e2e/hom-nay-dung-khung-chung.spec.ts \
      --project=1440 --project=1024 --workers=2 --retries=0 --reporter=list
    ;;
  anh)
    postgres
    mkdir -p "_acceptance/$SLUG/evidence"
    CANH_HO_SO_ANH="$PWD/_acceptance/$SLUG/evidence" npx playwright test -c playwright.db.config.ts "tests/e2e-db/$SLUG.spec.ts" \
      --project=1440 --workers=1 --retries=0 --reporter=list -g "ở mọi cỡ màn|mở hay đóng"
    ;;
  *)
    echo "unknown command: $name" >&2
    exit 2
    ;;
esac
