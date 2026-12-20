---
schema_version: 2
feature_slug: nhan-can-va-doi-nguoi-giu
verdict: REJECT
failed_evals: ["E15"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 8a0956488abb3cf7215294c10819238d845acebe
human_signoff:
---

# Evidence Report: nhan-can-va-doi-nguoi-giu

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

Round 2. Nội dung thay toàn bộ round cũ; lịch sử round nằm ở mục Iterations.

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

Lệnh fail không gắn eval: không có. Lệnh fail duy nhất là `bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E15`, đã gắn với eval E15.

Bộ test không chạy: eval đỏ E15 (các lệnh `make check` và `npm run build` không chạy ở round này).

## Evidence

- eval: E1
  run_id: minted-nhan-can-va-doi-nguoi-giu-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-19T12:31:46Z
  output: |
    dem-ca: 1 ca đạt ở tests/db/nhan-can-doi-nguoi-giu-pha.db.test.ts

- eval: E2
  run_id: minted-nhan-can-va-doi-nguoi-giu-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-19T12:31:46Z
  output: |
    gac-hydration: 0 canh bao

- eval: E3
  run_id: minted-nhan-can-va-doi-nguoi-giu-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-19T12:31:46Z
  output: |
    dem-ca: 1 ca đạt ở tests/db/nhan-can-doi-nguoi-giu-pha.db.test.ts

- eval: E4
  run_id: minted-nhan-can-va-doi-nguoi-giu-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-19T12:31:46Z
  output: |
    gac-hydration: 0 canh bao

- eval: E5
  run_id: minted-nhan-can-va-doi-nguoi-giu-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-19T12:31:46Z
  output: |
    dem-ca: 1 ca đạt ở tests/db/nhan-can-doi-nguoi-giu-pha.db.test.ts

- eval: E6
  run_id: minted-nhan-can-va-doi-nguoi-giu-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-19T12:31:46Z
  output: |
    gac-hydration: 0 canh bao

- eval: E7
  run_id: minted-nhan-can-va-doi-nguoi-giu-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-19T12:31:46Z
  output: |
    dem-ca: 1 ca đạt ở tests/db/nhan-can-doi-nguoi-giu.db.test.ts

- eval: E8
  run_id: minted-nhan-can-va-doi-nguoi-giu-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-19T12:31:46Z
  output: |
    dem-ca: 2 ca đạt ở tests/db/nhan-can-doi-nguoi-giu-pha.db.test.ts

- eval: E9
  run_id: b6kfo3fsi
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-19T12:31:46Z
  output: |
    gac-hydration: 0 canh bao

- eval: E10
  run_id: minted-nhan-can-va-doi-nguoi-giu-E10-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-19T12:31:46Z
  output: |
    gac-hydration: 0 canh bao

- eval: E11
  run_id: minted-nhan-can-va-doi-nguoi-giu-E11-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-19T12:31:46Z
  output: |
    proof-gate: mọi màn đang mở đã chứng minh đúng lối

- eval: E12
  run_id: minted-nhan-can-va-doi-nguoi-giu-E12-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-19T12:31:46Z
  output: |
    dem-ca: 4 ca đạt ở tests/product-invariants.test.ts

- eval: E13
  run_id: dem-ca-QQMt8Y
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-19T12:31:46Z
  output: |
    dem-ca: 7 ca đạt ở tests/db/khoa-ban-giao-pha.db.test.ts

- eval: E14
  run_id: r2-l14-1-20261219123146
  exit_code: 0
  baseline: red
  verifier: config:executors.script.e2e
  verified_at: 2026-12-19T12:31:46Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

- eval: E15
  run_id: r2-l15-1-20261219123146
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-19T12:31:46Z
  output: |
    FAIL  tests/db/cach-ly.db.test.ts > isolation runner names every broken break file (E9b) > control: an unchanged copy passes with 69 cases
    Error: Test timed out in 300000ms.
    Test Files  1 failed | 59 passed (60)
    Tests  1 failed | 924 passed (925)
    Duration  2748.37s (tests 100%)

- eval: E16
  run_id: 20261219123146
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-19T12:31:46Z
  screenshot: evidence/E16-step2-truoc-nhan-1440-sang.png
  observed: |
    Đã mở 12 trong 32 khung bằng Read; 20 khung còn lại được phủ bằng log assert và kiểm hình học, không xem bằng mắt.
    - step2-truoc-nhan-1440-sang: hồ sơ S1.01-1603 "Đang bán", đáy có đúng một nút lớn xanh "Nhận căn", không nút nào khác. Khớp "một nút chính".
    - step2-truoc-nhan-360-toi: chế độ tối ở 360, đáy một nút xanh nhạt "Nhận căn" rộng hết đáy. Khớp.
    - step3-thong-bao-360-sang và step3-thong-bao-1440-toi: sau khi bấm, đáy thành "Ghi cuộc gọi" có biểu tượng điện thoại; thông báo "Đã nhận căn S1.01-1603." nằm trên đáy, không che. Khớp.
    - step4-hop-360-sang, step4-hop-crop-360-toi, step4-hop-1440-toi: hộp "Đổi người giữ S1.02-0801" có ô "Đầu chủ" = "[Tên] P (đang giữ)", nút "Đổi người giữ" và "Thôi" đều thấy đủ, không bị che; ở 360 hộp là thẻ nổi giữa màn hình (y 280-521 trên 800), không dính đáy.
    - step4-danh-sach-360-toi và step4-danh-sach-1440-sang: danh sách có [Tên] 01 đến 07, "[Tên] P (đang giữ)" có dấu tích, "[Tên] Q" và "Chưa ai giữ"; không bị cắt.
    Không thấy mâu thuẫn với expected. Ghi chú ngoài E16: ở 360 tiêu đề đầu trang bị cắt thành "S1.01-1...".
    Phán đoán cần người xác nhận: expected ghi "(360: ngăn dưới đáy)" cho hộp đổi người giữ nhưng ở 360 hộp là thẻ nổi; máy đọc dòng ngoặc là nơi chụp, các điểm còn lại (đọc được, ô chọn và hai nút không bị che) đều đạt nên tính PASS.
  network_observed: n-a (driver)

- eval: E17
  run_id: minted-nhan-can-va-doi-nguoi-giu-E17-r2
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-19T12:31:46Z
  output: |
    6 tệp giao diện ngoài bản đồ

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh ở cả code mới lẫn baseline, chứng minh harness chứ không phải feature):
- E17 (`R="${CLAUDE_PLUGIN_ROOT:-$(node tools/kit-root.mjs)}" && node "$R/scripts/design-floor-khuon.mjs" --kiem --root .`): baseline green. Cần viết lại để assert hành vi mới hoặc xác nhận là regression-guard có chủ ý.

Baseline không đo:
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E1: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 535e52d6ef11242056202e176fef2f6d0ca42a8b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E2: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 535e52d6ef11242056202e176fef2f6d0ca42a8b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E3: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 535e52d6ef11242056202e176fef2f6d0ca42a8b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E4: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 535e52d6ef11242056202e176fef2f6d0ca42a8b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E5: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 535e52d6ef11242056202e176fef2f6d0ca42a8b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E6: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 535e52d6ef11242056202e176fef2f6d0ca42a8b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E7: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 535e52d6ef11242056202e176fef2f6d0ca42a8b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E8: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 535e52d6ef11242056202e176fef2f6d0ca42a8b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E9: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 535e52d6ef11242056202e176fef2f6d0ca42a8b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E10: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 535e52d6ef11242056202e176fef2f6d0ca42a8b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E11: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 535e52d6ef11242056202e176fef2f6d0ca42a8b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E12: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 535e52d6ef11242056202e176fef2f6d0ca42a8b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E13: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 535e52d6ef11242056202e176fef2f6d0ca42a8b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E15: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 535e52d6ef11242056202e176fef2f6d0ca42a8b — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 2: E15 failed — bước kiểm trọn tests/db và tests/e2e-db: 924 trên 925 ca đạt, ca đối chứng "an unchanged copy passes with 69 cases" của tests/db/cach-ly.db.test.ts (E9b) quá hạn 300000ms; cả bộ chạy 2748 giây. Trả về bước triển khai để xử lý hạn chờ của ca đó hoặc chạy lại với hạn dài hơn nếu đó là do tải máy. Round 1: xem lịch sử round cũ.
