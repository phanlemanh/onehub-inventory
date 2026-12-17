#!/usr/bin/env bash
# Commands of the record so-do-dot-bo-sheet (row 20), one per eval of evals.yaml, run from the repository root.
# Usage: bash _acceptance/so-do-dot-bo-sheet/rang/chay.sh <E1..E7>   ·   --list prints the evals.
# The lane's Postgres: DB_LANE/DB_PORT, default v/5593. No .env value is read here.
set -euo pipefail
cd "$(dirname "$0")/../../.."

export DB_LANE="${DB_LANE:-v}" DB_PORT="${DB_PORT:-5593}"
DBT=tests/db/so-do-dot-bo-sheet.db.test.ts
UNIT=tools/so-do/so-do.test.ts

db() { npx vitest run -c vitest.db.config.ts "$DBT" -t "^$1 " --reporter=verbose; }
unit() { npx vitest run "$UNIT" -t "^$1 " --coverage.enabled=false --reporter=verbose; }

# E7: `make so-do` three ways; no output may carry the connection string, its password or its host.
e7() {
  local tmp secret host db fail=0 PG=postgres
  tmp="$(mktemp -d)"
  trap 'rm -rf "$tmp"' RETURN
  secret="mat-khau-so-do-$RANDOM$RANDOM"
  host="may-chu-so-do-$RANDOM.invalid"
  db="so_do_e7_$$"
  scan() { # scan <file> — 'lo chuoi noi' when any part of a connection string is in it
    local f="$1" part
    for part in "$secret" "$host" "127.0.0.1" "localhost" "postgres://" "local-only" "$db"; do
      if grep -qF -- "$part" "$f"; then echo "lo chuoi noi: $(basename "$f") chứa ${part:0:4}…"; return 1; fi
    done
  }
  # Red direction of the scanner: a file holding the string is caught.
  echo "$PG://ai:$secret@$host/kho" >"$tmp/do"
  if scan "$tmp/do" >/dev/null; then echo "bo quet khong bat duoc chuoi noi"; return 1; fi

  # 1. Neither DB nor MIGRATE_DATABASE_URL.
  if env -u MIGRATE_DATABASE_URL -u DB make -s so-do >"$tmp/1" 2>&1; then echo "ca 1 thoat 0"; fail=1; fi
  grep -q "cach dung" "$tmp/1" || { echo "ca 1 thieu 'cach dung'"; fail=1; }
  scan "$tmp/1" || fail=1
  # 2. A string to a port with no server, carrying a password and a host name.
  if MIGRATE_DATABASE_URL="$PG://ai:$secret@127.0.0.1:1/kho?host_hint=$host" make -s so-do >"$tmp/2" 2>&1; then
    echo "ca 2 thoat 0"; fail=1
  fi
  grep -q "khong noi duoc" "$tmp/2" || { echo "ca 2 thieu 'khong noi duoc'"; fail=1; }
  scan "$tmp/2" || fail=1
  # 3. The lane's Postgres through a role with a password, reached by a host name: exit 0 and numbers.
  local admin="postgres://postgres:local-only@127.0.0.1:$DB_PORT/postgres"
  node -e '
    const pg = require("pg");
    const [admin, db, secret] = process.argv.slice(1);
    (async () => {
      const c = new pg.Client({ connectionString: admin }); await c.connect();
      await c.query(`drop database if exists ${db}`); await c.query(`create database ${db}`);
      await c.query(`drop role if exists so_do_e7`); await c.query(`create role so_do_e7 login superuser password '\''${secret}'\''`);
      await c.end();
      const d = new pg.Client({ connectionString: admin.replace(/\/postgres$/, "/" + db) }); await d.connect();
      await d.query("create table companies (id uuid primary key default gen_random_uuid(), name text not null)");
      await d.query("create table listings (company_id uuid, standard_status text, removed_at timestamptz, last_confirmed_at timestamptz)");
      await d.query("create table company_members (company_id uuid, user_id uuid, created_at timestamptz default now())");
      await d.query("create table listing_events (company_id uuid, actor_user_id uuid, occurred_at timestamptz)");
      await d.query("create table owner_calls (company_id uuid, caller_user_id uuid, called_at timestamptz)");
      await d.query("insert into companies (name) values ($1)", ["[Sàn E7]"]);
      await d.end();
    })().catch((e) => { console.error("dung csdl e7 hong:", e.code ?? e.message); process.exit(1); });
  ' "$admin" "$db" "$secret"
  if ! MIGRATE_DATABASE_URL="$PG://so_do_e7:$secret@localhost:$DB_PORT/$db" make -s so-do >"$tmp/3" 2>&1; then
    echo "ca 3 thoat khac 0"; cat "$tmp/3"; fail=1
  fi
  grep -q "^\[Sàn E7\] · kỳ " "$tmp/3" || { echo "ca 3 khong in so"; fail=1; }
  grep -q "0 / 0 (—)" "$tmp/3" || { echo "ca 3 khong in so"; fail=1; }
  scan "$tmp/3" || fail=1
  node -e '
    const pg = require("pg");
    const [admin, db] = process.argv.slice(1);
    (async () => {
      const c = new pg.Client({ connectionString: admin }); await c.connect();
      await c.query(`drop database if exists ${db}`); await c.query(`drop role if exists so_do_e7`); await c.end();
    })();
  ' "$admin" "$db"
  for i in 1 2 3; do echo "--- ca $i"; cat "$tmp/$i"; done
  return "$fail"
}

case "${1:-}" in
  --list) printf '%s\n' E1 E2 E3 E4 E5 E6 E7 ;;
  E1) db AC-1 ;;
  E2) db AC-2 ;;
  E3) db AC-3 ;;
  E4) db AC-4 ;;
  E5) unit AC-5 && db AC-5 ;;
  E6) unit AC-6 && db AC-6 ;;
  E7) unit AC-7 && e7 ;;
  *) echo "cách dùng: $0 E1..E7 | --list" >&2; exit 2 ;;
esac
