#!/usr/bin/env bash
# The grading bench of han-phan-e2e-db-120: bash _acceptance/han-phan-e2e-db-120/rang/chay.sh <E1|E2|E3>
# Exit 0 when the green side is green and every red side is red with its pinned message.
set -uo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/../../.." || exit 2
H=_acceptance/han-phan-e2e-db-120/rang
SPEC=tests/ci-yml-patch.test.ts
export NO_COLOR=1
unset FORCE_COLOR
fail=0

red_with() { # <label> <pinned message> <arguments of so-sanh.mjs…>
  local label=$1 want=$2; shift 2
  local out code; out=$(node $H/so-sanh.mjs "$@" 2>&1); code=$?
  if [ "$code" -eq 1 ] && grep -qF -- "$want" <<<"$out"; then echo "đạt: $label đỏ với «$want»"
  else echo "KHÔNG đạt: $label, mã $code, cần «$want»"; tail -6 <<<"$out"; fail=1; fi
}

run_tests() { # <arguments of vitest…>: prints the run; $sum is its total line, $passed its passed tests, "" when one is red
  local out code; out=$(npx vitest run $SPEC "$@" --coverage.enabled=false --reporter=verbose 2>&1); code=$?
  printf '%s\n' "$out" | grep -E '✓|×|FAIL|HONG|^ +Tests '
  sum=$(printf '%s\n' "$out" | grep -E '^ +Tests +' | tail -1)
  passed=""
  if [ "$code" -eq 0 ] && ! grep -q failed <<<"$sum"; then passed=$(grep -oE '[0-9]+ passed' <<<"$sum" | cut -d' ' -f1); fi
}

case "${1:-}" in
  E1)
    run_tests
    if [ -n "$passed" ] && ! grep -qE 'skipped|todo' <<<"$sum"; then echo "đạt: cả tệp $passed ca"
    else echo "KHÔNG đạt: cả tệp phải xanh và không bỏ qua ca nào:${sum:- không có dòng tổng}"; fail=1; fi
    run_tests -t '\(AC-5\)'
    if [ "$passed" = 4 ]; then echo "đạt: khối (AC-5) 4 ca"
    else echo "KHÔNG đạt: khối (AC-5) cần đúng 4 ca xanh, có ${passed:-ca đỏ}"; fail=1; fi ;;
  E2)
    node $H/so-sanh.mjs ci || fail=1
    red_with "hạn còn 90" "e2e-db-phan phải là 150" ci --pha con-90
    red_with "hạn 360" "e2e-db-phan phải là 150" ci --pha thanh-360
    red_with "nâng cả việc giữ khoá" "dòng ngoài phép" ci --pha nang-khoa
    red_with "thêm continue-on-error" "dòng ngoài phép" ci --pha cho-qua
    red_with "đổi fail-fast" "dòng ngoài phép" ci --pha dung-som
    red_with "bỏ một phần" "dòng ngoài phép" ci --pha bo-phan
    red_with "chú thích mất số 90" "chú thích phải còn 90 và 150" ci --pha chu-thich
    red_with "đổi tệp khác" "src/x.ts: tệp ngoài danh sách" ci --them-tep src/x.ts ;;
  E3)
    node $H/so-sanh.mjs bai || fail=1
    red_with "bỏ qua khối (AC-5)" "khác bản đã duyệt ở dòng" bai --pha bo-qua-khoi
    red_with "nới phép so hạn của các phần" "khác bản đã duyệt ở dòng" bai --pha noi-phep-so
    red_with "bớt một phép so ở khối khác" "khác bản đã duyệt ở dòng" bai --pha bot-phep-so
    red_with "thêm một ca bỏ qua" "khác bản đã duyệt ở dòng" bai --pha them-ca-bo-qua ;;
  *) echo "usage: chay.sh E1|E2|E3" >&2; exit 2 ;;
esac
exit $fail
