#!/usr/bin/env bash
# Commands of the record thap-tang-danh-muc-bang-hang, one per eval, run from the repository root.
# Usage: bash _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh <E1|E2|E3|E4|E6|anh>
# E4 takes no pictures, so a grading run never rewrites the images E5 reads; `anh` takes them, once, before grading.
set -euo pipefail
cd "$(dirname "$0")/../../.."

export DB_LANE="${DB_LANE:-u}" DB_PORT="${DB_PORT:-5587}"
DB_TEST=tests/db/thap-tang-danh-muc-bang-hang.db.test.ts
E2E=tests/e2e-db/thap-tang-danh-muc-bang-hang.spec.ts

# vt <pattern> <at least>: database cases by name; fails unless at least that many passed.
vt() {
  local pattern="$1" least="$2" out n
  out="$(npx vitest run -c vitest.db.config.ts "$DB_TEST" --reporter=verbose -t "$pattern" 2>&1)" || { printf '%s\n' "$out"; exit 1; }
  printf '%s\n' "$out"
  n="$(printf '%s\n' "$out" | grep -E "✓" | grep -cE -- "$pattern" || true)"
  if [ "$n" -lt "$least" ]; then echo "chay.sh: ${n} passed case(s) named «$pattern», want at least $least" >&2; exit 1; fi
  echo "chay.sh: ${n} passed case(s) named «$pattern»"
}
pwdb() {
  npx playwright test -c playwright.db.config.ts "$@" --project=360 --project=414 --project=1024 --project=1440 --reporter=list
}
# pw <pattern> <at least>: browser cases by name over four widths; fails unless at least that many passed.
pw() {
  local pattern="$1" least="$2" out n
  out="$(pwdb "$E2E" -g "$pattern" 2>&1)" || { printf '%s\n' "$out"; exit 1; }
  printf '%s\n' "$out"
  n="$(printf '%s\n' "$out" | grep -E "✓" | grep -cE -- "$pattern" || true)"
  if [ "$n" -lt "$least" ]; then echo "chay.sh: ${n} passed case(s) named «$pattern», want at least $least" >&2; exit 1; fi
  echo "chay.sh: ${n} passed case(s) named «$pattern»"
}

case "${1:-}" in
  E1) vt "nap:" 4 ;;
  E2) vt "lenh:" 8 ;;
  E3) vt "khop:" 5 ;;
  E4) pw "phan-khu-day" 4 ;;
  anh) THAP_TANG_ANH=1 pwdb "$E2E" -g 'anh' ;;
  E6)
    : "${NAP_DANH_MUC_THAT:?set NAP_DANH_MUC_THAT to the real catalog file, outside the repository}"
    : "${NAP_DB:?set NAP_DB to a disposable database name}"
    : "${NAP_SO_DAY_NGUON:?set NAP_SO_DAY_NGUON to the owner's row count of the source}"
    : "${NAP_SO_CAN_NGUON:?set NAP_SO_CAN_NGUON to the owner's unit count of the source}"
    case "$(realpath "$NAP_DANH_MUC_THAT")" in "$(pwd)"/*) echo "chay.sh: the real catalog file must live outside the repository" >&2; exit 2 ;; esac
    want_b="$(jq '[.items[] | select(.kind=="building")] | length' "$NAP_DANH_MUC_THAT")"
    want_u="$(jq '[.items[] | select(.kind=="unit")] | length' "$NAP_DANH_MUC_THAT")"
    [ "$want_b" = "$NAP_SO_DAY_NGUON" ] || { echo "chay.sh: the v1 file has ${want_b} rows, the source ${NAP_SO_DAY_NGUON}" >&2; exit 1; }
    [ "$want_u" = "$NAP_SO_CAN_NGUON" ] || { echo "chay.sh: the v1 file has ${want_u} units, the source ${NAP_SO_CAN_NGUON}" >&2; exit 1; }
    echo "chay.sh: file sha256 $(shasum -a 256 "$NAP_DANH_MUC_THAT" | cut -d' ' -f1), buildings ${want_b}, units ${want_u}"
    first="$(npx tsx db/scripts/nap-danh-muc.ts "$NAP_DANH_MUC_THAT" "$NAP_DB")"; echo "$first"
    printf '%s\n' "$first" | grep -qE "^dãy: ${want_b}\$" || { echo "chay.sh: building count differs from the file" >&2; exit 1; }
    printf '%s\n' "$first" | grep -qE "^căn: ${want_u}\$" || { echo "chay.sh: unit count differs from the file" >&2; exit 1; }
    again="$(npx tsx db/scripts/nap-danh-muc.ts "$NAP_DANH_MUC_THAT" "$NAP_DB")"; echo "$again"
    printf '%s\n' "$again" | grep -qE "^căn: 0\$" || { echo "chay.sh: a second load added units" >&2; exit 1; }
    ;;
  *) echo "chay.sh: unknown eval '${1:-}'" >&2; exit 2 ;;
esac
