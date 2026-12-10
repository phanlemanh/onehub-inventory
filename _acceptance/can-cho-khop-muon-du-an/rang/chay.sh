#!/usr/bin/env bash
# Commands of the record can-cho-khop-muon-du-an, one per eval, run from the repository root.
# Usage: bash _acceptance/can-cho-khop-muon-du-an/rang/chay.sh <E-id>
# Every command names the case it runs and fails when it did not pass: a filter that matches nothing exits 0 in vitest.
set -euo pipefail
cd "$(dirname "$0")/../../.."

export DB_LANE="${DB_LANE:-c}" DB_PORT="${DB_PORT:-5571}"
DB_TEST=tests/db/can-cho-khop-muon-du-an.db.test.ts

# vt <pattern> <at least>: database cases by name; fails unless at least that many passed.
vt() {
  local pattern="$1" least="$2" out n
  out="$(npx vitest run -c vitest.db.config.ts "$DB_TEST" --reporter=verbose -t "$pattern" 2>&1)" || { printf '%s\n' "$out"; exit 1; }
  printf '%s\n' "$out"
  n="$(printf '%s\n' "$out" | grep -E "✓" | grep -cE -- "$pattern" || true)"
  if [ "$n" -lt "$least" ]; then echo "chay.sh: ${n} passed case(s) named «$pattern», want at least $least" >&2; exit 1; fi
  echo "chay.sh: ${n} passed case(s) named «$pattern»"
}

case "${1:-}" in
  E1) vt "muon-du-an:" 1 ;;
  E2) vt "chua-khop-de-trong" 1 ;;
  E3) vt "giu-ma-va-toa|toa-trong-lay-danh-muc" 2 ;;
  *) echo "chay.sh: unknown eval '${1:-}'" >&2; exit 2 ;;
esac
