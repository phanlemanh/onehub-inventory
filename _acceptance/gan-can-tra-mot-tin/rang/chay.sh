#!/usr/bin/env bash
# Commands of the record gan-can-tra-mot-tin, one per eval, run from the repository root.
# Usage: bash _acceptance/gan-can-tra-mot-tin/rang/chay.sh <E-id>
# Every run needs this record's lane first: make db-up DB_LANE=a DB_PORT=5583. One run at a time on one lane.
set -euo pipefail
cd "$(dirname "$0")/../../.."
export DB_LANE="${DB_LANE:-a}" DB_PORT="${DB_PORT:-5583}" DATABASE_URL= ANTHROPIC_API_KEY=

db() { npx vitest run -c vitest.db.config.ts --reporter=verbose "$@"; }

# The same file applied twice by hand leaves the same two rules: migrate.sh alone skips a file it has recorded.
twice() (
  # shellcheck source=db/scripts/psql.sh
  source db/scripts/psql.sh
  name=gan_can_hai_lan
  rules="select string_agg(polname || pg_get_expr(polwithcheck, polrelid), '|' order by polname) from pg_policy
    where polname in ('listing_units_insert_by_permission', 'listing_pending_units_insert_by_permission')"
  pg_cmd postgres "drop database if exists $name with (force)"
  pg_cmd postgres "create database $name"
  bash db/scripts/migrate.sh "$name" >/dev/null
  before=$(pg_cmd "$name" "$rules")
  pg_sql "$name" <db/migrations/053_gan_can_tra_mot_tin.sql
  after=$(pg_cmd "$name" "$rules")
  pg_cmd postgres "drop database $name with (force)"
  if [ -z "$before" ] || [ "$before" != "$after" ]; then
    echo "gan-can-hai-lan: luật đổi ở lần hai" >&2
    exit 1
  fi
  echo "gan-can-hai-lan: hai luật y nguyên"
)

case "${1:-}" in
  E1) db tests/db/gan-can-tra-mot-tin.db.test.ts ;;
  E2) bash db/scripts/cach-ly.sh; twice ;;
  E3) db tests/db/bang-quyen.db.test.ts tests/db/nhap-excel.db.test.ts tests/db/them-can.db.test.ts \
    tests/db/can-cho-khop-muon-du-an.db.test.ts tests/db/sua-go-xoa-du-lieu.db.test.ts ;;
  E4) npx playwright test -c playwright.db.config.ts tests/e2e-db/nhap-excel.spec.ts --project=1440 \
    -g "ghep cot theo chuan: dang-that.xlsx" ;;
  *) echo "chay.sh: unknown eval '${1:-}'" >&2; exit 2 ;;
esac
