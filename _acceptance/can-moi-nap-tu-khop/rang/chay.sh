#!/usr/bin/env bash
# Commands of the record can-moi-nap-tu-khop, one per eval, run from the repository root.
# Usage: bash _acceptance/can-moi-nap-tu-khop/rang/chay.sh <E1..E8> [words of a case]
#   With words, for hai-chieu.mjs only: runs the cases whose name has them; that is a part, so never exit 0.
# Exit codes: 1 a measure is red, 2 unknown eval, 3 a pinned case did not run, 4 the test file is missing.
# Every eval needs the lane first: make db-up DB_LANE=ntg DB_PORT=5640. No command calls the real API.
set -euo pipefail
cd "$(dirname "$0")/../../.."

SLUG=can-moi-nap-tu-khop
DBT=tests/db/can-moi-nap-tu-khop.db.test.ts
# Blank on purpose: a developer's own environment never reaches a measure.
export DATABASE_URL= ANTHROPIC_API_KEY= NO_COLOR=1 DB_LANE="${DB_LANE:-ntg}" DB_PORT="${DB_PORT:-5640}"
[ -f "$DBT" ] || { echo "missing test file: $DBT" >&2; exit 4; }

# One eval at a time on the lane: two runs of one file drop each other's scratch databases.
mkdir -p ".acceptance-runs/$SLUG"
exec 9>".acceptance-runs/$SLUG/csdl.lock"
python3 -c 'import fcntl; fcntl.flock(9, fcntl.LOCK_EX)'

# cases <eval> <how many must pass>: a name that matches nothing, or fewer cases than pinned, is never a pass.
cases() {
  local eval=$1 want=$2 out rc=0 ran
  out=$(npx vitest run -c vitest.db.config.ts "$DBT" -t "$eval ·${ONLY:+.*$ONLY}" --reporter=verbose 2>&1) || rc=$?
  printf '%s\n' "$out"
  [ "$rc" -eq 0 ] || exit 1
  [ -z "$ONLY" ] || { echo "a part of $eval passed: no verdict" >&2; exit 3; }
  ran=$(printf '%s\n' "$out" | grep -cE "✓.*$eval ·") || true
  [ "$ran" -eq "$want" ] || { echo "$ran cases of $eval passed, $want pinned" >&2; exit 3; }
}

ONLY=${2:-}
case "${1:-}" in
  E1) cases E1 2 ;;
  E2) cases E2 1 ;;
  E3) cases E3 65 ;;
  E4) cases E4 8 ;;
  E5) cases E5 3 ;;
  E6) node "_acceptance/$SLUG/rang/dem-cau.mjs" ;;
  E7) cases E7 1 ;;
  E8) cases E8 2 ;;
  *) echo "unknown eval: ${1:-}" >&2; exit 2 ;;
esac
