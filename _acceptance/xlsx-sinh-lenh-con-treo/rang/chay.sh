#!/usr/bin/env bash
# Evals of xlsx-sinh-lenh-con-treo. Run from the repo root: bash _acceptance/xlsx-sinh-lenh-con-treo/rang/chay.sh <E1..E5>
set -euo pipefail
here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
root="$(cd "$here/../../.." && pwd)"
cd "$root"
case "${1:-}" in
  E1) exec node "$here/chieu-do.mjs" E1 ;;
  E2) exec node "$here/chieu-do.mjs" E2 ;;
  E3) exec node "$here/chieu-do.mjs" E3 ;;
  E4)
    node "$here/chieu-do.mjs" E4
    exec npx tsx "$here/bam.mts" 1600000 a8baee62ba46c976c4f5c86531a843aa8a424a24d6afa871f871c08985f36d26 ;;
  E5) exec node "$here/e5.mjs" ;;
  *) echo "usage: chay.sh E1|E2|E3|E4|E5" >&2; exit 2 ;;
esac
