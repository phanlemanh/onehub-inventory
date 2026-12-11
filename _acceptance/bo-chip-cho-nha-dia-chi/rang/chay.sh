#!/usr/bin/env bash
# Commands of the record bo-chip-cho-nha-dia-chi, one per eval, run from the repository root.
# Usage: bash _acceptance/bo-chip-cho-nha-dia-chi/rang/chay.sh <E1|E2|E3|E6|E4>
set -euo pipefail
cd "$(dirname "$0")/../../.."

vt() { npx vitest run "$@" --coverage.enabled=false --reporter=verbose; }
pwdb() {
  DB_LANE="${DB_LANE:-b}" DB_PORT="${DB_PORT:-5584}" \
    npx playwright test -c playwright.db.config.ts "$@" --reporter=list
}

case "${1:-}" in
  E1) vt tests/dang-nhap-giu-du-bo-loc.test.ts ;;
  # The person's path, at 1440, five times over: the bug answered by when the click fell, so one green run proves little.
  E2) pwdb tests/e2e-db/bo-chip-cho-nha-dia-chi.spec.ts -g 'AC-1' --project=1440 --repeat-each=5 ;;
  # The keep rule while only the price changes: an address with two buildings (AC-2), with a place the tree does not
  # hold (AC-3).
  E3) pwdb tests/e2e-db/bo-chip-cho-nha-dia-chi.spec.ts -g 'AC-2' --project=1440 --repeat-each=3 ;;
  E6) pwdb tests/e2e-db/bo-chip-cho-nha-dia-chi.spec.ts -g 'AC-3' --project=1440 --repeat-each=3 ;;
  # The AC-10 case of the filter strip that flickered on this bug, ten times over at the size it measures.
  E4) pwdb tests/e2e-db/loc-loi-thuong.spec.ts -g 'AC-10' --project=1440 --repeat-each=10 ;;
  *) echo "unknown eval: ${1:-}" >&2; exit 2 ;;
esac
