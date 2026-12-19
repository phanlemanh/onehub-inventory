#!/usr/bin/env bash
# Commands of the record ghi-cuoc-goi-moi-trang-thai (row DT-2), one group per eval, run from the repository root.
# Usage: bash _acceptance/ghi-cuoc-goi-moi-trang-thai/rang/chay.sh <luat|man|db|e2e-db|bai-cu|hai-chieu>
# db, e2e-db and bai-cu need this record's lane first: make db-up DB_LANE=a DB_PORT=5583. No command calls a real API.
# A group that runs no case exits 3, so a filter or a path that matches nothing never reads as green.
set -euo pipefail
cd "$(dirname "$0")/../../.."
HERE=_acceptance/ghi-cuoc-goi-moi-trang-thai/rang

# Runs a command, prints its output, and asks the output for at least one passed case (`pattern`).
passed() {
  local pattern=$1 out rc=0
  shift
  out="$("$@" 2>&1)" || rc=$?
  printf '%s\n' "$out"
  if [ "$rc" -ne 0 ]; then
    printf '%s\n' "$out" | grep -E 'No test files found|No tests found' >/dev/null && {
      echo "no case ran" >&2
      return 3
    }
    return "$rc"
  fi
  # grep reads all its input: with pipefail, grep -q stopping early would kill sed with SIGPIPE on a long output.
  printf '%s\n' "$out" | sed $'s/\033\\[[0-9;]*m//g' | grep -E "$pattern" >/dev/null || {
    echo "no case ran" >&2
    return 3
  }
}
export DB_LANE="${DB_LANE:-a}" DB_PORT="${DB_PORT:-5583}" DATABASE_URL= ANTHROPIC_API_KEY=
vt() { passed 'Tests +[1-9][0-9]* passed' npx vitest run "$@" --coverage.enabled=false --reporter=verbose; }
vdb() { passed 'Tests +[1-9][0-9]* passed' npx vitest run -c vitest.db.config.ts "$@" --reporter=verbose; }
pwdb() {
  passed '[1-9][0-9]* passed' npx playwright test -c playwright.db.config.ts \
    tests/e2e-db/ghi-cuoc-goi-moi-trang-thai.spec.ts \
    --project=360 --project=414 --project=1024 --project=1440 --reporter=list
}

case "${1:-}" in
  luat) vt tests/ghi-cuoc-goi-moi-trang-thai.test.ts ;;
  man) vt tests/ghi-cuoc-goi-moi-trang-thai.test.tsx ;;
  db) vdb tests/db/ghi-cuoc-goi-moi-trang-thai.db.test.ts ;;
  e2e-db) pwdb ;;
  bai-cu)
    node "$HERE/bai-cu.mjs"
    vt tests/ghi-cuoc-goi-mo-hinh.test.ts tests/ghi-cuoc-goi-man.test.tsx
    vdb tests/db/ghi-cuoc-goi.db.test.ts tests/db/can-cu-tra-gia.db.test.ts
    node tools/typecheck_own.mjs
    ;;
  hai-chieu) node "$HERE/hai-chieu.mjs" ;;
  *)
    echo "unknown group: ${1:-} (luat, man, db, e2e-db, bai-cu, hai-chieu)" >&2
    exit 2
    ;;
esac
