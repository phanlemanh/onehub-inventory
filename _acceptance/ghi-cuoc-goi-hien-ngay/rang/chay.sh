#!/usr/bin/env bash
# Commands of the record ghi-cuoc-goi-hien-ngay (row DT-1), one per group of evals.yaml, run from the repository root.
# Usage: bash _acceptance/ghi-cuoc-goi-hien-ngay/rang/chay.sh <group>   ·   --list prints the groups.
# The lane's Postgres: DB_LANE/DB_PORT, default c/5581 (a grading round sets cn/5582). No .env value is read here.
set -euo pipefail
cd "$(dirname "$0")/../../.."

NHOM="man e2e-db hai-chieu"

lane() { DB_LANE="${DB_LANE:-c}" DB_PORT="${DB_PORT:-5581}" "$@"; }

case "${1:-}" in
  --list) for g in $NHOM; do echo "$g"; done ;;
  man) npx vitest run tests/ghi-cuoc-goi-hien-ngay.test.tsx --coverage.enabled=false --reporter=verbose ;;
  e2e-db) lane npx playwright test -c playwright.db.config.ts tests/e2e-db/ghi-cuoc-goi-hien-ngay.spec.ts --reporter=list ;;
  # Builds a throwaway worktree from HEAD; in it, breaks the record foot (pair 1: no useAsLastSaved) and, when the row changed code, puts the branch base back (pair 2): the tests must turn red.
  hai-chieu) lane node _acceptance/ghi-cuoc-goi-hien-ngay/rang/hai-chieu.mjs ;;
  *)
    echo "nhóm không có: ${1:-}" >&2
    exit 2
    ;;
esac
