#!/usr/bin/env bash
# Commands of the record so-do-bo-nguoi-da-khoa (row 20b), one per eval of evals.yaml, run from the repository root.
# Usage: bash _acceptance/so-do-bo-nguoi-da-khoa/rang/chay.sh <E1..E4>   ·   --list prints the evals.
# The lane's Postgres: DB_LANE/DB_PORT, default v/5593. No .env value is read here.
set -euo pipefail
cd "$(dirname "$0")/../../.."

export DB_LANE="${DB_LANE:-v}" DB_PORT="${DB_PORT:-5593}"
DBT=tests/db/so-do-bo-nguoi-da-khoa.db.test.ts

db() { npx vitest run -c vitest.db.config.ts "$DBT" -t "^$1 " --reporter=verbose; }

# E3: row 20's two test files, untouched since main b2e1da01 (the commit this row started from, row 20 merged in #339),
# run whole. The base is pinned so the comparison does not empty itself after this branch merges.
BASE20=b2e1da01d2df4d6f61ef83b14e79f664df821595
e3() {
  local base="$BASE20" rc=0
  git cat-file -e "$base^{commit}" 2>/dev/null || { echo "thieu goc so sanh $base" >&2; return 2; }
  git diff --quiet "$base" -- tests/db/so-do-dot-bo-sheet.db.test.ts tools/so-do/so-do.test.ts || rc=$?
  if [ "$rc" -gt 1 ]; then echo "git diff loi ($rc)" >&2; return 2; fi
  if [ "$rc" -eq 1 ]; then
    echo "bai hang 20 bi sua"; git diff --stat "$base" -- tests/db/so-do-dot-bo-sheet.db.test.ts tools/so-do/so-do.test.ts
    return 1
  fi
  npx vitest run tools/so-do/so-do.test.ts --coverage.enabled=false --reporter=verbose
  npx vitest run -c vitest.db.config.ts tests/db/so-do-dot-bo-sheet.db.test.ts --reporter=verbose
}

case "${1:-}" in
  --list) printf '%s\n' E1 E2 E3 E4 ;;
  E1) db AC-1 ;;
  E2) db AC-2 ;;
  E3) e3 ;;
  E4) db AC-4 ;;
  *) echo "cách dùng: $0 E1..E4 | --list" >&2; exit 2 ;;
esac
