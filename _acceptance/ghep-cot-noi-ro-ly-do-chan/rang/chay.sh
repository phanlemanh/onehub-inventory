#!/usr/bin/env bash
# Commands of the record ghep-cot-noi-ro-ly-do-chan, one per eval, run from the repository root.
# Usage: bash _acceptance/ghep-cot-noi-ro-ly-do-chan/rang/chay.sh <E-id|pha-thu|anh>
# E4 takes no pictures, so a grading run never rewrites the images E7 reads; `anh` takes them, once, before grading.
set -euo pipefail
cd "$(dirname "$0")/../../.."

vt() { npx vitest run "$@" --coverage.enabled=false --reporter=verbose; }
lane() { DB_LANE="${DB_LANE:-p}" DB_PORT="${DB_PORT:-5573}" "$@"; }
pwdb() {
  lane npx playwright test -c playwright.db.config.ts tests/e2e-db/ghep-cot-noi-ro-ly-do-chan.spec.ts \
    --project=1024 --project=1440 --reporter=list "$@"
}

case "${1:-}" in
  E1) vt tests/ghep-cot-noi-ro-ly-do-chan.test.ts ;;
  E2) vt tests/ghep-cot-noi-ro-ly-do-chan-man.test.tsx ;;
  E3) lane npx vitest run -c vitest.db.config.ts tests/db/ghep-cot-noi-ro-ly-do-chan.db.test.ts --reporter=verbose ;;
  E4) pwdb -g "ghep cot noi ro" ;;
  E5) vt tests/ghep-cot-nhan-tu-bang.test.ts ;;
  E6) vt src/modules/imports tests/nhap-excel tests/nhap-tep tests/them-can-tren-luoi.test.ts ;;
  pha-thu) lane node _acceptance/ghep-cot-noi-ro-ly-do-chan/rang/pha-thu.mjs ;;
  anh) GC2_ANH=1 pwdb -g "anh ghep cot" ;;
  *) echo "unknown eval: ${1:-}" >&2; exit 2 ;;
esac
