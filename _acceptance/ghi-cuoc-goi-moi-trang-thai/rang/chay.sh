#!/usr/bin/env bash
# Commands of the record ghi-cuoc-goi-moi-trang-thai (row DT-2), one group per eval, run from the repository root.
# Usage: bash _acceptance/ghi-cuoc-goi-moi-trang-thai/rang/chay.sh <luat|man|db|e2e-db|bai-cu|hai-chieu|cach-ly>
# db, e2e-db, bai-cu, hai-chieu and cach-ly need the lane's Postgres up first (make db-up DB_LANE=<lane>). No command calls a real API.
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
export DATABASE_URL= ANTHROPIC_API_KEY=

# The lane's Postgres for the groups that need one (G, 20/12, after round 1 ran E10 with no DB_LANE): DB_LANE as given,
# else this worktree's lane in the running batch (`tho --json` of its core, as the kit's trong-dot.mjs finds it), and
# DB_PORT from that lane's running container. Nothing inferred means exit 2 with the reason, never another lane's Postgres.
need_db() {
  if [ -z "${DB_LANE:-}" ]; then
    local common cli day=""
    common="$(git rev-parse --path-format=absolute --git-common-dir)"
    cli="$(dirname "$common")/.acceptance-runs/dieu-phoi-hien-tai/loi/dieu-phoi.mjs"
    if [ -f "$cli" ]; then
      day="$(node "$cli" tho --json 2>/dev/null | node -e 'let s="";process.stdin.on("data",(d)=>(s+=d)).on("end",()=>{try{const j=JSON.parse(s);if(j.trong_dot&&j.day)process.stdout.write(String(j.day).toLowerCase())}catch{}})')"
    fi
    [ -n "$day" ] || {
      echo "chay.sh: DB_LANE trống và không suy được dãy của worktree này từ đợt đang chạy; đặt DB_LANE=<dãy>" >&2
      exit 2
    }
    DB_LANE="$day"
  fi
  if [ -z "${DB_PORT:-}" ]; then
    DB_PORT="$(docker port "onehub-inventory-db-$DB_LANE" 5432 2>/dev/null | head -1 | sed 's/.*://')"
    [ -n "$DB_PORT" ] || {
      echo "chay.sh: container onehub-inventory-db-$DB_LANE không chạy; make db-up DB_LANE=$DB_LANE" >&2
      exit 2
    }
  fi
  export DB_LANE DB_PORT
}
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
  db) need_db; vdb tests/db/ghi-cuoc-goi-moi-trang-thai.db.test.ts ;;
  e2e-db) need_db; pwdb ;;
  bai-cu)
    need_db
    node "$HERE/bai-cu.mjs"
    vt tests/ghi-cuoc-goi-mo-hinh.test.ts tests/ghi-cuoc-goi-man.test.tsx
    vdb tests/db/ghi-cuoc-goi.db.test.ts tests/db/can-cu-tra-gia.db.test.ts
    node tools/typecheck_own.mjs
    ;;
  hai-chieu) need_db; node "$HERE/hai-chieu.mjs" ;;
  cach-ly) need_db; bash db/scripts/cach-ly.sh ;;
  *)
    echo "unknown group: ${1:-} (luat, man, db, e2e-db, bai-cu, hai-chieu, cach-ly)" >&2
    exit 2
    ;;
esac
