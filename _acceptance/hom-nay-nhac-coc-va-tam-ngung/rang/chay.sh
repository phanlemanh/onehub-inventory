#!/usr/bin/env bash
# Commands of the record hom-nay-nhac-coc-va-tam-ngung (row DT-3), one per group of evals.yaml, run from the repository root.
# Usage: bash _acceptance/hom-nay-nhac-coc-va-tam-ngung/rang/chay.sh <group>   ·   --list prints the groups.
# The lane's Postgres: DB_LANE/DB_PORT as given, else the lane of this worktree in the running batch (see lane()).
# No .env value is read here.
set -euo pipefail
cd "$(dirname "$0")/../../.."

NHOM="luat man db gia e2e-db anh hang-14"

# Row 14's tests, run as they are (AC-6): the list is the contract's, never edited.
HANG_14_UNIT="tests/hom-nay-luat.test.ts tests/hom-nay-man.test.tsx tests/hom-nay-goi.test.tsx tests/hom-nay-ngan.test.tsx tests/hom-nay-dong-ket-qua.test.tsx tests/hom-nay-khe-day.test.tsx tests/hom-nay-ho-trang.test.ts"
HANG_14_DB="tests/db/hom-nay.db.test.ts tests/db/sua-go-xoa-du-lieu.db.test.ts"
HANG_14_E2E="tests/e2e-db/hom-nay.spec.ts"
# DT-2's head merged into this branch (G, 20/12; decisions.jsonl): the base of the ten files until DT-2 is in main.
DT2_HEAD=70474728152df7c56b1e4ac17ffa60a26478ebd5

# The lane's Postgres (G, 20/12, after DT-2's round 1 ran its isolation eval with no DB_LANE): DB_LANE as given, else
# this worktree's lane in the running batch (`tho --json` of its core, as the kit's trong-dot.mjs finds it), and DB_PORT
# from that lane's running container. Nothing inferred means exit 2 with the reason, never a lane written in here.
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
lane() {
  need_db
  "$@"
}
unit() { npx vitest run "$@" --coverage.enabled=false --reporter=verbose; }
db() { lane npx vitest run -c vitest.db.config.ts "$@" --reporter=verbose; }
e2e() { lane npx playwright test -c playwright.db.config.ts "$@" --reporter=list; }

hang_14() {
  # The ten files must be the main branch's, byte for byte. DT-3 is built on DT-2 (ghi-cuoc-goi-moi-trang-thai), which
  # changes one of them: while DT-2 is not in main the base is DT-2's head that DT-3 merged, so DT-3 still edits none.
  local base
  if git merge-base --is-ancestor "$DT2_HEAD" HEAD 2>/dev/null; then
    base="$DT2_HEAD"
  else
    base="$(git merge-base HEAD origin/main)"
  fi
  # shellcheck disable=SC2086
  if ! git diff --quiet "$base" -- $HANG_14_UNIT $HANG_14_DB $HANG_14_E2E; then
    echo "hang-14: row 14's tests were edited on this branch" >&2
    exit 1
  fi
  # shellcheck disable=SC2086
  unit $HANG_14_UNIT
  # shellcheck disable=SC2086
  db $HANG_14_DB
  e2e "$HANG_14_E2E"
  node tools/typecheck_own.mjs
  grep -q 'export const PRICE_HELD_DAYS = 10;' src/modules/listings/today-queue.ts
}

case "${1:-}" in
  --list) for g in $NHOM; do echo "$g"; done ;;
  luat) unit tests/nhac-coc-tam-ngung-luat.test.ts ;;
  man) unit tests/nhac-coc-tam-ngung-man.test.tsx ;;
  db) db tests/db/nhac-coc-tam-ngung.db.test.ts ;;
  gia) db tests/db/nhac-coc-tam-ngung-gia.db.test.ts ;;
  e2e-db) e2e tests/e2e-db/nhac-coc-tam-ngung.spec.ts --grep-invert @anh ;;
  anh) e2e tests/e2e-db/nhac-coc-tam-ngung.spec.ts --grep @anh ;;
  hang-14) hang_14 ;;
  *)
    echo "nhóm không có: ${1:-}" >&2
    exit 2
    ;;
esac
