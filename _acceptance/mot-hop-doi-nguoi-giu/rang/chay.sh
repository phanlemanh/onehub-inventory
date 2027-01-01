#!/usr/bin/env bash
# Commands of the record mot-hop-doi-nguoi-giu, one per eval, run from anywhere.
# Usage: bash _acceptance/mot-hop-doi-nguoi-giu/rang/chay.sh <E1|E2|anh|soat>
#   E1 the unit cases · E2 the pages on Postgres (DB_LANE, DB_PORT): each runs HEAD, then its breaks (pha.mjs)
#   anh the pictures of E3, on Postgres · soat only asks whether every break still finds its place; runs no test
set -euo pipefail
cd "$(dirname "$0")/../../.."
SLUG=mot-hop-doi-nguoi-giu
export NO_COLOR=1 ANTHROPIC_API_KEY=""
unset MOT_HOP_ANH
name="${1:-}"

postgres() {
  unset DATABASE_URL
  export DB_LANE="${DB_LANE:-mothop}" DB_PORT="${DB_PORT:-5697}"
  # A Postgres that already answers is the caller's and stays; one started here goes when the run ends.
  if ! nc -z 127.0.0.1 "$DB_PORT" 2>/dev/null; then
    make db-up
    trap 'make db-down' EXIT
  fi
}

case "$name" in
  E1 | soat) node "_acceptance/$SLUG/rang/pha.mjs" "$name" ;;
  E2)
    postgres
    node "_acceptance/$SLUG/rang/pha.mjs" E2
    ;;
  anh)
    postgres
    mkdir -p "_acceptance/$SLUG/evidence"
    MOT_HOP_ANH="$PWD/_acceptance/$SLUG/evidence" npx playwright test -c playwright.db.config.ts "tests/e2e-db/$SLUG.spec.ts" \
      --project=1440 --workers=1 --retries=0 --reporter=list -g "hộp thư (1440|1024|768): |căn đã xoá"
    ;;
  *)
    echo "unknown command: $name" >&2
    exit 2
    ;;
esac
