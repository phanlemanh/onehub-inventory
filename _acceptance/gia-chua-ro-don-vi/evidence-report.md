---
schema_version: 2
feature_slug: gia-chua-ro-don-vi
verdict: PENDING-JUDGMENT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: ff6edbe53d0de7ccd92347ad70ef22959f049109
human_signoff:
---

# Evidence Report: gia-chua-ro-don-vi

còn 1 mục trong hợp đồng chưa định đoạt — người quyết ở Cổng Bằng chứng


| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E1b | AC-2 | test | PASS |
| E2 | AC-3 | test | PASS |
| E3 | AC-4 | test | PASS |
| E3b | AC-5 | test | PASS |
| E3c | AC-6 | test | PASS |
| E3d | AC-7 | test | PASS |
| E3e | AC-8 | test | PASS |
| E3f | AC-10 | test | PASS |
| E4 | AC-9 | test | PASS |
| E5 | AC-4 | test | PASS |
| E6 | AC-9 | script | PASS |
| E7 | AC-3 | ui-check | PASS |
| E8 | AC-3 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-gia-chua-ro-don-vi-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gia-chua-ro-don-vi/rang/chay.sh
  verified_at: 2026-12-27T15:20:08Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2

    __EXIT=0

- eval: E1b
  run_id: minted-gia-chua-ro-don-vi-E1b-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gia-chua-ro-don-vi/rang/chay.sh
  verified_at: 2026-12-27T15:20:08Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2

    __EXIT=0

- eval: E2
  run_id: minted-gia-chua-ro-don-vi-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gia-chua-ro-don-vi/rang/chay.sh
  verified_at: 2026-12-27T15:20:08Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2

    __EXIT=0

- eval: E3
  run_id: minted-gia-chua-ro-don-vi-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gia-chua-ro-don-vi/rang/chay.sh
  verified_at: 2026-12-27T15:20:08Z
  output: |
    __EXIT=0

- eval: E3b
  run_id: minted-gia-chua-ro-don-vi-E3b-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gia-chua-ro-don-vi/rang/chay.sh
  verified_at: 2026-12-27T15:20:08Z
  output: |
    __EXIT=0

- eval: E3c
  run_id: minted-gia-chua-ro-don-vi-E3c-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gia-chua-ro-don-vi/rang/chay.sh
  verified_at: 2026-12-27T15:20:08Z
  output: |
    __EXIT=0

- eval: E3d
  run_id: minted-gia-chua-ro-don-vi-E3d-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gia-chua-ro-don-vi/rang/chay.sh
  verified_at: 2026-12-27T15:20:08Z
  output: |
    __EXIT=0

- eval: E3e
  run_id: minted-gia-chua-ro-don-vi-E3e-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gia-chua-ro-don-vi/rang/chay.sh
  verified_at: 2026-12-27T15:20:08Z
  output: |
    __EXIT=0

- eval: E3f
  run_id: minted-gia-chua-ro-don-vi-E3f-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gia-chua-ro-don-vi/rang/chay.sh
  verified_at: 2026-12-27T15:20:08Z
  output: |
    __EXIT=0

- eval: E4
  run_id: minted-gia-chua-ro-don-vi-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gia-chua-ro-don-vi/rang/chay.sh
  verified_at: 2026-12-27T15:20:08Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2

    __EXIT=0

- eval: E5
  run_id: minted-gia-chua-ro-don-vi-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gia-chua-ro-don-vi/rang/chay.sh
  verified_at: 2026-12-27T15:20:08Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2

    __EXIT=0

- eval: E6
  run_id: minted-gia-chua-ro-don-vi-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-27T15:20:08Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2

    __EXIT=0

- eval: E7
  run_id: 20261227152008
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-27T15:20:08Z
  screenshot: evidence/E7-step1.png
  observed: |
    step1 (1440): hồ sơ căn 1101 · S1.01 ở chế độ sửa. Ô «Giá chào» có «4,65 tỷ», ngay dưới là «Hiểu là: 4.650.000.000 ₫ (4,65 tỷ)». Chân hồ sơ có «Thôi» và «Lưu». Đúng Q1.
    step2 (390): cùng ô và cùng dòng «Hiểu là: 4.650.000.000 ₫ (4,65 tỷ)», hiện trọn một dòng; «Thôi» và «Lưu» ở chân. Ô chọn cuối bị chân dính che một phần vì còn cuộn.
    step3 (1440): ô giá viền đỏ «4.650.000,500», dưới là «Chưa hiểu «4.650.000,500» — gõ như 4,65 tỷ hoặc 950 triệu» (hai dòng), không có dòng «Hiểu là».
    step4 (390): cùng câu từ chối, xuống hai dòng và đọc được trọn. Dòng «Không bắt buộc» cuối nằm sát mép chân nên bị che một phần.
    step5 (1440): ô có «46,5 tỷ» và «Hiểu là: 46.500.000.000 ₫ (46,5 tỷ)». Chân hồ sơ hỏi «Giá đổi +1616% — đổi chứ?», «2,71 tỷ → 46,5 tỷ», hai nút «Thôi» và «Đổi giá». Đúng Q2.
    step6 (390): cùng câu hỏi, cùng giá cũ, giá mới và hai nút, hiện trọn. Nhãn «Hướng» bị mép khối hỏi che một phần vì còn cuộn.
    step7 (1440): bước 3 «Giá trị và mã» của gia-chua-ro.csv. Một câu «8,000» là 8 triệu hay 8 tỷ?», dòng «Cột Giá: áp cho 6 giá, từ 7,800 tới 12,000», nút «8 triệu» và «8 tỷ», mục «Trả lời từng giá», nút «Quay lại» và «Tiếp (7)». Đúng Q3.
    step8 (768): cùng nội dung, năm bước và câu hỏi nằm trọn trong khung, không tràn.
    step9 (390): màn Nạp tệp trên điện thoại chỉ có tiêu đề mẫu, câu «Màn này dùng trên máy tính.» và thanh dưới «Hôm nay / Bảng hàng / Tài khoản»; không chữ nào bị cắt.
  network_observed: n-a (driver)
  output: |
    (1) Không có tệp sha đi kèm ảnh; việc gắn ảnh với commit dựa trên git (A2). 8/9 ảnh giống từng byte bản E7-step của vòng trước; e7-3-390 khác (53627 so với 53629 byte).
    (2) Ở 390, nội dung cuộn bị mép chân dính che một phần (ô chọn ở step2, dòng «Không bắt buộc» ở step4, nhãn «Hướng» ở step6). Đọc là mép vùng cuộn, không phải chữ bị cắt của giá, câu báo hay câu hỏi.
    (3) Câu hỏi cả cột ghi «áp cho 6 giá», không dùng chữ «ô».

- eval: E8
  run_id: minted-gia-chua-ro-don-vi-E8-r2
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-27T15:20:08Z
  output: |
    6 tệp giao diện ngoài bản đồ

    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-gia-chua-ro-don-vi-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-27T15:20:08Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-gia-chua-ro-don-vi-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-12-27T15:20:08Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (đạt cả trên cây đang kiểm lẫn baseline):

- E8: bước chấm khuôn đạt cả trên code cũ, nên nó chỉ giữ chống hồi quy, không chứng minh feature. Người quyết xác nhận đây là chủ ý hoặc yêu cầu viết lại.

### Baseline khong do

- bash _acceptance/gia-chua-ro-don-vi/rang/chay.sh E1: bo qua baseline: tep _acceptance/gia-chua-ro-don-vi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base b5722a0cc99b99997b9ff7ec888709816b31fc7e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/gia-chua-ro-don-vi/rang/chay.sh E2: bo qua baseline: tep _acceptance/gia-chua-ro-don-vi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base b5722a0cc99b99997b9ff7ec888709816b31fc7e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/gia-chua-ro-don-vi/rang/chay.sh E3: bo qua baseline: tep _acceptance/gia-chua-ro-don-vi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base b5722a0cc99b99997b9ff7ec888709816b31fc7e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/gia-chua-ro-don-vi/rang/chay.sh E4: bo qua baseline: tep _acceptance/gia-chua-ro-don-vi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base b5722a0cc99b99997b9ff7ec888709816b31fc7e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/gia-chua-ro-don-vi/rang/chay.sh E5: bo qua baseline: tep _acceptance/gia-chua-ro-don-vi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base b5722a0cc99b99997b9ff7ec888709816b31fc7e — eval moi, chay tren code cu khong phan biet gi
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: không eval nào đỏ. Rà soát còn một finding trong hợp đồng (AC-6, người nạp bỏ trống Đơn vị giá). Trả về sửa.
Round 2: không eval nào đỏ, chấm trên bản có commit sửa c98fec3d5 và bộ ảnh chụp lại ff6edbe53; rà soát vòng này không nêu lại finding AC-6. Còn một finding trong hợp đồng (AC-10, mức vừa, chưa sửa) và ba finding ngoài hợp đồng, xem review-findings.md. Các finding ngoài hợp đồng của round 1 không được mang sang review-findings.md của round này; chúng còn trong run-log.jsonl (round 1). Phần đuôi output của lệnh E3 (dùng chung cho E3 tới E3f) không có dòng may-phu-xuat-xu và lẫn thẻ đánh dấu của bước thu kết quả, báo cáo chỉ giữ dòng mã thoát. Giờ ghi ở verified_at lấy theo mốc run_id của E7, không phải giờ đo riêng của từng lệnh.
