#!/usr/bin/env bash
# Commands of the record sua-sau-gop-19a, one per eval, run from the repository root.
# Usage: bash _acceptance/sua-sau-gop-19a/rang/chay.sh <E-id>
# Each line below is the eval's command exactly as evals.yaml held it through round 2 (commit 84a46ed3), moved here so
# the evidence names a script as its verifier (S4 round 3, G-1012-23). The command is printed before it runs, so a
# round can diff it against the old evals.yaml. An unknown id exits 2: it never passes empty.
set -euo pipefail
cd "$(dirname "$0")/../../.."

case "${1:-}" in
  E1) lenh='DB_LANE=${DB_LANE:-i} DB_PORT=${DB_PORT:-5592} npx vitest run -c vitest.db.config.ts tests/db/chu-khong-sieu-cap.db.test.ts --reporter=verbose' ;;
  E2) lenh='DB_LANE=${DB_LANE:-i} DB_PORT=${DB_PORT:-5592} npx playwright test -c playwright.db.config.ts tests/e2e-db/mot-cho-cai-dat.spec.ts' ;;
  E3) lenh='DB_LANE=${DB_LANE:-i} DB_PORT=${DB_PORT:-5592} npx vitest run -c vitest.db.config.ts tests/db/dang-nhap.db.test.ts tests/db/moi-nguoi.db.test.ts --reporter=verbose' ;;
  *) echo "chay.sh: no eval «${1:-}» — known: E1 E2 E3" >&2; exit 2 ;;
esac

echo "chay.sh $1: $lenh"
[ "${CHAY_IN_LENH:-}" = 1 ] && exit 0
eval "$lenh"
