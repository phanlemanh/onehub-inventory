#!/usr/bin/env bash
# Commands of the record ghi-cuoc-goi (row 14a), one per group of evals.yaml, run from the repository root.
# Usage: bash _acceptance/ghi-cuoc-goi/rang/chay.sh <group>   ·   --list prints the groups.
# The lane's Postgres: DB_LANE/DB_PORT, default l/5585 (a grading round sets ln/5586). No .env value is read here.
set -euo pipefail
cd "$(dirname "$0")/../../.."

NHOM="luat tinh-gia man db e2e axe e2e-db ra-ngoai mo-hinh cach-ly pha-thu"

vt() { npx vitest run "$@" --coverage.enabled=false --reporter=verbose; }
lane() { DB_LANE="${DB_LANE:-l}" DB_PORT="${DB_PORT:-5585}" "$@"; }

case "${1:-}" in
  --list) for g in $NHOM; do echo "$g"; done ;;
  # The day counts follow the Vietnam calendar: the same file passes under a far time zone too.
  luat) vt tests/ghi-cuoc-goi-luat.test.ts && TZ=America/Los_Angeles vt tests/ghi-cuoc-goi-luat.test.ts ;;
  tinh-gia) vt tests/ghi-cuoc-goi-tinh-gia.test.ts ;;
  man) vt tests/ghi-cuoc-goi-man.test.tsx ;;
  db) lane npx vitest run -c vitest.db.config.ts tests/db/ghi-cuoc-goi.db.test.ts --reporter=verbose ;;
  # The sample company runs without a database, as the suite's «DATABASE_URL= make e2e» does: with the repository's own
  # database URL the app asks to sign in and the record never opens (round 1 of S4).
  e2e) DATABASE_URL= npx playwright test tests/e2e/ghi-cuoc-goi.spec.ts --grep-invert axe --reporter=list ;;
  axe) DATABASE_URL= npx playwright test tests/e2e/ghi-cuoc-goi.spec.ts -g axe --reporter=list ;;
  e2e-db) lane npx playwright test -c playwright.db.config.ts tests/e2e-db/ghi-cuoc-goi.spec.ts --reporter=list ;;
  ra-ngoai) vt tests/ghi-cuoc-goi-ra-ngoai.test.ts ;;
  mo-hinh) vt tests/ghi-cuoc-goi-mo-hinh.test.ts && make ontology ;;
  cach-ly) lane bash db/scripts/cach-ly.sh ;;
  pha-thu) lane node _acceptance/ghi-cuoc-goi/rang/pha-thu.mjs ;;
  *)
    echo "nhóm không có: ${1:-}" >&2
    exit 2
    ;;
esac
