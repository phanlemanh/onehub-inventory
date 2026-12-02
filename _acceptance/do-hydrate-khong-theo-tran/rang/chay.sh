#!/usr/bin/env bash
# Repository commands two evals of do-hydrate-khong-theo-tran run, kept in this record's folder so each eval names a
# file as its verifier. Playwright writes its output under node_modules/, outside the tree the design gate walks.
# Usage (from the repository root): bash _acceptance/do-hydrate-khong-theo-tran/rang/chay.sh E3|E4
set -euo pipefail
OUT=node_modules/.cache/onehub-e2e/do-hydrate
case "${1:-}" in
  E3) exec npx playwright test tests/e2e/vung-da-hydrate.spec.ts tests/e2e/ghim-ngan.spec.ts:135 tests/e2e/ghim-ngan.spec.ts:355 tests/e2e/screens/sent.spec.ts --project=1440 --project=1024 -g "fits its scroll area|on /sent|five ways|E7" --output "$OUT/e3" ;;
  E4) exec npx playwright test tests/e2e/vung-da-hydrate.spec.ts --project=1440 --project=1024 -g "script never runs" --output "$OUT/e4" ;;
  *) echo "chay.sh: unknown eval '${1:-}' (E3 or E4)" >&2; exit 2 ;;
esac
