---
schema_version: 2
feature_slug: bang-hang-du-cot
verdict: PENDING-JUDGMENT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 0e51f35812df4bcfb8bba6d2bacbb720e9cca408
human_signoff:
---

# Evidence Report: bang-hang-du-cot

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

còn 2 mục trong hợp đồng chưa định đoạt — người quyết ở Cổng Bằng chứng

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | PASS |
| E8 | AC-8 | script | PASS |
| E9 | AC-9 | script | PASS |
| E10 | AC-9 | script | PASS |
| E11 | AC-9 | script | PASS |
| E12 | AC-1 | script | PASS |
| E13 | AC-8 | ui-check | PASS |

## Evidence

- eval: E1
  run_id: minted-bang-hang-du-cot-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-du-cot/rang/chay.sh
  verified_at: 2026-12-24T05:32:33Z
  output: |
    dem-ca: đủ 3 ca, không ca nào bỏ qua

    __EXIT=0

- eval: E2
  run_id: minted-bang-hang-du-cot-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-du-cot/rang/chay.sh
  verified_at: 2026-12-24T05:32:33Z
  output: |
    dem-ca: đủ 2 ca, không ca nào bỏ qua

    __EXIT=0

- eval: E3
  run_id: minted-bang-hang-du-cot-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-du-cot/rang/chay.sh
  verified_at: 2026-12-24T05:32:33Z
  output: |
    dem-ca: đủ 1 ca, không ca nào bỏ qua

    __EXIT=0

- eval: E4
  run_id: minted-bang-hang-du-cot-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-du-cot/rang/chay.sh
  verified_at: 2026-12-24T05:32:33Z
  output: |
    dem-ca: đủ 3 ca, không ca nào bỏ qua

    __EXIT=0

- eval: E5
  run_id: minted-bang-hang-du-cot-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-du-cot/rang/chay.sh
  verified_at: 2026-12-24T05:32:33Z
  output: |
    dem-ca: đủ 4 ca, không ca nào bỏ qua

    __EXIT=0

- eval: E6
  run_id: minted-bang-hang-du-cot-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-du-cot/rang/chay.sh
  verified_at: 2026-12-24T05:32:33Z
  output: |
    dem-ca: đủ 2 ca, không ca nào bỏ qua

    __EXIT=0

- eval: E7
  run_id: minted-bang-hang-du-cot-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-du-cot/rang/chay.sh
  verified_at: 2026-12-24T05:32:33Z
  output: |
    dem-ca: đủ 3 ca, không ca nào bỏ qua

    __EXIT=0

- eval: E8
  run_id: minted-bang-hang-du-cot-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-du-cot/rang/chay.sh
  verified_at: 2026-12-24T05:32:33Z
  output: |
    dem-ca: đủ mọi ca, không ca nào bỏ qua

    __EXIT=0

- eval: E9
  run_id: minted-bang-hang-du-cot-E9-r1
  exit_code: 0
  baseline: red
  verifier: config:executors.script.e2e
  verified_at: 2026-12-24T05:32:33Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

    __EXIT=0

- eval: E10
  run_id: minted-bang-hang-du-cot-E10-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-du-cot/rang/chay.sh
  verified_at: 2026-12-24T05:32:33Z
  output: |
    lượt thật từ c7b63049f, 8 tệp cũ đổi: xanh

    __EXIT=0

- eval: E11
  run_id: minted-bang-hang-du-cot-E11-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-du-cot/rang/chay.sh
  verified_at: 2026-12-24T05:32:33Z
  output: |
    dem-ca: đủ mọi ca, không ca nào bỏ qua

    __EXIT=0

- eval: E12
  run_id: minted-bang-hang-du-cot-E12-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-24T05:32:33Z
  output: |
    17 tệp giao diện ngoài bản đồ

    __EXIT=0

- eval: E13
  run_id: 20261224053233
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-du-cot/rang/chay.sh
  verified_at: 2026-12-24T05:32:33Z
  screenshot: evidence/E13-step1.png
  observed: |
    Đã mở cả 16 ảnh bằng Read.
    step1 (1440 sáng, đầu bảng): 5 căn S1.01-0501..0601, các cột Căn, Toà, Dự án, Phân khu, Trạng thái, Giá chào, Về tay, Đầu chủ, Diện tích bị cắt ở mép; ba cột mới chưa vào tầm nhìn; chân bảng «5 dòng».
    step2 (sáng, sau khi đi ngang): Đầu chủ, Diện tích, Phòng ngủ, Loại hình, Tầng, Hướng đọc rõ. Loại hình: Căn hộ, Nhà phố, Biệt thự, Căn hộ, Căn hộ. Tầng: 15A, —, —, 5, 6. Hướng: Đông, Đông Bắc, Đông, Tây Nam, Đông Nam. Chấm xám nhỏ lệch trên bên phải chữ ở 15A, Nhà phố, Biệt thự, Đông; không dính chữ.
    step3 (sáng): ô Tầng của S1.01-0502 (Nhà phố) được viền, bong bóng đen ngay trên ô: «Ô đang khoá: Nhà phố không có Tầng.»; che tạm ô hàng trên nhưng không che ô đang hỏi.
    step4 (sáng): danh sách lọc Hướng mở dưới đầu cột, có ô «Chọn» và Đông 2, Đông Bắc 1, Đông Nam 1, Tây Nam 1; hiện trọn, nằm trên bảng.
    step5 (sáng, đã lọc): thẻ «Đang lọc: Hướng: Đông», «Xoá tất cả»; còn 0501 và 0503, đều «Đông»; chân «2 / 5 dòng».
    step6 (1440 tối, đầu bảng): cùng bố cục step1, chữ sáng trên nền tối đọc rõ.
    step7 (tối): ba cột cùng thứ tự và giá trị như step2; chấm sáng thấy rõ, tách khỏi chữ.
    step8 (tối): bong bóng nền trắng chữ đen cùng câu, nằm ngay trên ô Tầng của nhà phố.
    step9 (tối): danh sách Hướng đủ 4 mục kèm số đếm, không bị che.
    step10 (tối): thẻ lọc «Hướng: Đông», 2 dòng 0501 và 0503, «2 / 5 dòng».
    step11 (360 sáng): thẻ căn gồm mã, Trạng thái, dự án, diện tích và phòng ngủ, Đầu chủ, giá; không có Loại hình, Tầng, Hướng; «5 dòng».
    step12 (360 sáng): tấm «Lọc» mở, danh sách Đông, Đông Bắc, Đông Nam, Tây Nam hiện trọn phía trên nút «Chọn»; danh sách che nhãn của chính mục đó trong tấm, bản thân danh sách không bị che.
    step13 (360 sáng, đã lọc): «Lọc (1)», «Đang lọc: Hướng: Đông», còn thẻ 0501 và 0503, «2 / 5 dòng»; nhãn nổi «Lọc (1)» trên nút.
    step14 (360 tối): 5 thẻ như step11, đọc rõ.
    step15 (360 tối): danh sách Hướng đủ 4 mục, không bị che.
    step16 (360 tối): 2 thẻ đã lọc, thẻ lọc và «2 / 5 dòng» đọc rõ.
  network_observed: n-a (driver)
  output: |
    step6-10 = 1440-dark cùng thứ tự; step11 360-light-1-dau-bang, step12 360-light-4-danh-sach-huong, step13 360-light-5-da-loc-dong; step14-16 = 360-dark cùng thứ tự (tên E13-step<N>.png).
    Kèm E13-run.log và 2 tệp E13-1440-*-3-cau-ly-do.txt. Không ghi gì vào _acceptance/ (máy tự chép sang evidence/). Không bật dev server 3470: bộ chạy bài tự dựng cổng riêng.
    Ghi chú không chặn: ở step4/5/9/10 cột Hướng bị cắt một phần ở mép phải khung bảng (nút «Chọn» ở đầu cột hụt; chấm của ô Hướng nằm ngoài vùng nhìn).

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-bang-hang-du-cot-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-24T05:32:33Z

- cmd: npm run build
  run_id: minted-bang-hang-du-cot-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-24T05:32:33Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh trên cả nhánh lẫn baseline):

- E12: `R="${CLAUDE_PLUGIN_ROOT:-$(node tools/kit-root.mjs)}" && node "$R/scripts/design-floor-khuon.mjs" --kiem --root .`

### Baseline khong do

- bash _acceptance/bang-hang-du-cot/rang/chay.sh E1: bo qua baseline: tep _acceptance/bang-hang-du-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c7b63049f429e34afda35fb2631330b813d3117f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-du-cot/rang/chay.sh E2: bo qua baseline: tep _acceptance/bang-hang-du-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c7b63049f429e34afda35fb2631330b813d3117f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-du-cot/rang/chay.sh E3: bo qua baseline: tep _acceptance/bang-hang-du-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c7b63049f429e34afda35fb2631330b813d3117f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-du-cot/rang/chay.sh E4: bo qua baseline: tep _acceptance/bang-hang-du-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c7b63049f429e34afda35fb2631330b813d3117f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-du-cot/rang/chay.sh E5: bo qua baseline: tep _acceptance/bang-hang-du-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c7b63049f429e34afda35fb2631330b813d3117f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-du-cot/rang/chay.sh E6: bo qua baseline: tep _acceptance/bang-hang-du-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c7b63049f429e34afda35fb2631330b813d3117f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-du-cot/rang/chay.sh E7: bo qua baseline: tep _acceptance/bang-hang-du-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c7b63049f429e34afda35fb2631330b813d3117f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-du-cot/rang/chay.sh E8: bo qua baseline: tep _acceptance/bang-hang-du-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c7b63049f429e34afda35fb2631330b813d3117f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-du-cot/rang/chay.sh E10: bo qua baseline: tep _acceptance/bang-hang-du-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c7b63049f429e34afda35fb2631330b813d3117f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-du-cot/rang/chay.sh E11: bo qua baseline: tep _acceptance/bang-hang-du-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c7b63049f429e34afda35fb2631330b813d3117f — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: mọi eval máy đạt, không eval nào hỏng; phần rà soát mã ghi riêng ở review-findings.md, đọc trước khi ký (có lỗi nằm trong hợp đồng). Mốc verified_at lấy theo mốc trong run_id của E13.
