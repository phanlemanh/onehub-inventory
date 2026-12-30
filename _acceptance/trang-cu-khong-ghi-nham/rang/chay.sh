#!/usr/bin/env bash
# The grading commands of trang-cu-khong-ghi-nham, by name. Each measure that needs a Postgres starts its own and removes it, unless
# DB_LANE and DB_PORT name one that already runs.
set -euo pipefail
cd "$(dirname "$0")/../../.."
export NO_COLOR=1
# Blank, not unset: a program started in a tree with a .env file would read the address from there.
export DATABASE_URL="" MIGRATE_DATABASE_URL=""
R=_acceptance/trang-cu-khong-ghi-nham/rang

postgres() { # lane, port
  if [ -n "${DB_LANE:-}" ] && [ -n "${DB_PORT:-}" ]; then return 0; fi
  export DB_LANE="$1" DB_PORT="$2"
  trap 'make db-down >/dev/null 2>&1 || true' EXIT
  make db-up
}

case "${1:-}" in
  may-chu) postgres tcu-mc 5772; npx vitest run -c vitest.db.config.ts tests/db/trang-cu-cua-ghi.db.test.ts tests/db/trang-cu-hop-thu.db.test.ts ;;
  canh) npx vitest run --coverage.enabled=false tests/cua-ghi-co-dau.test.ts ;;
  khung) npx vitest run --coverage.enabled=false tests/trang-cu-khung.test.tsx tests/trang-cu-khung-gan-dau.test.ts src/modules/identity/action-door.test.ts ;;
  trinh-duyet) postgres tcu-td 5773; bash tests/e2e-ban-dung/chay.sh ;;
  pha-may-chu) postgres tcu-pm 5774; node "$R/pha.mjs" may-chu ;;
  pha-trinh-duyet) postgres tcu-pt 5775; node "$R/pha.mjs" trinh-duyet ;;
  *) echo "usage: chay.sh may-chu | canh | khung | trinh-duyet | pha-may-chu | pha-trinh-duyet" >&2; exit 2 ;;
esac
