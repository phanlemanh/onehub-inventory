#!/usr/bin/env bash
# Commands of the record khoi-phuc-thu-khong-do-oan, one per eval, run from anywhere.
# Usage: bash _acceptance/khoi-phuc-thu-khong-do-oan/rang/chay.sh <E1|E2|E3|E4|soat>
#   E1 the restore drill on a Postgres of its own that asks for the password, then its breaks (pha-bai.mjs)
#   E2 how the password is taken out of an address, on stand-in tools, then its breaks; no Postgres
#   E3 every stop line of the drill is in the runbook, then its break; no Postgres
#   E4 the tests the three commands had before this record: DB_LANE, DB_PORT for the lane's Postgres
#   soat only asks whether every break still finds its place; runs no test
# Made-up data only. Nothing here reads a variable or a file of a real environment.
set -euo pipefail
cd "$(dirname "$0")/../../.."
export NO_COLOR=1 ANTHROPIC_API_KEY=""
unset MIGRATE_DATABASE_URL LOGIN_DATABASE_URL KHOI_PHUC_ADMIN_URL KHOI_PHUC_LOGIN_URL KHOI_PHUC_GIU \
  SAO_LUU_LUOC_DO PSQL_DICH PG_DUMP_CMD PG_RESTORE_CMD PG_DUMP_ARGS PGPASSWORD
name="${1:-}"

case "$name" in
  soat | E1 | E2 | E3) node _acceptance/khoi-phuc-thu-khong-do-oan/rang/pha-bai.mjs "$name" ;;
  E4)
    unset DATABASE_URL
    export DB_LANE="${DB_LANE:-khoiphuc}" DB_PORT="${DB_PORT:-5704}"
    # A Postgres that already answers is the caller's and stays; one started here goes when the run ends.
    if ! nc -z 127.0.0.1 "$DB_PORT" 2>/dev/null; then
      make db-up
      trap 'make db-down' EXIT
    fi
    npx vitest run --config vitest.db.config.ts --coverage.enabled=false tests/db/sao-luu.db.test.ts \
      tests/db/chu-khong-sieu-cap.db.test.ts tests/db/cach-ly-dich.db.test.ts
    ;;
  *)
    echo "unknown command: $name" >&2
    exit 2
    ;;
esac
