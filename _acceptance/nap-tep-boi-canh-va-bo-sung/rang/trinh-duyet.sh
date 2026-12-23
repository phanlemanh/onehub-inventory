#!/usr/bin/env bash
# E19 of the record nap-tep-boi-canh-va-bo-sung: every signed-in browser test, at every width, in the eight parts CI runs
# (db/scripts/ci-db.sh, CO_PHIEN_KHO and CO_PHIEN_NUA), each on a Postgres of its own that is made here and removed.
# Usage: bash trinh-duyet.sh [<size> <half> …]   (no part named: all eight). Exit 0 green, 1 a part is red, 2 cannot run.
# TOGETHER parts run at once (default 5), on the ports FIRST_PORT and up (default 5711).
set -uo pipefail
cd "$(dirname "$0")/../../.."
OUT=$PWD/.acceptance-runs/nap-tep-boi-canh-va-bo-sung/trinh-duyet
mkdir -p "$OUT"
export OUT NO_COLOR=1 DATABASE_URL= ANTHROPIC_API_KEY=
[ $# -gt 0 ] || set -- 1440 1 1440 2 1024 1 1024 2 360 1 360 2 414 1 414 2
[ $(($# % 2)) -eq 0 ] || { echo "trinh-duyet: a part is a size and a half" >&2; exit 2; }

part() {
  local size=$1 half=$2 port=$3 name=nap-tep-trinh-duyet-$3 log=$OUT/$1-$2.log rc=0
  docker stop "$name" >/dev/null 2>&1 # left by a run that was cut
  docker run -d --rm --name "$name" -e POSTGRES_PASSWORD=local-only -p "127.0.0.1:$port:5432" postgres:16 >/dev/null || return 2
  CO_PHIEN_KHO=$size CO_PHIEN_NUA=$half/2 CI_DB_CONTAINER=$name CI_DB_OUT=$OUT DB_LANE=td$port DB_PORT=$port \
    bash db/scripts/ci-db.sh chuan-bi co-phien >"$log" 2>&1 || rc=1
  docker stop "$name" >/dev/null 2>&1
  # A part that ran no test passes in silence otherwise.
  if [ "$rc" -eq 0 ] && grep -qE '^ +[1-9][0-9]* passed' "$log"; then
    echo "green $size-$half · $(grep -E '^ +[0-9]+ (passed|flaky|skipped)' "$log" | tr -s ' ' | tr '\n' ';')"
    return 0
  fi
  echo "signed-in part $size-$half is not green"
  grep -E '^ +[0-9]+\) \[|^ci-db:' "$log" | sort -u | head -40
  return 1
}
export -f part

port=${FIRST_PORT:-5711}
parts=()
while [ $# -gt 0 ]; do
  parts+=("$1 $2 $port")
  port=$((port + 1))
  shift 2
done
printf '%s\n' "${parts[@]}" | xargs -P "${TOGETHER:-5}" -L 1 bash -c 'part "$0" "$1" "$2" || exit 1'
rc=$?
[ "$rc" -eq 0 ] || exit 1
echo "every signed-in part is green: ${#parts[@]}"
