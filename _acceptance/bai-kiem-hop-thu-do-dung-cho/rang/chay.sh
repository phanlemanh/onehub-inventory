#!/usr/bin/env bash
# The grading commands of bai-kiem-hop-thu-do-dung-cho, one branch for each eval: the browser tests as they are now have to be green,
# and then pha.mjs has to see its cases go as they must. From any folder: bash …/rang/chay.sh E1..E4
# On the lane of Postgres dohien, port 5703; DB_LANE and DB_PORT name another. No command reaches the real Claude API.
# Exit: 0 when the branch gave what its eval expects, 1 otherwise, 2 for a call that measures nothing.
#
# `set -e` is off on purpose: bash also turns it off inside a function left of && or ||. Every command goes through `xanh` or `do_`.
set -uo pipefail
cd "$(dirname "$0")/../../.." || exit 2
export ANTHROPIC_API_KEY= NO_COLOR=1 DB_LANE="${DB_LANE:-dohien}" DB_PORT="${DB_PORT:-5703}"
RANG=_acceptance/bai-kiem-hop-thu-do-dung-cho/rang
fail=0
xanh() { "$@" || { echo "RED: $*" >&2; fail=1; }; }
# With a red test above it the red side would prove nothing.
do_() { if [ "$fail" -ne 0 ]; then echo "not run, a test above is red: $*" >&2; else xanh "$@"; fi; }
man() { npx playwright test -c playwright.db.config.ts --project=1440 --retries=0 "$@"; }
pha() { node "$RANG/pha.mjs" "$@"; }

# One run, one Postgres: this run starts it and takes it away by the id Docker gave, also when it is cut short. One of the same name
# is another run's: it stays, and nothing is measured.
UP=""
away() {
  local id; id=$(grep -oE '^[0-9a-f]{64}$' "$UP" 2>/dev/null | head -1)
  if [ -n "$id" ]; then docker rm -f -v "$id" >/dev/null 2>&1; fi
  rm -f "$UP"
}
postgres() {
  local name="onehub-inventory-db-$DB_LANE" other
  other=$(docker ps -aq --filter "name=^/$name\$") || { echo "Docker does not answer" >&2; return 2; }
  if [ -n "$other" ]; then echo "$name is there already ($other): another run has it, nothing measured" >&2; return 2; fi
  UP=$(mktemp) || return 2
  trap away EXIT
  make db-up >"$UP" || { echo "no Postgres $DB_LANE" >&2; return 1; }
}

case "${1:-}" in E[1-3]) pha vua || exit 1; postgres || exit $? ;; esac
case "${1:-}" in
  E1)
    xanh man tests/e2e-db/goi-y-tra-loi-may.spec.ts
    do_ pha E1
    ;;
  E2)
    xanh man tests/e2e-db/hom-nay-quyen.spec.ts
    do_ pha E2
    ;;
  E3)
    xanh man tests/e2e-db/goi-y-tra-loi-dut.spec.ts tests/e2e-db/goi-y-tra-loi-hom-nay.spec.ts
    do_ pha E3
    ;;
  E4)
    xanh node "$RANG/vung.mjs"
    xanh node "$RANG/vung.mjs" --thu
    ;;
  *) echo "usage: chay.sh E1..E4" >&2; exit 2 ;;
esac
exit "$fail"
