---
schema_version: 2
feature_slug: nhan-can-va-doi-nguoi-giu
verdict: REJECT
failed_evals: ["E15"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: aba19216d29689c79f05ad199b3adf4a9aee2cf0
human_signoff:
---

# Evidence Report: nhan-can-va-doi-nguoi-giu

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

Round 3. Nội dung này thay trọn báo cáo các round cũ; lịch sử nằm ở mục Iterations.

Bộ test không chạy: eval đỏ E15 (lệnh suite `make check` và `npm run build` bị bỏ qua vòng này).

Lệnh fail không gắn eval nào: không có. Lệnh fail duy nhất là `bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E15`, và nó gắn với E15.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-1 | script | PASS |
| E3 | AC-2 | script | PASS |
| E4 | AC-2 | script | PASS |
| E5 | AC-3 | script | PASS |
| E6 | AC-3 | script | PASS |
| E7 | AC-4 | script | PASS |
| E8 | AC-5 | script | PASS |
| E9 | AC-5 | script | PASS |
| E10 | AC-6 | script | PASS |
| E11 | AC-1 | script | PASS |
| E12 | AC-5 | script | PASS |
| E13 | AC-5 | script | PASS |
| E14 | AC-1 | script | PASS |
| E15 | AC-5 | script | FAIL |
| E16 | AC-1 | ui-check | PASS |
| E17 | AC-3 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-nhan-can-va-doi-nguoi-giu-E1-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T05:07:19Z
  output: |
    dem-ca: 1 ca đạt ở tests/db/nhan-can-doi-nguoi-giu-pha.db.test.ts

- eval: E2
  run_id: r3-l2-1-20261220050719
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T05:07:19Z
  output: |
    dem-ca: 1 ca trình duyệt đạt

- eval: E3
  run_id: minted-nhan-can-va-doi-nguoi-giu-E3-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T05:07:19Z
  output: |
    dem-ca: 1 ca đạt ở tests/db/nhan-can-doi-nguoi-giu-pha.db.test.ts

- eval: E4
  run_id: minted-nhan-can-va-doi-nguoi-giu-E4-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T05:07:19Z
  output: |
    dem-ca: 2 ca trình duyệt đạt

- eval: E5
  run_id: minted-nhan-can-va-doi-nguoi-giu-E5-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T05:07:19Z
  output: |
    dem-ca: 1 ca đạt ở tests/db/nhan-can-doi-nguoi-giu-pha.db.test.ts

- eval: E6
  run_id: minted-nhan-can-va-doi-nguoi-giu-E6-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T05:07:19Z
  output: |
    dem-ca: 4 ca trình duyệt đạt

- eval: E7
  run_id: minted-nhan-can-va-doi-nguoi-giu-E7-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T05:07:19Z
  output: |
    dem-ca: 1 ca đạt ở tests/db/nhan-can-doi-nguoi-giu.db.test.ts

- eval: E8
  run_id: minted-nhan-can-va-doi-nguoi-giu-E8-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T05:07:19Z
  output: |
    dem-ca: 2 ca đạt ở tests/db/nhan-can-doi-nguoi-giu-pha.db.test.ts

- eval: E9
  run_id: minted-nhan-can-va-doi-nguoi-giu-E9-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T05:07:19Z
  output: |
    dem-ca: 1 ca trình duyệt đạt

- eval: E10
  run_id: minted-nhan-can-va-doi-nguoi-giu-E10-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T05:07:19Z
  output: |
    dem-ca: 1 ca trình duyệt đạt

- eval: E11
  run_id: minted-nhan-can-va-doi-nguoi-giu-E11-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T05:07:19Z
  output: |
    proof-gate: mọi màn đang mở đã chứng minh đúng lối

- eval: E12
  run_id: minted-nhan-can-va-doi-nguoi-giu-E12-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T05:07:19Z
  output: |
    dem-ca: 4 ca đạt ở tests/product-invariants.test.ts

- eval: E13
  run_id: minted-nhan-can-va-doi-nguoi-giu-E13-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T05:07:19Z
  output: |
    dem-ca: 7 ca đạt ở tests/db/khoa-ban-giao-pha.db.test.ts

- eval: E14
  run_id: minted-nhan-can-va-doi-nguoi-giu-E14-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.e2e
  verified_at: 2026-12-20T05:07:19Z
  output: |
    may-phu-xuat-xu: Mini M6 phu

- eval: E15
  run_id: dem-ca-Qb9X2B
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T05:07:19Z
  output: |
    Test Files  1 failed | 60 passed (61)
    Tests  1 failed | 930 passed (931)
    FAIL tests/db/cach-ly-hai-luot.db.test.ts > tu-choi-co-so-dang-dung (E4) > a scratch database another session uses is refused within 20 s and that session lives on
    AssertionError: expected [ Array(1) ] to deeply equal []
    Received: "tu-choi-co-so-dang-dung: thiếu lời từ chối"
    khoa-cach-ly: nhả khoá (pid 54920, mã 1)

- eval: E16
  run_id: 20261220050719
  exit_code: 0
  baseline: n-a
  verifier: ui-check:E16
  verified_at: 2026-12-20T05:07:19Z
  screenshot: evidence/E16-step2-360-light-truoc.png
  observed: |
    Mở từng khung đã lưu. Trước khi nhận: đáy hồ sơ có đúng một nút chính «Nhận căn» (biểu tượng bàn tay), không có dòng phụ. Sau khi nhận: có thông báo «Đã nhận căn S1.01-1603.», đáy chỉ còn «Ghi cuộc gọi» và «Nhận căn» biến mất.
    Hộp đổi người giữ ở 360 và 1440, sáng và tối: tiêu đề «Đổi người giữ S1.01-1603», ô chọn có "[Tên] P (đang giữ)" đánh dấu, có mục «Chưa ai giữ», hai nút «Đổi người giữ» và «Thôi» không bị cắt. Lệch so với bước: ở 360 hộp là bảng nổi giữa màn hình, không phải ngăn kéo sát đáy và không có nền mờ; người quyết cần xem lệch này có đáng kể không.
  network_observed: n-a (driver)

- eval: E17
  run_id: minted-nhan-can-va-doi-nguoi-giu-E17-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-20T05:07:19Z
  output: |
    6 tệp giao diện ngoài bản đồ

## Known limits

## Ngoài hợp đồng

## Analyst

carried tự round 2 — baseline không đo lại round này (evals.yaml không đổi từ lần đo baseline cuối).

Eval không phân biệt (xanh cả trên HEAD lẫn baseline, chứng minh bộ đo chứ không phải tính năng; nên viết lại để assert hành vi mới hoặc xác nhận là regression-guard có chủ ý): E17 (lệnh `design-floor-khuon.mjs --kiem`).

## Variance

none — every multi-run eval is uniform

## Iterations

Round 3: E15 đỏ — một ca duy nhất trong tests/db/cach-ly-hai-luot.db.test.ts (tu-choi-co-so-dang-dung) không thấy lời từ chối; 930 ca còn lại xanh. Trả về triển khai. Lịch sử round 1 và 2 không nằm trong đầu vào của bước soạn này; xem các báo cáo round cũ.
