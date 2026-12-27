#!/usr/bin/env bash
# Measures of the record doi-vai-khong-de-len-nhau (evals.yaml E1 to E7), run from anywhere:
#   bash _acceptance/doi-vai-khong-de-len-nhau/rang/chay.sh <E1|…|E7|dai|anh>
# All but E7 and `dai` need this lane's Postgres (DB_LANE, DB_PORT). `anh` takes the pictures E8 looks at, into evidence/. The
# count of cases is in dem.mjs.
set -euo pipefail
cd "$(dirname "$0")/../../.."
export DATABASE_URL= ANTHROPIC_API_KEY= NO_COLOR=1
unset LANG LC_ALL LC_CTYPE 2>/dev/null || true
exec node _acceptance/doi-vai-khong-de-len-nhau/rang/dem.mjs "${1:-}"
