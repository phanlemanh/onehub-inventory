---
schema_version: 2
feature_slug: ma-can-khong-co-day
verdict: REJECT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 3073837b194fcfa4ad686238fdc6416893efc1f6
human_signoff:
---

# Evidence Report: ma-can-khong-co-day

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

Cả 15 eval đều đạt. Lượt này vẫn bị trả lại vì một lệnh suite không gắn eval nào đã hỏng: `DATABASE_URL= make e2e` có 3 bài trình duyệt không đạt ở cỡ 1440 (màn today: cuộn ngang và lỗi trình duyệt; bài phá vùng lọc đầu cột). Nguyên nhân chưa được xác định, và lệnh suite này không có số đo đường nền.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-2 | test | PASS |
| E2 | AC-5 | test | PASS |
| E3 | AC-1 | test | PASS |
| E4 | AC-3 | test | PASS |
| E5 | AC-4 | test | PASS |
| E6 | AC-6 | test | PASS |
| E7 | AC-7 | test | PASS |
| E8 | AC-8 | test | PASS |
| E9 | AC-7 | script | PASS |
| E10 | AC-7 | ui-check | PASS |
| E11 | AC-10 | script | PASS |
| E12 | AC-10 | script | PASS |
| E13 | AC-9 | test | PASS |
| E14 | AC-7 | script | PASS |
| E15 | AC-7 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-ma-can-khong-co-day-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ma-can-khong-co-day/rang/chay.sh
  verified_at: 2026-12-23T01:51:59Z
  output: |
     Duration  98ms (transform 51%, import 38%, tests 7%, worker 4%)

    __EXIT=0

- eval: E2
  run_id: minted-ma-can-khong-co-day-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ma-can-khong-co-day/rang/chay.sh
  verified_at: 2026-12-23T01:51:59Z
  output: |
    __EXIT=0

- eval: E3
  run_id: minted-ma-can-khong-co-day-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ma-can-khong-co-day/rang/chay.sh
  verified_at: 2026-12-23T01:51:59Z
  output: |
       Duration  6.04s (tests 85%, import 9%, transform 6%)

    __EXIT=0

- eval: E4
  run_id: minted-ma-can-khong-co-day-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ma-can-khong-co-day/rang/chay.sh
  verified_at: 2026-12-23T01:51:59Z
  output: |
       Duration  909ms (import 61%, transform 29%, tests 10%)

    __EXIT=0

- eval: E5
  run_id: minted-ma-can-khong-co-day-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ma-can-khong-co-day/rang/chay.sh
  verified_at: 2026-12-23T01:51:59Z
  output: |
       Duration  4.68s (tests 85%, import 11%, transform 4%)

    __EXIT=0

- eval: E6
  run_id: bev8b1nuc
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ma-can-khong-co-day/rang/chay.sh
  verified_at: 2026-12-23T01:51:59Z
  output: |
       Duration  12.10s (tests 98%, import 11%, transform 1%)

    __EXIT=0

- eval: E7
  run_id: minted-ma-can-khong-co-day-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ma-can-khong-co-day/rang/chay.sh
  verified_at: 2026-12-23T01:51:59Z
  output: |
       Duration  1.29s (environment 33%, import 31%, tests 28%, transform 7%)

    __EXIT=0

- eval: E8
  run_id: minted-ma-can-khong-co-day-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ma-can-khong-co-day/rang/chay.sh
  verified_at: 2026-12-23T01:51:59Z
  output: |
       Duration  4.94s (tests 83%, import 11%, transform 6%)

    __EXIT=0

- eval: E9
  run_id: minted-ma-can-khong-co-day-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ma-can-khong-co-day/rang/chay.sh
  verified_at: 2026-12-23T01:51:59Z
  output: |
      4 passed (55.4s)

    __EXIT=0

- eval: E10
  run_id: minted-ma-can-khong-co-day-E10-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-23T01:51:59Z
  screenshot: evidence/E10-step1.png
  observed: |
    Đã mở bằng Read cả 32 frame (E10-step1..32, bản chép của 32 ảnh trong anh.txt).

    Lưới gom nhóm:
    - step1/2 (1440 sáng/tối): cột kế cột Toà ghi trọn "[MAU] Phân khu A 2 dòng", "[MAU] Phân khu B 1 dòng", "[MAU] Thời Đại 5 dòng". Nhóm toà LK01 có "1 dòng", nhóm "Chưa ghi" có "1 dòng". Căn không dãy có "—" ở cột Toà. Chữ không đè chữ; nhãn số dòng vắt qua vạch cột sang ô trống bên cạnh.
    - step3/4 (360 sáng/tối): đầu nhóm ghi trọn LK01 1, [MAU] Phân khu A 2, [MAU] Phân khu B 1, [MAU] Thời Đại 5. Thẻ căn hiện mã trọn (mã dài xuống hai dòng), dưới là phân khu · dự án hoặc dự án, không gạch thừa.
    - step13/14 (414) và step15/16 (1024): giống trên, tên nhóm đọc trọn.

    Cây nơi chốn:
    - step5/6 (1440) và step19/20 (1024): dưới [MAU] Thời Đại có Phân khu B (có mũi mở) và Phân khu A (không dãy, là mục thường, đang chọn), không mục nào kèm số. Có chip Dự án và Phân khu, lưới 2/10 dòng.
    - step7/8 (360) và step17/18 (414): ngăn cây cùng cấu trúc, tên đọc trọn, không số. Vòng tiêu điểm ở thanh biểu tượng chạm ô biểu tượng kế bên, không đè chữ.

    Hồ sơ căn không dãy:
    - step9/10 (1440 sáng/tối) và step23/24 (1024): tựa "MauThoiDai-LK-9M-101" trọn, không có dòng Dãy trong phần đang hiện, trường thiếu ghi "—".
    - step11/12 (360 sáng/tối): tựa một dòng "MauTh..." cắt dấu ba chấm, đúng luật expected; không dòng Dãy, không chữ đè.
    - step21/22 (414): tựa một dòng "MauThoiDai-...".
    - Ở mọi cỡ, hàng nút "Sửa" để trống bên trái; đó không phải ô hay dòng thiếu dữ liệu nên tôi không coi là chỗ trống trông như lỗi.

    Ảnh phụ:
    - step25-28 (lưới chưa gom, 360-1440): mã căn trọn, căn không dãy ghi "—" ở cột Toà.
    - step29-32 (màn Căn chờ khớp): mã dài bị cắt ở 360/414, trọn ở 1024/1440; dòng "4 dòng" bị mép dưới cắt một phần ở 1440 và sát mép ở 1024. Màn này ngoài phạm vi expected của E10, chỉ ghi nhận.
  network_observed: n-a (driver)
  output: |
    21-24 ho-so, cùng thứ tự
    25-28 inventory 360, 414, 1024, 1440
    29-32 company-layer 360, 414, 1024, 1440

- eval: E11
  run_id: minted-ma-can-khong-co-day-E11-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ma-can-khong-co-day/rang/chay.sh
  verified_at: 2026-12-23T01:51:59Z
  output: |
    __EXIT=0
    Wed Dec 23 10:41:30 +07 2026

- eval: E12
  run_id: minted-ma-can-khong-co-day-E12-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ma-can-khong-co-day/rang/chay.sh
  verified_at: 2026-12-23T01:51:59Z
  output: |
    __EXIT=0

- eval: E13
  run_id: minted-ma-can-khong-co-day-E13-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ma-can-khong-co-day/rang/chay.sh
  verified_at: 2026-12-23T01:51:59Z
  output: |
      Duration  4.66s (tests 85%, import 10%, transform 5%)

    __EXIT=0

- eval: E14
  run_id: minted-ma-can-khong-co-day-E14-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-23T01:51:59Z
  output: |
    __EXIT=0

- eval: E15
  run_id: minted-ma-can-khong-co-day-E15-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-23T01:51:59Z
  output: |
    12 tệp giao diện ngoài bản đồ

    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-ma-can-khong-co-day-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-23T01:51:59Z

- cmd: npm run build
  run_id: minted-ma-can-khong-co-day-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-23T01:51:59Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-ma-can-khong-co-day-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 2
  verified_at: 2026-12-23T01:51:59Z
  output: |
      3 failed
        [1440] › tools/e2e_templates/suite.ts:116:9 › cham › man today › khung khong-cuon-ngang
        [1440] › tools/e2e_templates/suite.ts:116:9 › cham › man today › khung khong-loi-trinh-duyet
        [1440] › tools/e2e_templates/suite.ts:277:9 › cham › vung hieu-chuan › vung › pha vung loc-dau-cot: go mot dong khop
      2847 skipped
      2586 passed (44.4m)
    gac-hydration: 0 canh bao
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai
    make: *** [e2e] Error 1

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (đạt trên cả nhánh này lẫn đường nền):

- E14: `R="${CLAUDE_PLUGIN_ROOT:-$(node tools/kit-root.mjs)}" && node "$R/scripts/design-floor-s4.mjs" --root .`
- E15: `R="${CLAUDE_PLUGIN_ROOT:-$(node tools/kit-root.mjs)}" && node "$R/scripts/design-floor-khuon.mjs" --kiem --root .`

Hai eval này đo sàn thiết kế và khuôn, không đo hành vi mới của hàng. Cần xác nhận chúng là phép gác hồi quy có chủ ý, hoặc viết lại.

Baseline khong do:

- bash _acceptance/ma-can-khong-co-day/rang/chay.sh E1: bo qua baseline: tep _acceptance/ma-can-khong-co-day/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9fe319a8c0307596668076a5bf54497f29fbd331 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ma-can-khong-co-day/rang/chay.sh E2: bo qua baseline: tep _acceptance/ma-can-khong-co-day/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9fe319a8c0307596668076a5bf54497f29fbd331 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ma-can-khong-co-day/rang/chay.sh E3: bo qua baseline: tep _acceptance/ma-can-khong-co-day/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9fe319a8c0307596668076a5bf54497f29fbd331 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ma-can-khong-co-day/rang/chay.sh E4: bo qua baseline: tep _acceptance/ma-can-khong-co-day/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9fe319a8c0307596668076a5bf54497f29fbd331 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ma-can-khong-co-day/rang/chay.sh E5: bo qua baseline: tep _acceptance/ma-can-khong-co-day/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9fe319a8c0307596668076a5bf54497f29fbd331 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ma-can-khong-co-day/rang/chay.sh E6: bo qua baseline: tep _acceptance/ma-can-khong-co-day/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9fe319a8c0307596668076a5bf54497f29fbd331 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ma-can-khong-co-day/rang/chay.sh E7: bo qua baseline: tep _acceptance/ma-can-khong-co-day/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9fe319a8c0307596668076a5bf54497f29fbd331 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ma-can-khong-co-day/rang/chay.sh E8: bo qua baseline: tep _acceptance/ma-can-khong-co-day/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9fe319a8c0307596668076a5bf54497f29fbd331 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ma-can-khong-co-day/rang/chay.sh E9: bo qua baseline: tep _acceptance/ma-can-khong-co-day/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9fe319a8c0307596668076a5bf54497f29fbd331 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ma-can-khong-co-day/rang/chay.sh E11: bo qua baseline: tep _acceptance/ma-can-khong-co-day/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9fe319a8c0307596668076a5bf54497f29fbd331 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ma-can-khong-co-day/rang/chay.sh E12: bo qua baseline: tep _acceptance/ma-can-khong-co-day/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9fe319a8c0307596668076a5bf54497f29fbd331 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ma-can-khong-co-day/rang/chay.sh E13: bo qua baseline: tep _acceptance/ma-can-khong-co-day/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9fe319a8c0307596668076a5bf54497f29fbd331 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: không eval nào hỏng; lệnh suite `DATABASE_URL= make e2e` hỏng 3 bài ở cỡ 1440. Trả về khâu hiện thực.
