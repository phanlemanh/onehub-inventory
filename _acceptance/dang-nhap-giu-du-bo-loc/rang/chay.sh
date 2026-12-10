#!/usr/bin/env bash
# Commands of the record dang-nhap-giu-du-bo-loc, one per eval, run from the repository root.
# Usage: bash _acceptance/dang-nhap-giu-du-bo-loc/rang/chay.sh <E1|E2|E7|E8|E6|anh>
# E2 takes no pictures, so a grading run never rewrites the images E3 reads; `anh` takes them, once, before grading.
set -euo pipefail
cd "$(dirname "$0")/../../.."

vt() { npx vitest run "$@" --coverage.enabled=false --reporter=verbose; }
pwdb() {
  DB_LANE="${DB_LANE:-u}" DB_PORT="${DB_PORT:-5587}" \
    npx playwright test -c playwright.db.config.ts "$@" --project=360 --project=414 --project=1024 --project=1440 --reporter=list
}

case "${1:-}" in
  E1) vt tests/dang-nhap-giu-du-bo-loc.test.ts tests/old-query-words.test.ts ;;
  E2) pwdb tests/e2e-db/dang-nhap-giu-du-bo-loc.spec.ts -g 'nhieu-filter|ky-tu-don' ;;
  E7) pwdb tests/e2e-db/dang-nhap-giu-du-bo-loc.spec.ts -g 'nhieu-noi' ;;
  E8) pwdb tests/e2e-db/dang-nhap-giu-du-bo-loc.spec.ts -g 'ky-tu-lap' ;;
  E6) pwdb tests/e2e-db/dang-nhap-giu-du-bo-loc.spec.ts -g 'mot-can|hai-can' ;;
  anh) GIU_BO_LOC_ANH=1 pwdb tests/e2e-db/dang-nhap-giu-du-bo-loc.spec.ts ;;
  *) echo "unknown eval: ${1:-}" >&2; exit 2 ;;
esac
