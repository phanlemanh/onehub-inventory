#!/usr/bin/env bash
# Commands of the record cach-ly-chia-ba, one per eval, run from anywhere: bash _acceptance/cach-ly-chia-ba/rang/chay.sh <E1|E2|E3|E4|E5>
#   E1 what the split changed, read from git: every expect of the old case is in the three new ones, no limit raised; no Postgres
#   E2 the whole test file on the lane's Postgres (DB_LANE, DB_PORT): every case by name, and how long each took
#   E3 the three cases on broken copies: each red with its pinned words; the same Postgres
#   E4 the measure E6 of the signed record cach-ly-khong-do-oan, unchanged: it still reaches all three
#   E5 the buyer states on both sides of New Year, in a browser, then three faults on a copy; no Postgres
set -euo pipefail
cd "$(dirname "$0")/../../.."
export NO_COLOR=1
unset FORCE_COLOR DATABASE_URL MIGRATE_DATABASE_URL
mkdir -p .acceptance-runs
# E1, E3 and E5 read HEAD, E2 and E4 run the files on disk: they have to be the same.
[ -z "$(git status --porcelain -- tests db src)" ] || { echo "HONG: tests/, db/ or src/ has changes that are not committed" >&2; exit 1; }
name="${1:-}"
case "$name" in
  E1) exec node _acceptance/cach-ly-chia-ba/rang/khong-bot.mjs ;;
  E5) exec node _acceptance/cach-ly-chia-ba/rang/nam-moi.mjs ;;
  E2 | E3 | E4) ;;
  *)
    echo "unknown command: $name" >&2
    exit 2
    ;;
esac
export DB_LANE="${DB_LANE:-chiaba}" DB_PORT="${DB_PORT:-5705}"
# A Postgres that already answers is the caller's and stays; one started here goes when the run ends.
if ! nc -z 127.0.0.1 "$DB_PORT" 2>/dev/null; then
  make db-up
  trap 'make db-down' EXIT
elif ! docker port "onehub-inventory-db-$DB_LANE" 5432/tcp 2>/dev/null | grep -q ":$DB_PORT\$"; then
  echo "HONG: port $DB_PORT answers, and it is not the Postgres of lane $DB_LANE" >&2
  exit 2
fi
if [ "$name" = E4 ]; then
  bash _acceptance/cach-ly-khong-do-oan/bai.sh E6 2>&1 | tee .acceptance-runs/cach-ly-chia-ba-e4.log
  for ca in "the break files as they are leave every role as it was" "the role is named" "red direction: without the second look nothing says so"; do
    grep -E '^ *✓' .acceptance-runs/cach-ly-chia-ba-e4.log | grep -qF "a break file that leaves a role changed > $ca" ||
      { echo "E4 HONG: no passed case «$ca»"; exit 1; }
  done
  echo "E4: bai.sh E6 green, the three cases among its cases"
else
  node _acceptance/cach-ly-chia-ba/rang/ca.mjs "$name"
fi
