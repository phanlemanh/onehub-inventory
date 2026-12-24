---
schema_version: 2
feature_slug: gia-so-tran-dung-don-vi
verdict: PENDING-JUDGMENT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 62611f5aa8af6b460b871a8427aaeba77710d7ac
human_signoff:
---

# Evidence Report: gia-so-tran-dung-don-vi

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

còn 1 mục trong hợp đồng chưa định đoạt — người quyết ở Cổng Bằng chứng

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E1b | AC-2 | test | PASS |
| E1c | AC-3 | test | PASS |
| E1d | AC-4 | test | PASS |
| E1e | AC-5 | test | PASS |
| E1f | AC-6 | test | PASS |
| E2 | AC-7 | test | PASS |
| E3 | AC-7 | script | PASS |
| E4 | AC-8 | test | PASS |
| E5 | AC-9 | test | PASS |
| E5b | AC-10 | test | PASS |
| E6 | AC-9 | ui-check | PASS |
| E7 | AC-9 | script | PASS (mang từ vòng 1) |

## Evidence

- eval: E1
  run_id: minted-gia-so-tran-dung-don-vi-E1-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh
  verified_at: 2026-12-24T16:07:16Z
  output: |
    Duration  4.68s (tests 90%, import 6%, transform 4%)
    __EXIT=0

- eval: E1b
  run_id: minted-gia-so-tran-dung-don-vi-E1b-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh
  verified_at: 2026-12-24T16:07:16Z
  output: |
    Cùng lần chạy với E1.
    Duration  4.68s (tests 90%, import 6%, transform 4%)
    __EXIT=0

- eval: E1c
  run_id: minted-gia-so-tran-dung-don-vi-E1c-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh
  verified_at: 2026-12-24T16:07:16Z
  output: |
    Cùng lần chạy với E1.
    Duration  4.68s (tests 90%, import 6%, transform 4%)
    __EXIT=0

- eval: E1d
  run_id: minted-gia-so-tran-dung-don-vi-E1d-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh
  verified_at: 2026-12-24T16:07:16Z
  output: |
    Cùng lần chạy với E1.
    Duration  4.68s (tests 90%, import 6%, transform 4%)
    __EXIT=0

- eval: E1e
  run_id: minted-gia-so-tran-dung-don-vi-E1e-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh
  verified_at: 2026-12-24T16:07:16Z
  output: |
    Cùng lần chạy với E1.
    Duration  4.68s (tests 90%, import 6%, transform 4%)
    __EXIT=0

- eval: E1f
  run_id: minted-gia-so-tran-dung-don-vi-E1f-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh
  verified_at: 2026-12-24T16:07:16Z
  output: |
    Cùng lần chạy với E1.
    Duration  4.68s (tests 90%, import 6%, transform 4%)
    __EXIT=0

- eval: E2
  run_id: minted-gia-so-tran-dung-don-vi-E2-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh
  verified_at: 2026-12-24T16:07:16Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E3
  run_id: minted-gia-so-tran-dung-don-vi-E3-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-24T16:07:16Z
  output: |
    make check
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E4
  run_id: minted-gia-so-tran-dung-don-vi-E4-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh
  verified_at: 2026-12-24T16:07:16Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E5
  run_id: minted-gia-so-tran-dung-don-vi-E5-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh
  verified_at: 2026-12-24T16:07:16Z
  output: |
    Duration  3.29s (tests 44%, import 28%, transform 14%, environment 14%)
    __EXIT=0

- eval: E5b
  run_id: minted-gia-so-tran-dung-don-vi-E5b-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh
  verified_at: 2026-12-24T16:07:16Z
  output: |
    Cùng lần chạy với E5.
    Duration  3.29s (tests 44%, import 28%, transform 14%, environment 14%)
    __EXIT=0

- eval: E6
  run_id: minted-gia-so-tran-dung-don-vi-E6-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-24T16:07:16Z
  screenshot: evidence/E6-step1.png
  observed: |
    Đã mở bằng Read cả hai ảnh trong evidence/ (e6-1, e6-2) và hai frame chụp lại tại HEAD 62611f5aa.

    E6-step1.png (khổ 1440):
    - Bước «4 Xem trước», tệp gia-nghin-dong.csv 60 dòng. Các thẻ đếm: Giữ nguyên 60, Máy sửa 59, Cần người 61, Chặn 0.
    - Trên bảng có đủ một dòng: «Máy đã nhân 1.000 cho 57 ô giá, từ 4,107 tỷ tới 19,999 tỷ. Sai thì quay lại «Chọn tệp», đổi Đơn vị giá thành «Đồng, viết đủ số».»
    - LK1-1 hiện «4.650.000», dưới là «nhân 1.000: 4,65 tỷ», chữ đậm màu.
    - LK1-3 hiện «650.000», dưới là «đọc là 650 triệu», chữ xám nhạt.
    - LK1-4 «liên hệ» có nền cam nhạt, không có dòng phụ.
    - LK1-5 «4,9 tỷ» không có dòng phụ, không nền.
    - LK1-2 và LK1-6 đến LK1-11 có dòng «nhân 1.000: ...». Dòng LK1-11 nằm ở mép dưới khung nhìn (cuộn dọc).

    E6-step2.png (khổ 768):
    - Cùng nội dung. Dòng tổng xuống thành hai dòng, đủ chữ.
    - Bảng gồm Bỏ dòng, Căn, Giá (nghìn đồng), Diện tích, nằm trọn trong thẻ; không thấy trang bị đẩy rộng.
    - Mọi ô giá và dòng phụ hiện đủ chữ, gồm «nhân 1.000: 12,345 tỷ» và «nhân 1.000: 18,875 tỷ».
    - LK1-1 đến LK1-5 như ở 1440. Dòng LK1-13 chỉ bị mép dưới khung nhìn chia, không phải ô bị cắt chữ.

    Trả lời năm câu:
    1. Có: đọc được số ô (57), khoảng giá (4,107 tỷ tới 19,999 tỷ) và cách sửa.
    2. Có: 4.650.000 thành 4,65 tỷ.
    3. Có: ô đã nhân khác ô đọc thường cả khi không phân biệt màu, vì tiền tố «nhân 1.000:» khác «đọc là» và nét đậm hơn.
    4. Có: ô «Cần người» (liên hệ) có nền tô và không có dòng phụ, khác hai loại kia. Khi bỏ màu, dấu hiệu còn lại là thiếu dòng phụ.
    5. Không: ở 768 không chữ nào của ô giá hay dòng tổng bị cắt, trang không bị đẩy rộng.
  network_observed: n-a (driver)
  output: |
    - E6-step1.png
    - E6-step2.png
    - E6-capture.log

- eval: E7
  run_id: minted-gia-so-tran-dung-don-vi-E7-r1
  exit_code: 0
  verifier: config:executors.design.khuon
  verified_at: 2026-12-24T11:59:18Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-gia-so-tran-dung-don-vi-SUITE-build-r3
  exit_code: 0
  verified_at: 2026-12-24T16:07:16Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-gia-so-tran-dung-don-vi-SUITE-DATABASE_URL_make_e2e-r3
  exit_code: 0
  verified_at: 2026-12-24T16:07:16Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — không eval nào của lượt này đo được là đạt trên cả HEAD lẫn baseline. Các eval chạy lại đều có baseline n-a, nên lượt này không chứng minh được eval nào phân biệt giữa code cũ và code mới. E7 mang sang từ vòng 1, lượt này không chạy lại.

### Baseline khong do

- bash _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh E1: bo qua baseline: tep _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f5540d765aea5644358039ff3fb750ae35395774 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh E2: bo qua baseline: tep _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f5540d765aea5644358039ff3fb750ae35395774 — eval moi, chay tren code cu khong phan biet gi
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu
- bash _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh E4: bo qua baseline: tep _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f5540d765aea5644358039ff3fb750ae35395774 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh E5: bo qua baseline: tep _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f5540d765aea5644358039ff3fb750ae35395774 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: mọi eval máy đạt; verdict PENDING-JUDGMENT; lượt soát có một phát hiện trong hợp đồng (AC-7) mà các eval không đo tới, và năm phát hiện ngoài hợp đồng.
Round 2: mọi eval đạt trên ba41e5a59 (E7 mang sang từ vòng 1); verdict PENDING-JUDGMENT; lượt soát còn một phát hiện mức thấp trong hợp đồng (AC-7) và hai phát hiện mới ngoài hợp đồng.
Round 3: mọi eval đạt trên 62611f5aa (E7 mang sang từ vòng 1); verdict PENDING-JUDGMENT; lượt soát còn một phát hiện mức thấp trong hợp đồng (AC-2, làm tròn trước khi nhân 1.000) và hai phát hiện mới ngoài hợp đồng. Đây là vòng thứ ba, người quyết ở Cổng Bằng chứng; đọc review-findings.md trước khi ký.
