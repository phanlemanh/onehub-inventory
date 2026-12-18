#!/usr/bin/env bash
# The grading bench of siet-bai-kiem-hai-phan-tu, by step of plan Task 1. Run from the repository root:
#   bash _acceptance/siet-bai-kiem-hai-phan-tu/rang/chay.sh <bay|buoc-3|buoc-4|do-trung|doc-ngay>
# A step that runs Playwright starts its own server in the throwaway copy; the e2e-db step needs the lane Postgres
# (DB_LANE / DB_PORT, as `make db-up`). Exit: 0 when every run of the step gave what the plan expects, 1 otherwise.
set -uo pipefail
cd "$(dirname "$0")/../../.."
B="node _acceptance/siet-bai-kiem-hai-phan-tu/rang/ban-sao.mjs"
fail=0
expect() { # <want: do|xanh> <label> <command…>
  local want=$1 label=$2; shift 2
  local out; out=$("$@" 2>&1); local code=$?
  echo "$out" | tail -25
  local got=xanh; [ $code -ne 0 ] && got=do
  if [ "$got" = "$want" ]; then echo "đạt: $label ($got)"; else echo "KHÔNG đạt: $label — mong $want, được $got"; fail=1; fi
}
case "${1:-}" in
  bay) # Step 2 and the bench's own trap: an unknown condition stops the bench.
    expect do "điều kiện không có" $B --ban cu --dieu-kien khong-co -- true ;;
  buoc-3) # Step 3: the old photo-tab test under a held tab is red, and the tab was held ≥ 700 ms.
    expect do "E5 đổi bìa, bản cũ, giu-ngan-800" $B --ban cu --dieu-kien giu-ngan-800 -- \
      npx playwright test -c playwright.db.config.ts tests/e2e-db/anh-can.spec.ts --grep "E5 đổi bìa" --project=1440 --retries=0
    expect xanh "đo trùng, giu-ngan-800" $B --ban cu --dieu-kien giu-ngan-800 -- \
      npx playwright test tests/e2e/do-trung.spec.ts --project=1440 --retries=0 ;;
  buoc-4) # Step 4: the old skeleton and title tests under a hidden duplicate are red with «resolved to 2 elements».
    for c in "khoi-khung-800|tests/e2e/grid.spec.ts|loading shows nothing|360" "khoi-h1-800|tests/e2e/frame.spec.ts|marks the current screen|1440"; do
      IFS='|' read -r dk file grep project <<<"$c"
      out=$($B --ban cu --dieu-kien "$dk" -- npx playwright test "$file" --grep "$grep" --project="$project" --retries=0 2>&1); code=$?
      echo "$out" | tail -25
      if [ $code -ne 0 ] && grep -q "resolved to 2 elements" <<<"$out"; then echo "đạt: $dk đỏ vì hai bản"; else echo "KHÔNG đạt: $dk (mã $code, không thấy «resolved to 2 elements»)"; fail=1; fi
      expect xanh "đo trùng, $dk" $B --ban cu --dieu-kien "$dk" -- npx playwright test tests/e2e/do-trung.spec.ts --project="$project" --retries=0
    done ;;
  doc-ngay) # E2's red direction (supervisor (b), 18/12): under a held tab the base's read counts wrong, openTab's does not.
    for i in 1 2 3; do
      out=$($B --ban moi --dieu-kien giu-ngan-800 -- npx playwright test tests/e2e/doc-ngay.spec.ts --project=1440 --retries=0 --reporter=line 2>&1)
      grep -v "^\[WebServer\]" <<<"$out" | grep -E "doc-ngay|Expected|Received|resolved to|passed|failed" | head -12
      grep -q "doc-ngay cu" <<<"$(grep -A1 -E '^\s+[0-9]+\) ' <<<"$out")" && c=do || c=xanh
      grep -q "doc-ngay moi" <<<"$(grep -A1 -E '^\s+[0-9]+\) ' <<<"$out")" && m=do || m=xanh
      if [ $c = do ] && [ $m = xanh ]; then echo "đạt: lần $i — cũ đỏ, mới xanh"; else echo "KHÔNG đạt: lần $i — cũ $c, mới $m"; fail=1; fi
    done ;;
  do-trung) # The overlap of every condition that has a measure, on the branch as it is.
    for dk in giu-ngan-800 khoi-khung-800 khoi-h1-800 khoi-h1-muon hai-khung-ngoai hai-h1; do
      $B --ban moi --dieu-kien "$dk" -- npx playwright test tests/e2e/do-trung.spec.ts --project=1440 --retries=0 2>&1 | grep -E "^TRUNG|không giữ"
    done ;;
  *) echo "dùng: chay.sh <bay|buoc-3|buoc-4|do-trung|doc-ngay>" >&2; exit 2 ;;
esac
exit $fail
