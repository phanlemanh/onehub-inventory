#!/usr/bin/env bash
# The grading bench of siet-bai-kiem-hai-phan-tu, by step of plan Task 1. Run from the repository root:
#   bash _acceptance/siet-bai-kiem-hai-phan-tu/rang/chay.sh <bay|buoc-3|buoc-4|do-trung|doc-ngay|E4|E5|E6|E7>
# A step that runs Playwright starts its own server in the throwaway copy; the e2e-db step needs the lane Postgres
# (DB_LANE / DB_PORT, as `make db-up`). Exit: 0 when every run of the step gave what the plan expects, 1 otherwise.
set -uo pipefail
cd "$(dirname "$0")/../../.."
B="node _acceptance/siet-bai-kiem-hai-phan-tu/rang/ban-sao.mjs"
fail=0
# <label> <pinned message> <command…>: the command must fail, and its output must carry the pinned message.
red_with() {
  local label=$1 msg=$2; shift 2
  local out; out=$("$@" 2>&1); local code=$?
  grep -v "^\[WebServer\]" <<<"$out" | grep -E "Error|cho-tai:|resolved to|trang chua|passed|failed" | head -14
  if [ $code -ne 0 ] && grep -qF -- "$msg" <<<"$out"; then echo "đạt: $label đỏ với «$msg»"
  elif [ $code -eq 0 ]; then echo "KHÔNG đạt: $label xanh — phép đo không phân biệt"; fail=1
  else echo "KHÔNG đạt: $label đỏ mà không có «$msg» — phép đo không phân biệt"; fail=1; fi
}
# red_with, and the run must also report exactly <n> failed tests: a message alone does not show that every test went red.
red_n() {
  local n=$1 label=$2 msg=$3; shift 3
  local out; out=$("$@" 2>&1); local code=$?
  grep -v "^\[WebServer\]" <<<"$out" | grep -E "Error|cho-tai:|resolved to|trang chua|passed|failed" | head -14
  if [ $code -ne 0 ] && grep -qF -- "$msg" <<<"$out" && grep -qE "^ *$n failed" <<<"$out"; then echo "đạt: $label đỏ $n bài với «$msg»"
  elif [ $code -eq 0 ]; then echo "KHÔNG đạt: $label xanh — phép đo không phân biệt"; fail=1
  else echo "KHÔNG đạt: $label không đỏ đủ $n bài với «$msg» (nhận: $(grep -E "^ *[0-9]+ (failed|passed)" <<<"$out" | tr -s ' \n' ' '))"; fail=1; fi
}
# The three skeleton tests of grid and behavior, and the cho-tai check of one screen (the region recipe of the suite).
SKEL_FILES="tests/e2e/grid.spec.ts tests/e2e/behavior.spec.ts"
SKEL_GREP="loading shows nothing|skeleton check fails when|loading has three steps"
CHO_TAI="inventory vung vung cho-tai$"
SCREENS=tests/e2e/screens/screens.spec.ts
PWF=(--project=360 --retries=0 --reporter=line --grep-invert "cham man")
PWF1440=(--project=1440 --retries=0 --reporter=line --grep-invert "cham man")
# The two heading tests of the frame (plan Task 4: frame.spec.ts :154 and :282).
FRAME=tests/e2e/frame.spec.ts
T154="marks the current screen and names the tab"
T282="slow screen shows no indicator before 1s"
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
  E4) # Plan Task 3 step 6: under a hidden block that keeps a skeleton copy 800 ms past load, the base's reads are red
      # because of the copy, the branch's are green; the 145-case run on the mini is read from its evidence file.
    expect xanh "đo trùng, khoi-khung-800" $B --ban cu --dieu-kien khoi-khung-800 -- npx playwright test tests/e2e/do-trung.spec.ts --project=360 --retries=0
    $B --ban cu --dieu-kien khoi-khung-800 -- npx playwright test tests/e2e/do-trung.spec.ts --project=360 --retries=0 2>&1 | grep -E "^TRUNG"
    red_n 3 "bản cũ, ba bài khung chờ, khoi-khung-800" "resolved to 2 elements" $B --ban cu --dieu-kien khoi-khung-800 -- npx playwright test $SKEL_FILES -g "$SKEL_GREP" "${PWF[@]}"
    red_with "bản cũ, cho-tai, khoi-khung-800" "cho-tai: khung cho khong hien" $B --ban cu --dieu-kien khoi-khung-800 -- npx playwright test $SCREENS -g "$CHO_TAI" "${PWF[@]}"
    expect xanh "bản mới, ba bài khung chờ, khoi-khung-800" $B --ban moi --dieu-kien khoi-khung-800 -- npx playwright test $SKEL_FILES -g "$SKEL_GREP" "${PWF[@]}"
    expect xanh "bản mới, cho-tai, khoi-khung-800" $B --ban moi --dieu-kien khoi-khung-800 -- npx playwright test $SCREENS -g "$CHO_TAI" "${PWF[@]}"
    f=_acceptance/siet-bai-kiem-hai-phan-tu/evidence/cho-tai-145-mini.txt
    if [ ! -f "$f" ]; then echo "KHÔNG đạt: thiếu $f"; fail=1
    else
      cat "$f"
      val() { sed -n "s/^$1: //p" "$f" | head -1; }
      read -r cu_sha cu_tong cu_do <<<"$(val cu)"; read -r moi_sha moi_tong moi_do <<<"$(val moi)"
      if ! grep -qi mini <<<"$(val may)"; then echo "KHÔNG đạt: tên máy «$(val may)» không phải mini"; fail=1; fi
      if [ "$(val lenh-cu)" != "$(val lenh-moi)" ] || [ -z "$(val lenh-cu)" ]; then echo "KHÔNG đạt: hai lượt không cùng một lệnh"; fail=1; fi
      if [ "$cu_sha" != b2e1da01d ] || [ "$cu_tong" != 145 ] || [ "$cu_do" != 19 ]; then echo "KHÔNG đạt: dòng bản cũ không phải 19 trên 145 ở b2e1da01d"; fail=1; fi
      if [ "${moi_do:-x}" != 0 ] || [ "${moi_tong:-0}" -lt 145 ]; then echo "KHÔNG đạt: bản mới $moi_do đỏ trên $moi_tong"; fail=1
      else echo "đạt: bản mới 0 đỏ trên $moi_tong ở $moi_sha (bản cũ $cu_do trên $cu_tong)"; fi
      if ! git diff --quiet "$moi_sha" HEAD -- tools/e2e_templates 2>/dev/null; then echo "KHÔNG đạt: tools/e2e_templates đã đổi sau $moi_sha"; fail=1; fi
    fi ;;
  E5) # Plan Task 3 step 5: every break of cho-tai is red with its pinned message, the three early-skeleton scenes too,
      # and the skeleton tests of grid and behavior fail on two skeletons outside a block and on a block that stays.
    expect xanh "e2e-templates.test.ts" npx vitest run tools/e2e_templates/e2e-templates.test.ts --coverage.enabled=false
    expect xanh "cho-tai và bốn ca phá (khung không hiện, hai khung, khối 7 s, hiện sớm một khung)" $B --ban moi --dieu-kien khong -- \
      npx playwright test $SCREENS -g "inventory vung (pha )?vung cho-tai" "${PWF[@]}"
    expect xanh "hiện sớm, khung ngoài trong lúc khối ẩn còn 800 ms" $B --ban moi --dieu-kien khoi-khung-800 -- \
      npx playwright test $SCREENS -g "inventory vung pha vung cho-tai: bo do tre" "${PWF[@]}"
    red_with "hiện sớm, khung trong khối ẩn" "cho-tai: hien chi bao truoc 1 giay" $B --ban moi --dieu-kien khoi-khung-lo-som -- npx playwright test $SCREENS -g "$CHO_TAI" "${PWF[@]}"
    red_with "bản mới, cho-tai, hai khung ngoài" "cho-tai: hai khung cho cung luc" $B --ban moi --dieu-kien hai-khung-ngoai -- npx playwright test $SCREENS -g "$CHO_TAI" "${PWF[@]}"
    red_with "bản cũ, cho-tai, hai khung ngoài" "cho-tai: khung cho khong hien" $B --ban cu --dieu-kien hai-khung-ngoai -- npx playwright test $SCREENS -g "$CHO_TAI" "${PWF[@]}"
    red_n 3 "bản mới, ba bài khung chờ, hai khung ngoài" "resolved to 2 elements" $B --ban moi --dieu-kien hai-khung-ngoai -- npx playwright test $SKEL_FILES -g "$SKEL_GREP" "${PWF[@]}"
    red_with "bản mới, cho-tai, khối 7 s" "cho-tai: trang chua thay xong" $B --ban moi --dieu-kien khoi-khung-7s -- npx playwright test $SCREENS -g "$CHO_TAI" "${PWF[@]}"
    red_n 3 "bản mới, ba bài khung chờ, khối 7 s" "trang chua thay xong" $B --ban moi --dieu-kien khoi-khung-7s -- npx playwright test $SKEL_FILES -g "$SKEL_GREP" "${PWF[@]}" ;;
  E6) # Plan Task 4: a second h1 in a hidden block, kept 800 ms past the real one — there from the start (khoi-h1-800),
      # or arriving after the test starts waiting and before load (khoi-h1-muon, :282 only) — turns the base's heading
      # reads red with «resolved to 2 elements»; the branch's stay green. Two shown h1 stay red; a title 12 s late too.
    for dk in khoi-h1-800 khoi-h1-muon; do
      $B --ban moi --dieu-kien "$dk" -- npx playwright test tests/e2e/do-trung.spec.ts --project=1440 --retries=0 2>&1 | grep -E "^TRUNG|không giữ"
    done
    for c in "khoi-h1-800|$T154" "khoi-h1-800|$T282" "khoi-h1-muon|$T282"; do
      IFS='|' read -r dk g <<<"$c"
      red_with "bản cũ, «$g», $dk" "resolved to 2 elements" $B --ban cu --dieu-kien "$dk" -- npx playwright test $FRAME -g "$g" "${PWF1440[@]}"
      expect xanh "bản mới, «$g», $dk" $B --ban moi --dieu-kien "$dk" -- npx playwright test $FRAME -g "$g" "${PWF1440[@]}"
    done
    red_n 2 "bản mới, hai bài tiêu đề, hai-h1" "resolved to 2 elements" $B --ban moi --dieu-kien hai-h1 -- npx playwright test $FRAME -g "$T154|$T282" "${PWF1440[@]}"
    for ban in cu moi; do
      out=$($B --ban $ban --dieu-kien tieu-de-12s -- npx playwright test $FRAME -g "$T282" "${PWF1440[@]}" 2>&1); code=$?
      grep -v "^\[WebServer\]" <<<"$out" | grep -E "Error|Timed out|passed|failed" | head -6
      if [ $code -ne 0 ]; then echo "đạt: bản $ban, «$T282», tieu-de-12s đỏ"; else echo "KHÔNG đạt: bản $ban, «$T282», tieu-de-12s xanh — phép đo không phân biệt"; fail=1; fi
    done
    expect xanh "bản mới, chạy thường $FRAME --repeat-each=5, bốn khổ, 6 luồng" $B --ban moi --dieu-kien khong -- \
      npx playwright test $FRAME --repeat-each=5 --workers=6 --retries=0 --reporter=line --grep-invert "cham man"
    echo "chạy thường chỉ chứng không hỏng thêm: bản cũ cũng 0 đỏ trên 480 lần ở b2e1da01d" ;;
  E7) # Plan Task 5: the diff guard names each of its eleven breaks, then passes the branch as it is.
    node _acceptance/siet-bai-kiem-hai-phan-tu/rang/kiem-diff.mjs --tu-thu || fail=1
    node _acceptance/siet-bai-kiem-hai-phan-tu/rang/kiem-diff.mjs || fail=1 ;;
  *) echo "dùng: chay.sh <bay|buoc-3|buoc-4|do-trung|doc-ngay|E4|E5|E6|E7>" >&2; exit 2 ;;
esac
exit $fail
