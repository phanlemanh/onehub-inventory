#!/usr/bin/env bash
# Commands of the record thuc-don-cot-dong-han, one per eval, run from any folder.
# Usage: bash _acceptance/thuc-don-cot-dong-han/rang/chay.sh <E1|E2|E3|E4>
# E1, E2 and E4 use the lane's Postgres: DB_LANE and DB_PORT, v and 5593 when unset.
set -uo pipefail
cd "$(dirname "$0")/../../.."
R=_acceptance/thuc-don-cot-dong-han/rang
export DB_LANE="${DB_LANE:-v}" DB_PORT="${DB_PORT:-5593}" DATABASE_URL= NO_COLOR=1
unset FORCE_COLOR # vitest colours its counts whenever this is set, 0 included
SPEC=tests/e2e-db/ma-can-khong-co-day.spec.ts

# Runs a command and wants its count: $1 the line of the output that must be there, $2 the name, the rest the command.
counted() {
  local want="$1" name="$2" out code
  shift 2
  out=$("$@" 2>&1)
  code=$?
  printf '%s\n' "$out" | grep -vE '^\[WebServer\]' | tail -25
  if [ $code -ne 0 ] || ! grep -qE "$want" <<<"$out" || grep -qE '[0-9]+ (failed|flaky)' <<<"$out"; then
    echo "$name: exit $code, expected a line «$want» and no failed or flaky run" >&2
    exit 1
  fi
}

# Runs functions side by side, prints their output in order, and fails when one fails (the first code that is not 0).
# Each browser run has its own port, database and build folder (playwright.db.config.ts).
together() {
  local dir code=0 c i=0 f
  local -a pids=()
  dir=$(mktemp -d "${TMPDIR:-/tmp}/thuc-don-cot.XXXXXX") || exit 2
  for f in "$@"; do
    ("$f") >"$dir/$i" 2>&1 &
    pids+=($!)
    i=$((i + 1))
  done
  for i in "${!pids[@]}"; do
    wait "${pids[$i]}"
    c=$?
    cat "$dir/$i"
    [ "$code" -ne 0 ] || code=$c
  done
  rm -r "$dir"
  return "$code"
}
cu() { node $R/hai-chieu.mjs cu; }
moi() { node $R/hai-chieu.mjs moi; }
widths() {
  counted '^ *8 passed' "E2 four widths" npx playwright test -c playwright.db.config.ts "$SPEC" --retries=0 \
    --project=360 --project=414 --project=1024 --project=1440
}
five() {
  counted '^ *5 passed' "E2 five times" npx playwright test -c playwright.db.config.ts "$SPEC" --retries=0 \
    --project=1440 --repeat-each=5 -g "places and groups"
}

case "${1:-}" in
  E1) together cu moi ;;
  E2) together widths five && echo "E2: bài xanh ở bốn khổ và năm lượt liền ở 1440" ;;
  E3) node $R/vung.mjs --thu && node $R/vung.mjs ;;
  E4)
    counted 'Tests +2 passed' "E4 step list" npx vitest run tests/du-lieu-thu.test.ts -t "guide's writing steps" \
      --coverage.enabled=false --reporter=verbose
    counted 'Tests +24 passed' "E4 after each step" npx vitest run -c vitest.db.config.ts \
      tests/db/du-lieu-thu-buoc.db.test.ts --reporter=verbose
    echo "E4: danh sách bước khớp trang hướng dẫn, nạp lại sau từng bước như đã hứa"
    ;;
  *) echo "usage: chay.sh E1|E2|E3|E4" >&2; exit 2 ;;
esac
