#!/usr/bin/env bash
# Commands of the record can-cu-tra-gia (row 14b), one per group of evals.yaml, run from the repository root.
# Usage: bash _acceptance/can-cu-tra-gia/rang/chay.sh <group>   ·   --list prints the groups.
# The lane's Postgres: DB_LANE/DB_PORT, default b14/5589 (a grading round sets b14n/5590). No .env value is read here.
set -euo pipefail
cd "$(dirname "$0")/../../.."

NHOM="luat man db e2e axe e2e-db ra-ngoai mo-hinh cach-ly pha-thu"

vt() { npx vitest run "$@" --coverage.enabled=false --reporter=verbose; }
lane() { DB_LANE="${DB_LANE:-b14}" DB_PORT="${DB_PORT:-5589}" "$@"; }

case "${1:-}" in
  --list) for g in $NHOM; do echo "$g"; done ;;
  # The stated day follows the Vietnam calendar: the same file passes under a far time zone too.
  luat) vt tests/can-cu-tra-gia-luat.test.ts && TZ=America/Los_Angeles vt tests/can-cu-tra-gia-luat.test.ts ;;
  man) vt tests/can-cu-tra-gia-man.test.tsx ;;
  db) lane npx vitest run -c vitest.db.config.ts tests/db/can-cu-tra-gia.db.test.ts --reporter=verbose ;;
  # The sample-data screens run with no database: a DATABASE_URL from a local env file would ask for a sign-in.
  e2e) DATABASE_URL= npx playwright test tests/e2e/can-cu-tra-gia.spec.ts --grep-invert axe --reporter=list ;;
  axe) DATABASE_URL= npx playwright test tests/e2e/can-cu-tra-gia.spec.ts -g axe --reporter=list ;;
  e2e-db) lane npx playwright test -c playwright.db.config.ts tests/e2e-db/can-cu-tra-gia.spec.ts --reporter=list ;;
  ra-ngoai) vt tests/can-cu-tra-gia-ra-ngoai.test.ts ;;
  mo-hinh) vt tests/can-cu-tra-gia-mo-hinh.test.ts && make ontology ;;
  cach-ly) lane bash db/scripts/cach-ly.sh ;;
  pha-thu) lane node _acceptance/can-cu-tra-gia/rang/pha-thu.mjs ;;
  *)
    echo "nhóm không có: ${1:-}" >&2
    exit 2
    ;;
esac
