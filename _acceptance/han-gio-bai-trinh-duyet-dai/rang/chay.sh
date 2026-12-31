#!/usr/bin/env bash
# Commands of the record han-gio-bai-trinh-duyet-dai, one per eval, run from anywhere.
# Usage: bash _acceptance/han-gio-bai-trinh-duyet-dai/rang/chay.sh <E1|E2|E3>
set -euo pipefail
cd "$(dirname "$0")/../../.."
export NO_COLOR=1
unset FORCE_COLOR
HERE=_acceptance/han-gio-bai-trinh-duyet-dai/rang
case "${1:-}" in
  E1) exec node "$HERE/doi.mjs" ;;
  E2) exec node "$HERE/han.mjs" ;;
  E3) exec node "$HERE/pha.mjs" ;;
  *) echo "chay.sh: E1, E2 or E3" >&2; exit 2 ;;
esac
