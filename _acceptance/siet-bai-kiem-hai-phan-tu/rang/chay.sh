#!/usr/bin/env bash
# The grading bench of siet-bai-kiem-hai-phan-tu, by step of plan Task 1. Run from the repository root:
#   bash _acceptance/siet-bai-kiem-hai-phan-tu/rang/chay.sh <bay|buoc-3|buoc-4|do-trung|doc-ngay|E1|E2|E3|E4|E5|E6|E7>
# A step that runs Playwright starts its own server in the throwaway copy; the e2e-db step needs the lane Postgres
# (DB_LANE / DB_PORT, as `make db-up`), default lane c/5581 as the bench of ghi-cuoc-goi-hien-ngay: the grading round
# runs this script with neither set. Exit: 0 when every run of the step gave what the plan expects, 1 otherwise.
set -uo pipefail
export DB_LANE="${DB_LANE:-c}" DB_PORT="${DB_PORT:-5581}"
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
DBF=(-c playwright.db.config.ts --project=1440 --retries=0 --reporter=line)
QUYEN=tests/e2e-db/anh-can-quyen.spec.ts
E7Q="E7 năm vai"
held() { # <ban> <condition>: how long the closed tab stayed on the page; under 700 ms the bench did not hold it.
  local ms; ms=$($B --ban "$1" --dieu-kien "$2" -- npx playwright test tests/e2e/do-trung.spec.ts --project=1440 --retries=0 2>&1 | grep -oE "^TRUNG $2 [0-9]+" | grep -oE "[0-9]+$")
  echo "TRUNG $2 bản $1: ${ms:-?} ms ngăn cũ còn trong trang"
  if [ -z "$ms" ] || [ "$ms" -lt 700 ]; then echo "KHÔNG đạt: không giữ được ngăn (bản $1, $2)"; fail=1; fi
}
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
    # The case's copy of the base's read must be the base's own lines (finding of S4 round 1): each is looked up in the
    # files at the merge-base and in the case.
    base=$(git merge-base HEAD origin/main)
    goc_q=$(git show "$base:tests/e2e-db/anh-can-quyen.spec.ts"); goc_g=$(git show "$base:tests/e2e-db/anh-can-the-gioi.ts")
    ca=_acceptance/siet-bai-kiem-hai-phan-tu/rang/doc-ngay.pw.ts
    while IFS='|' read -r tep dong; do
      [ "$tep" = q ] && goc=$goc_q || goc=$goc_g
      if grep -qF -- "$dong" <<<"$goc" && grep -qF -- "$dong" "$ca"; then echo "nguyên văn gốc nhánh: $dong"
      else echo "KHÔNG đạt: dòng đọc của ca doc-ngay cu không khớp gốc nhánh ${base:0:9}: $dong"; fail=1; fi
    done <<'DONG'
q|const internal = part(page).locator('[data-slot="tabs-trigger"][data-tab="Private"]');
q|await internal.click();
q|(await tiles(page).count())
g|const tiles = (page: Page) =>
g|  part(page).locator('[data-slot="tabs-content"]:visible [data-slot="photo-tile"]');
DONG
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
  E1) # Plan Task 2: the screen's answer leaves out the internal photos and the closed tab is held 800 ms. The base reads
      # the tile count right after its click — the old tab's — so it says «may see internal» and stays green by mistake;
      # the branch reads after openTab, says no, and the test is red at its line against the permission table.
    for ban in cu moi; do held $ban khong-anh-noi-bo-giu-800; done
    out=$($B --ban cu --dieu-kien khong-anh-noi-bo-giu-800 -- npx playwright test $QUYEN -g "$E7Q" "${DBF[@]}" 2>&1); code=$?
    grep -v "^\[WebServer\]" <<<"$out" | grep -E "viewInternal|passed|failed" | head -6
    if [ $code -eq 0 ]; then echo "đạt: bản cũ xanh oan — màn trả viewInternal = true dù ảnh nội bộ bị bỏ"
    else echo "KHÔNG đạt: bản cũ không xanh oan — phép đo không phân biệt"; fail=1; fi
    red_with "bản mới, khong-anh-noi-bo-giu-800: màn trả viewInternal = false, đỏ ở dòng so với bảng quyền" \
      "viewInternal screen: false, table says true" $B --ban moi --dieu-kien khong-anh-noi-bo-giu-800 -- npx playwright test $QUYEN -g "$E7Q" "${DBF[@]}"
    out=$($B --ban moi --dieu-kien khong -- npx playwright test $QUYEN -g "$E7Q" --repeat-each=10 "${DBF[@]}" 2>&1); code=$?
    grep -E "^ *[0-9]+ (passed|failed|flaky)" <<<"$out"
    if [ $code -eq 0 ] && grep -qE "^ *10 passed" <<<"$out"; then echo "đạt: bản mới không can thiệp 10 passed trên 10, --retries=0"
    else echo "KHÔNG đạt: bản mới không can thiệp không đủ 10 passed trên 10"; fail=1; fi
    out=$($B --ban cu --dieu-kien khong-anh-noi-bo -- npx playwright test $QUYEN -g "$E7Q" --repeat-each=30 "${DBF[@]}" 2>&1)
    n=$(grep -oE "^ *[0-9]+ passed" <<<"$out" | grep -oE "[0-9]+" | head -1)
    echo "bản cũ xanh oan ${n:-0}/30 lần đổi ngăn khi không giữ ngăn (mỗi lần một lượt bài «$E7Q»; số báo, không phải điều kiện)" ;;
  E2) # Plan Task 2: under a held tab the base's way of reading the grid counts wrong and openTab's does not; every
      # tab-switching test of the branch stays green; the plain runs; no test clicks a photo tab outside openTab.
    held moi giu-ngan-800
    bash "$0" doc-ngay || fail=1
    expect xanh "bản mới, ba tệp e2e-db đổi ngăn, giu-ngan-800" $B --ban moi --dieu-kien giu-ngan-800 -- \
      npx playwright test tests/e2e-db/anh-can.spec.ts $QUYEN tests/e2e-db/san-sang-ban.spec.ts "${DBF[@]}"
    expect xanh "bản mới, tests/e2e/anh-can.spec.ts, giu-ngan-800" $B --ban moi --dieu-kien giu-ngan-800 -- \
      npx playwright test tests/e2e/anh-can.spec.ts "${PWF1440[@]}"
    out=$($B --ban moi --dieu-kien khong -- npx playwright test -c playwright.db.config.ts tests/e2e-db/anh-can.spec.ts \
      -g "E5 đổi bìa và chuyển ngăn" --repeat-each=15 --project=360 --project=1440 --retries=0 --reporter=line 2>&1); code=$?
    grep -E "^ *[0-9]+ (passed|failed|flaky)" <<<"$out"
    if [ $code -eq 0 ] && grep -qE "^ *30 passed" <<<"$out"; then echo "đạt: chạy thường anh-can.spec.ts:349 ×15 ở 360 và 1440: 30 passed, 0 failed"
    else echo "KHÔNG đạt: chạy thường anh-can.spec.ts:349 không đủ 30 passed"; fail=1; fi
    out=$($B --ban moi --dieu-kien khong -- npx playwright test -c playwright.db.config.ts tests/e2e-db/anh-can.spec.ts $QUYEN \
      tests/e2e-db/san-sang-ban.spec.ts --retries=0 --reporter=line 2>&1); code=$?
    grep -E "^ *[0-9]+ (passed|failed|flaky|skipped)" <<<"$out"
    if [ $code -eq 0 ] && ! grep -qE "^ *[0-9]+ (failed|flaky)" <<<"$out"; then echo "đạt: ba tệp e2e-db nạp anh-can-the-gioi.ts: 0 failed, 0 flaky"
    else echo "KHÔNG đạt: ba tệp e2e-db có bài đỏ hay chập chờn"; fail=1; fi
    node _acceptance/siet-bai-kiem-hai-phan-tu/rang/quet-ngan.mjs || fail=1
    node _acceptance/siet-bai-kiem-hai-phan-tu/rang/quet-ngan.mjs --tu-thu || fail=1 ;;
  E3) # Plan Task 2 step 4: the closed tab held 60 s — openTab is red with its message after its 5 s limit, not after 60.
    out=$($B --ban moi --dieu-kien giu-ngan-60s -- npx playwright test tests/e2e/anh-can.spec.ts -g "with photos, internal tab" \
      --project=1440 --retries=0 --reporter=list 2>&1); code=$?
    line=$(grep -E "✘" <<<"$out" | head -1); echo "$line"
    secs=$(grep -oE "\(([0-9.]+)(m|s)\)$" <<<"$line" | tr -d '()' )
    case "$secs" in *m) s=999 ;; *s) s=${secs%s} ;; *) s=999 ;; esac
    if [ $code -eq 0 ]; then echo "KHÔNG đạt: openTab không đỏ khi hai ngăn cùng hiện"; fail=1
    elif ! grep -qF "two photo tabs shown at once" <<<"$out"; then echo "KHÔNG đạt: đỏ mà không có «two photo tabs shown at once» — phép đo không phân biệt"; fail=1
    elif awk -v s="$s" 'BEGIN{exit !(s >= 5 && s < 60)}'; then echo "đạt: openTab đỏ với «two photo tabs shown at once» sau ${s} giây, không sau 60"
    else echo "KHÔNG đạt: openTab đỏ sau ${secs:-?}, không trong khoảng 5 tới 60 giây"; fail=1; fi ;;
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
      # The mini's run stands for HEAD only when nothing E4 measures changed since its commit: every path of E4 in
      # evals.yaml but this bench, which the run does not use (finding of S4 round 1: the guard saw one path of four).
      for pth in tools/e2e_templates src/components/candidate tests/e2e/grid.spec.ts tests/e2e/behavior.spec.ts; do
        if ! git diff --quiet "$moi_sha" HEAD -- "$pth" 2>/dev/null; then echo "KHÔNG đạt: $pth đã đổi sau $moi_sha — chạy lại lượt 145 ca ở HEAD"; fail=1; fi
      done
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
    # The hold is gated like E1 and E2: a missing or short TRUNG line fails the step (finding of S4 round 1).
    held moi khoi-h1-800; held moi khoi-h1-muon
    for c in "khoi-h1-800|$T154" "khoi-h1-800|$T282" "khoi-h1-muon|$T282"; do
      IFS='|' read -r dk g <<<"$c"
      red_with "bản cũ, «$g», $dk" "resolved to 2 elements" $B --ban cu --dieu-kien "$dk" -- npx playwright test $FRAME -g "$g" "${PWF1440[@]}"
      expect xanh "bản mới, «$g», $dk" $B --ban moi --dieu-kien "$dk" -- npx playwright test $FRAME -g "$g" "${PWF1440[@]}"
    done
    red_n 2 "bản mới, hai bài tiêu đề, hai-h1" "resolved to 2 elements" $B --ban moi --dieu-kien hai-h1 -- npx playwright test $FRAME -g "$T154|$T282" "${PWF1440[@]}"
    # A late title counts only when it goes red at the 10 s heading wait: the base at its toHaveText, the branch at its
    # TITLE_MS wait for load, and only when the bench printed that the condition was set (finding of S4 round 1).
    for c in "cu|toHaveText(expected) failed" "moi|waitForLoadState: Timeout 10000ms exceeded"; do
      IFS='|' read -r ban msg <<<"$c"
      out=$($B --ban $ban --dieu-kien tieu-de-12s -- npx playwright test $FRAME -g "$T282" "${PWF1440[@]}" 2>&1); code=$?
      grep -v "^\[WebServer\]" <<<"$out" | grep -E "dieu kien:|Error|Timed out|Timeout|passed|failed" | head -8
      if ! grep -qF "dieu kien: tieu-de-12s" <<<"$out"; then echo "KHÔNG đạt: bản $ban, tieu-de-12s không đặt được điều kiện"; fail=1
      elif [ $code -ne 0 ] && grep -qF -- "$msg" <<<"$out" && grep -qE "10000 ?ms" <<<"$out"; then echo "đạt: bản $ban, «$T282», tieu-de-12s đỏ với «$msg»"
      elif [ $code -eq 0 ]; then echo "KHÔNG đạt: bản $ban, «$T282», tieu-de-12s xanh — phép đo không phân biệt"; fail=1
      else echo "KHÔNG đạt: bản $ban, «$T282», tieu-de-12s đỏ mà không có «$msg» ở hạn 10000 ms — phép đo không phân biệt"; fail=1; fi
    done
    expect xanh "bản mới, chạy thường $FRAME --repeat-each=5, bốn khổ, 6 luồng" $B --ban moi --dieu-kien khong -- \
      npx playwright test $FRAME --repeat-each=5 --workers=6 --retries=0 --reporter=line --grep-invert "cham man"
    echo "chạy thường chỉ chứng không hỏng thêm: bản cũ cũng 0 đỏ trên 480 lần ở b2e1da01d" ;;
  E7) # Plan Task 5: the diff guard names each of its eleven breaks, then passes the branch as it is.
    node _acceptance/siet-bai-kiem-hai-phan-tu/rang/kiem-diff.mjs --tu-thu || fail=1
    node _acceptance/siet-bai-kiem-hai-phan-tu/rang/kiem-diff.mjs || fail=1 ;;
  *) echo "dùng: chay.sh <bay|buoc-3|buoc-4|do-trung|doc-ngay|E1|E2|E3|E4|E5|E6|E7>" >&2; exit 2 ;;
esac
exit $fail
