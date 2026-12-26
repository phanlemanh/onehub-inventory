#!/usr/bin/env bash
# Measures of the record nap-tep-giu-kin-chu-nha (evals.yaml E1 to E9), run from anywhere:
#   bash _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh <E1|…|E9>
# E6 and E7 need this lane's Postgres (DB_LANE, DB_PORT). The count of cases is in dem.mjs.
set -euo pipefail
cd "$(dirname "$0")/../../.."
export DATABASE_URL= ANTHROPIC_API_KEY= NO_COLOR=1
unset LANG LC_ALL LC_CTYPE 2>/dev/null || true
exec node _acceptance/nap-tep-giu-kin-chu-nha/rang/dem.mjs "${1:-}"
