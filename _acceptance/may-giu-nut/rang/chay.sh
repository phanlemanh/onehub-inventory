#!/usr/bin/env bash
# Runs one eval of the may-giu-nut record (row VP12) from the repository root. Red when the run finds 0 cases.
set -euo pipefail
cd "$(dirname "$0")/../../.."
# A vitest run whose filter picks no case exits 0: the runner is red when no case ran ("bộ chạy đỏ khi 0 ca chạy").
VT=vt
vt() {
  local out status
  set +e
  out="$(npx vitest run --coverage.enabled=false --reporter=verbose "$@" 2>&1)"
  status=$?
  set -e
  printf '%s\n' "$out"
  [ "$status" -eq 0 ] || return "$status"
  if ! printf '%s\n' "$out" | grep -Eq '^ +Tests +[1-9][0-9]* passed'; then
    echo "chay.sh: 0 ca chay" >&2
    return 1
  fi
}
case "${1:-}" in
  E1) $VT tests/may-giu-nut-ban-do.test.ts ;;
  E2) $VT tests/may-giu-nut-luat.test.ts -t "AC-3" ;;
  E10) $VT tests/may-giu-nut-luat.test.ts -t "AC-4" ;;
  E11) $VT tests/may-giu-nut-luat.test.ts -t "AC-5" ;;
  E12) $VT tests/may-giu-nut-luat.test.ts -t "AC-6" ;;
  E13) $VT tests/may-giu-nut-luat.test.ts -t "AC-7" ;;
  E3) npx playwright test tests/e2e/may-giu-nut.spec.ts ;;
  E4) DB_LANE="${DB_LANE:-vp12}" DB_PORT="${DB_PORT:-5583}" npx playwright test -c playwright.db.config.ts tests/e2e-db/may-giu-nut.spec.ts --project='vai-*' ;;
  E5) $VT tests/may-giu-nut-so.test.ts ;;
  E6) $VT tests/may-giu-nut-ten-ba-cham.test.tsx ;;
  E7) $VT tests/bo-nut-vai-man.test.ts -t "Chỗ" ;;
  *) echo "chay.sh: unknown eval '${1:-}'" >&2; exit 2 ;;
esac
