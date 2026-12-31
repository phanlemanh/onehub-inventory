#!/usr/bin/env bash
# Commands of the record khoi-an-giu-toi-het-ca, one per eval, run from anywhere.
# Usage: bash _acceptance/khoi-an-giu-toi-het-ca/rang/chay.sh <E1|E2|E3|E4>
set -euo pipefail
cd "$(dirname "$0")/../../.."
export NO_COLOR=1
unset FORCE_COLOR
HERE=_acceptance/khoi-an-giu-toi-het-ca/rang
case "${1:-}" in
  E1 | E2) exec node "$HERE/pha.mjs" "$1" ;;
  E3)
    # One case lists the tests with a database, and that list reads this file, which git does not keep.
    make --no-print-directory design-role-table >/dev/null
    # The whole output is read before it is searched: a search that stops early would cut the run off.
    said=$(npx vitest run tools/e2e_templates/e2e-templates.test.ts --coverage.enabled=false --reporter=verbose 2>&1) || { echo "$said"; exit 1; }
    echo "$said" | tail -8
    grep -q "✓.*the check waits 5 seconds for a hidden block and no longer" <<<"$said" || { echo "E3: the pin did not run"; exit 1; }
    exec node "$HERE/pha.mjs" E3
    ;;
  E4) exec node "$HERE/doi.mjs" ;;
  *) echo "chay.sh: E1, E2, E3 or E4" >&2; exit 2 ;;
esac
