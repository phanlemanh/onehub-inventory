#!/usr/bin/env bash
# Task 3 of the plan doc-moc-nhac-nhanh-e10-cua on the helper machine: E10 ten times (the index flipped once in three
# runs before the LATERAL read), the status-read comparison, the rule test, isolation suite, permission table, make check.
# Each step logs its exit code; the script fails at the end if any step failed.
set -uo pipefail
cd "$(dirname "$0")/../../.."
export NO_COLOR=1 DATABASE_URL= DB_LANE=c DB_PORT=5581 CI_DB_CONTAINER=onehub-inventory-db-c
fail=0
step() { echo "=== $1"; shift; "$@"; local c=$?; echo "=== exit $c"; [ "$c" = 0 ] || fail=1; }
for i in 1 2 3 4 5 6 7 8 9 10; do
  step "e10-$i" npx vitest run -c vitest.db.config.ts tests/db/nhac-coc-tam-ngung-gia.db.test.ts --silent=false
done
step doc-trang-thai bash _acceptance/doc-moc-nhac-nhanh-e10-cua/rang/chay.sh doc-trang-thai
step moi-luat bash _acceptance/doc-moc-nhac-nhanh-e10-cua/rang/chay.sh moi-luat
step cach-ly bash _acceptance/doc-moc-nhac-nhanh-e10-cua/rang/chay.sh cach-ly
step bang-quyen bash _acceptance/doc-moc-nhac-nhanh-e10-cua/rang/chay.sh bang-quyen
step make-check make check
exit $fail
