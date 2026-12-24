#!/usr/bin/env bash
# Every file of tests/db once and db/scripts/cach-ly.sh, on several Postgres containers at the same time. A worker per
# container takes the next file until none is left. Roles belong to the whole cluster, so no two workers share one.
# A file that is red is run once more, alone, when the others are done; both runs are printed (batch rule 48).
# Usage: bash _acceptance/danh-muc-du-an-vnre/rang/db-chia.sh <new folder for the logs> [<file>...]
#   LANES   lane:port of each worker (default: DB_LANE:DB_PORT and two containers this command starts and removes)
set -uo pipefail
cd "$(dirname "$0")/../../.."
OUT=${1:?a folder for the logs}
shift
read -r -a lanes <<<"${LANES:-${DB_LANE:-l}:${DB_PORT:-5585} l12:5596 l13:5597}"
export DATABASE_URL= VNRE_API_KEY= NO_COLOR=1
[ ! -e "$OUT/xong.tsv" ] || { echo "$OUT holds an earlier run" >&2; exit 2; }
mkdir -p "$OUT/viec" || exit 2

started=()
stop() { for l in ${started[@]+"${started[@]}"}; do docker rm -f "onehub-inventory-db-$l" >/dev/null 2>&1; done; }
trap stop EXIT
for x in "${lanes[@]}"; do
  lane=${x%%:*} port=${x##*:}
  if ! docker inspect "onehub-inventory-db-$lane" >/dev/null 2>&1; then
    make -s db-up DB_LANE="$lane" DB_PORT="$port" >/dev/null || exit 2
    started+=("$lane")
  fi
  CI_DB_CONTAINER=onehub-inventory-db-$lane DB_LANE=$lane DB_PORT=$port bash db/scripts/ci-db.sh chuan-bi \
    >"$OUT/chuan-bi-$lane.txt" 2>&1 || { echo "Postgres $lane is not ready" >&2; exit 2; }
done

# The two long files and the isolation suite first, then by size: a long file taken last leaves the others idle.
if [ $# -gt 0 ]; then printf '%s\n' "$@"; else
  printf '%s\n' tests/db/cach-ly.db.test.ts tests/db/cach-ly-hai-luot.db.test.ts cach-ly.sh
  find tests/db -name '*.db.test.ts' ! -name 'cach-ly.db.test.ts' ! -name 'cach-ly-hai-luot.db.test.ts' \
    -exec wc -c {} + | grep -v ' total$' | sort -rn | awk '{print $2}'
fi >"$OUT/ds.txt"

# one <lane> <port> <file> <log>
one() {
  if [ "$3" = cach-ly.sh ]; then
    DB_LANE=$1 DB_PORT=$2 bash db/scripts/cach-ly.sh >"$4" 2>&1
  else
    DB_LANE=$1 DB_PORT=$2 npx vitest run --config vitest.db.config.ts --coverage.enabled=false "$3" >"$4" 2>&1
  fi
}
worker() {
  local file name start code
  while IFS= read -r file; do
    name=$(basename "$file" .db.test.ts)
    mkdir "$OUT/viec/$name" 2>/dev/null || continue
    start=$(date +%s)
    # Nothing a test starts may read the list of files from this loop's stdin.
    one "$1" "$2" "$file" "$OUT/$name.log" </dev/null
    code=$?
    printf '%s\t%ss\t%s\n' "$code" "$(($(date +%s) - start))" "$file" >>"$OUT/xong.tsv"
  done <"$OUT/ds.txt"
}
pids=()
for x in "${lanes[@]}"; do
  worker "${x%%:*}" "${x##*:}" &
  pids+=($!)
done
wait "${pids[@]}"

asked=$(grep -c . "$OUT/ds.txt")
ran=$(grep -c . "$OUT/xong.tsv")
passed=$(cat "$OUT"/*.log | sed -nE 's/^ +Tests .*[^0-9]([0-9]+) passed.*/\1/p' | awk '{s += $1} END {print s + 0}')
echo "db-chia: $ran of $asked files ran on ${#lanes[@]} Postgres, $passed tests passed"
again=0
still=0
while IFS=$'\t' read -r code _ file; do
  [ "$code" = 0 ] && continue
  name=$(basename "$file" .db.test.ts)
  echo "red beside the others: $file"
  grep -E "^ FAIL|^Error:|^AssertionError|HỎNG" "$OUT/$name.log" | sort -u | head -12
  again=$((again + 1))
  if one "${lanes[0]%%:*}" "${lanes[0]##*:}" "$file" "$OUT/$name.lai.txt" </dev/null; then
    echo "  green alone"
  else
    echo "  red alone"
    still=$((still + 1))
  fi
done <"$OUT/xong.tsv"
echo "db-chia: $again red beside the others, $still of them red alone as well"
[ "$ran" = "$asked" ] && [ "$ran" -gt 0 ] && [ "$still" = 0 ]
