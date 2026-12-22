#!/usr/bin/env bash
# Commands of the record do-dau-ra-trang-khach (roadmap row DT-10), one per eval, run from the repository root.
# Usage: bash _acceptance/do-dau-ra-trang-khach/rang/chay.sh <E-id>. A test not written yet exits 1 with «chưa dựng», and a
# name filter that matches no case exits 1, so a missing measure never passes. No measure needs a database or a browser.
set -euo pipefail
cd "$(dirname "$0")/../../.."
T=tests/do-dau-ra-trang-khach.test.ts
group() {
  [ -f "$T" ] || { echo "chưa dựng: $T"; exit 1; }
  local out; out="$(mktemp)"
  npx vitest run "$T" --coverage.enabled=false --reporter=verbose -t "$1" 2>&1 | tee "$out"
  grep -Eq 'Tests .*[1-9][0-9]* passed' "$out" || { echo "không ca nào chạy: $1"; exit 1; }
}
case "${1:-}" in
  E1) group "một chỗ"; npx vitest run tests/chep-cho-khach-luat-an.test.ts --coverage.enabled=false --reporter=verbose ;;
  E2) group "dữ liệu và chữ" ;;
  E3) group "bản chép" ;;
  E4) group "chiều đỏ" ;;
  *) echo "usage: chay.sh E1..E4" >&2; exit 2 ;;
esac
