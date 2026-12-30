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

case "${1:-}" in E[1-3]) pha vua || exit 1; make db-up >/dev/null || { echo "no Postgres $DB_LANE" >&2; exit 1; } ;; esac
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
