#!/usr/bin/env bash
# Measures of the record nap-tep-ten-cot-kieu-la (evals.yaml E1 to E5), run from anywhere:
#   bash _acceptance/nap-tep-ten-cot-kieu-la/rang/chay.sh <E1|…|E5>
# Each runs its cases, then each of its breaks, which must turn red for the reason written. No database, no browser.
set -euo pipefail
cd "$(dirname "$0")/../../.."
export DATABASE_URL= ANTHROPIC_API_KEY= NO_COLOR=1
unset LANG LC_ALL LC_CTYPE 2>/dev/null || true
exec node _acceptance/nap-tep-ten-cot-kieu-la/rang/dem.mjs "${1:-}"
