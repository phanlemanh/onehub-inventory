#!/usr/bin/env bash
# E6: the case that ran the isolation suite three times is three cases, each one run, under the limits it had. Runs the
# measure of the record cach-ly-khong-do-oan as that record calls it; it needs the lane's Postgres (DB_LANE, DB_PORT).
set -uo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/../../.." || exit 2
TEP=tests/db/cach-ly-ban-mau.db.test.ts
hong=0
for han in 'const CASE_TIMEOUT = 480_000;' 'const RUN_DEADLINE = 280_000;'; do
  grep -qxF "$han" "$TEP" || { echo "cach-ly.sh: HONG: a limit changed, wanted: $han"; hong=1; }
done
export NO_COLOR=1
unset FORCE_COLOR
out="$(bash _acceptance/cach-ly-khong-do-oan/bai.sh E6 2>&1)" || { echo "cach-ly.sh: HONG: bai.sh E6 is red"; hong=1; }
printf '%s\n' "$out"
for ca in "the break files as they are leave every role as it was" "the role is named" "red direction: without the second look nothing says so"; do
  printf '%s\n' "$out" | grep -E '^ *✓' | grep -qF "a break file that leaves a role changed > $ca" || { echo "cach-ly.sh: HONG: no passed case «$ca»"; hong=1; }
done
[ "$hong" -eq 0 ] && echo "cach-ly.sh: ok, three cases passed"
exit "$hong"
