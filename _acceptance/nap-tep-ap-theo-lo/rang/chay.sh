#!/usr/bin/env bash
# Commands of the record nap-tep-ap-theo-lo, one per group of evals.yaml, run from the repository root.
# Usage: bash _acceptance/nap-tep-ap-theo-lo/rang/chay.sh <group>   ·   --list prints the groups.
# The lane's Postgres: DB_LANE/DB_PORT, default p/5573 (a grading round may set its own). No .env value is read here.
set -euo pipefail
cd "$(dirname "$0")/../../.."
echo "repo root $(pwd)"

NHOM="theo-lo giong-truoc hai-san tra-tung-ma ap-that"
lane() { DB_LANE="${DB_LANE:-p}" DB_PORT="${DB_PORT:-5573}" "$@"; }
vdb() { lane npx vitest run -c vitest.db.config.ts "$@" --reporter=verbose; }

case "${1:-}" in
  --list) for g in $NHOM; do echo "$g"; done ;;
  # AC-1, AC-2: a 1,000-row import, counted and timed per batch.
  theo-lo) vdb tests/db/nap-tep-ap-theo-lo.db.test.ts ;;
  # AC-3: the outcome of a 225-row file against the one recorded on the code before.
  # AP_GHI_MAU makes the test record instead of compare: refuse to run with it set.
  giong-truoc)
    if [ -n "${AP_GHI_MAU:-}" ]; then
      echo "giong-truoc: AP_GHI_MAU is set; unset it to compare against the reference" >&2
      exit 2
    fi
    vdb tests/db/nap-tep-ap-giong-truoc.db.test.ts -t "225-row"
    ;;
  # AC-4: two companies with the same codes.
  hai-san) vdb tests/db/nap-tep-ap-giong-truoc.db.test.ts -t "two companies" ;;
  # AC-4, the per-code lookup of Thêm căn and the company layer, which now reads its match rule from the shared fragment:
  # their database tests, unchanged by this round.
  tra-tung-ma) vdb tests/db/them-can.db.test.ts tests/db/lop-rieng.db.test.ts ;;
  # AC-5: the real-shaped file through the screen to Áp, at 1440, twice; prints each run's time.
  # Playwright prints a run under a minute in seconds «(21.3s)» and a longer one in minutes «(1.8m)»: a minute or more is red.
  ap-that)
    out="$(mktemp)"
    lane npx playwright test -c playwright.db.config.ts tests/e2e-db/nhap-excel.spec.ts:1293 --project=1440 \
      --repeat-each=2 --retries=0 --workers=1 --reporter=list | tee "$out"
    ok="$(grep -cE '✓.*nhap-excel\.spec\.ts:1293.*\([0-9.]+s\)$' "$out" || true)"
    rm -f "$out"
    if [ "$ok" != 2 ]; then
      echo "DO ap-that: $ok/2 runs passed under a minute" >&2
      exit 1
    fi
    echo "ap-that: 2/2 runs passed under a minute"
    ;;
  *)
    echo "nhóm không có: ${1:-}" >&2
    exit 2
    ;;
esac
