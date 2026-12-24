---
schema_version: 2
feature_slug: gia-so-tran-dung-don-vi
verdict: PENDING-JUDGMENT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 46fd15de86ef12f9d11137d3c85b106d32cffc78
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
| E7 | AC-9 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-gia-so-tran-dung-don-vi-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh
  verified_at: 2026-12-24T11:59:18Z
  output: |
    Duration  5.11s (tests 89%, transform 6%, import 4%)
    __EXIT=0

- eval: E1b
  run_id: minted-gia-so-tran-dung-don-vi-E1b-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh
  verified_at: 2026-12-24T11:59:18Z
  output: |
    Cùng lần chạy với E1.
    Duration  5.11s (tests 89%, transform 6%, import 4%)
    __EXIT=0

- eval: E1c
  run_id: minted-gia-so-tran-dung-don-vi-E1c-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh
  verified_at: 2026-12-24T11:59:18Z
  output: |
    Cùng lần chạy với E1.
    Duration  5.11s (tests 89%, transform 6%, import 4%)
    __EXIT=0

- eval: E1d
  run_id: minted-gia-so-tran-dung-don-vi-E1d-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh
  verified_at: 2026-12-24T11:59:18Z
  output: |
    Cùng lần chạy với E1.
    Duration  5.11s (tests 89%, transform 6%, import 4%)
    __EXIT=0

- eval: E1e
  run_id: minted-gia-so-tran-dung-don-vi-E1e-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh
  verified_at: 2026-12-24T11:59:18Z
  output: |
    Cùng lần chạy với E1.
    Duration  5.11s (tests 89%, transform 6%, import 4%)
    __EXIT=0

- eval: E1f
  run_id: minted-gia-so-tran-dung-don-vi-E1f-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh
  verified_at: 2026-12-24T11:59:18Z
  output: |
    Cùng lần chạy với E1.
    Duration  5.11s (tests 89%, transform 6%, import 4%)
    __EXIT=0

- eval: E2
  run_id: minted-gia-so-tran-dung-don-vi-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh
  verified_at: 2026-12-24T11:59:18Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E3
  run_id: minted-gia-so-tran-dung-don-vi-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: không có nguồn
  verified_at: 2026-12-24T11:59:18Z
  output: |
    make check
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E4
  run_id: minted-gia-so-tran-dung-don-vi-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh
  verified_at: 2026-12-24T11:59:18Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E5
  run_id: minted-gia-so-tran-dung-don-vi-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh
  verified_at: 2026-12-24T11:59:18Z
  output: |
    Duration  3.70s (tests 36%, import 32%, transform 16%, environment 15%)
    __EXIT=0

- eval: E5b
  run_id: minted-gia-so-tran-dung-don-vi-E5b-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh
  verified_at: 2026-12-24T11:59:18Z
  output: |
    Cùng lần chạy với E5.
    Duration  3.70s (tests 36%, import 32%, transform 16%, environment 15%)
    __EXIT=0

- eval: E6
  run_id: minted-gia-so-tran-dung-don-vi-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-24T11:59:18Z
  screenshot: evidence/E6-step1.png
  observed: |
    E6-step1.png (1440x900): màn «Xem trước», tệp gia-nghin-dong.csv · 60 dòng, bước 4/5; nhãn Giữ nguyên 60, Máy sửa 59, Cần người 61, Chặn 0. Trên bảng có dòng «Máy đã nhân 1.000 cho 57 ô giá, từ 4,107 tỷ tới 19,999 tỷ. Sai thì quay lại «Chọn tệp», đổi Đơn vị giá thành «Đồng, viết đủ số».». Cột «Giá (nghìn đồng)»: LK1-1 «4.650.000» có dòng phụ đậm «nhân 1.000: 4,65 tỷ»; LK1-2 «nhân 1.000: 4,657 tỷ»; LK1-3 «650.000» có dòng phụ xám «đọc là 650 triệu»; LK1-4 «liên hệ» nằm trên nền màu cam nhạt, không có dòng phụ; LK1-5 «4,9 tỷ» nền trắng, không dòng phụ; LK1-6 tới LK1-11 đều có «nhân 1.000: …». Dòng LK1-11 bị mép dưới khung nhìn cắt (cuộn dọc).

    E6-step2.png (768x1024): cùng màn, cùng số đếm; dòng tổng xuống thành hai dòng và đọc đủ chữ. Ba cột Căn, Giá (nghìn đồng), Diện tích nằm trọn trong khung thẻ. Mọi ô giá từ LK1-1 tới LK1-12 đọc đủ cả hai dòng, không có dấu ba chấm hay chữ bị cắt ngang. Năm bước đầu trang vẫn đủ chữ. Không thấy trang bị đẩy rộng. Chỉ dòng cuối (LK1-13) bị mép dưới khung nhìn cắt do cuộn dọc.

    Trả lời: (1) có: 57 ô, từ 4,107 tỷ tới 19,999 tỷ, sai thì quay lại «Chọn tệp» đổi đơn vị. (2) có: LK1-1. (3) có: ô đã nhân có chữ «nhân 1.000:» và chữ đậm, ô đọc thường ghi «đọc là» màu xám hoặc không có dòng phụ, nên phân biệt được bằng chữ. (4) có: ô «liên hệ» có nền màu và không có giá đọc. (5) không: không có chữ nào của ô giá hay dòng tổng bị cắt theo chiều ngang, trang không bị đẩy rộng.
  network_observed: n-a (driver)
  output: |
    - «650.000 đọc là 650 triệu» không tính vào 57 ô: tests/e2e/gia-so-tran-dung-don-vi.spec.ts dòng 81-82 cho thấy người nạp đã gõ câu trả lời «650 triệu» ở bước trước.
    - Giá cao nhất 19,999 tỷ không nằm trong phần bảng thấy được trên ảnh; chỉ thấy ở dòng tổng.
    Frame đã lưu: evidence/E6-step1.png, evidence/E6-step2.png

- eval: E7
  run_id: minted-gia-so-tran-dung-don-vi-E7-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-24T11:59:18Z
  output: |
    21 tệp giao diện ngoài bản đồ
    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-gia-so-tran-dung-don-vi-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-24T11:59:18Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-gia-so-tran-dung-don-vi-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-24T11:59:18Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (đạt trên cả HEAD lẫn baseline, chứng minh bộ chạy chứ không phải feature):

- E7 (`R="${CLAUDE_PLUGIN_ROOT:-$(node tools/kit-root.mjs)}" && node "$R/scripts/design-floor-khuon.mjs" --kiem --root .`): viết lại để assert hành vi mới, hoặc xác nhận là lưới hồi quy có chủ ý.

### Baseline khong do

- bash _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh E1: bo qua baseline: tep _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base a53ce54479df59e219a221b29b79fcd869382c2e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh E2: bo qua baseline: tep _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base a53ce54479df59e219a221b29b79fcd869382c2e — eval moi, chay tren code cu khong phan biet gi
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu
- bash _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh E4: bo qua baseline: tep _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base a53ce54479df59e219a221b29b79fcd869382c2e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh E5: bo qua baseline: tep _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base a53ce54479df59e219a221b29b79fcd869382c2e — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: mọi eval máy đạt; verdict PENDING-JUDGMENT. Lượt soát còn một phát hiện trong hợp đồng (AC-7) mà các eval không đo tới, và năm phát hiện ngoài hợp đồng; người đọc review-findings.md trước khi ký.
