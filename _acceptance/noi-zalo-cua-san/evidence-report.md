---
schema_version: 2
feature_slug: noi-zalo-cua-san
verdict: REJECT
failed_evals: ["E2","E5"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 7895b80e74f689c24d6ac4e38adfbaf65c4d03de
human_signoff:
---

# Evidence Report: noi-zalo-cua-san

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env


| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | FAIL |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | FAIL |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | PASS |
| E8 | AC-8 | script | PASS |
| E9 | AC-9 | script | PASS |
| E10 | AC-10 | script | PASS |
| E10U | AC-10 | ui-check | PASS |
| E11 | AC-10 | script | PASS |
| E12 | AC-11 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-noi-zalo-cua-san-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/noi-zalo-cua-san/rang/chay.sh
  verified_at: 2026-12-23T06:02:03Z
  output: |
    2 passed (1.1m)
    __EXIT=0

- eval: E2
  run_id: minted-noi-zalo-cua-san-E2-r2
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/noi-zalo-cua-san/rang/chay.sh
  verified_at: 2026-12-23T06:02:03Z
  output: |
    ✘  6 [1440] › _acceptance/noi-zalo-cua-san/rang/pha.pw.ts:370:3 › E2 huỷ khi một trong hai người đóng (1.9m)
    Error: the dev server never served the change
    > 355 |   throw new Error("the dev server never served the change");
    1 failed
    [1440] › _acceptance/noi-zalo-cua-san/rang/pha.pw.ts:370:3 › E2 huỷ khi một trong hai người đóng
    5 passed (4.0m)
    __EXIT=1

- eval: E3
  run_id: minted-noi-zalo-cua-san-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/noi-zalo-cua-san/rang/chay.sh
  verified_at: 2026-12-23T06:02:03Z
  output: |
    2 passed (1.5m)
    __EXIT=0

- eval: E4
  run_id: minted-noi-zalo-cua-san-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/noi-zalo-cua-san/rang/chay.sh
  verified_at: 2026-12-23T06:02:03Z
  output: |
    5 passed (5.0m)
    __EXIT=0

- eval: E5
  run_id: minted-noi-zalo-cua-san-E5-r2
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/noi-zalo-cua-san/rang/chay.sh
  verified_at: 2026-12-23T06:02:03Z
  output: |
    5 passed (2.4m)
    gac-hydration: 0 canh bao
    Running 3 tests using 1 worker
    ✓  1 [1440] › _acceptance/noi-zalo-cua-san/rang/pha.pw.ts:370:3 › E5 giữ tệp chìa khi hết phiên (12.1s)
    ✓  2 [1440] › _acceptance/noi-zalo-cua-san/rang/pha.pw.ts:370:3 › E5 thử lại chìa đã bị từ chối (30.4s)
    ✘  3 [1440] › _acceptance/noi-zalo-cua-san/rang/pha.pw.ts:370:3 › E5 bỏ phép kiểm vai ở App Shell (1.5m)
    Expected substring: "ListAgent is told"
    Received string:    "the dev server never served the change"
    1 failed
    2 passed (2.7m)
    __EXIT=1

- eval: E6
  run_id: minted-noi-zalo-cua-san-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/noi-zalo-cua-san/rang/chay.sh
  verified_at: 2026-12-23T06:02:03Z
  output: |
    4 passed (58.8s)
    __EXIT=0

- eval: E7
  run_id: minted-noi-zalo-cua-san-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/noi-zalo-cua-san/rang/chay.sh
  verified_at: 2026-12-23T06:02:03Z
  output: |
    E7 the narrowing by permission is gone: red with «+   "LA channel read": 1»
    __EXIT=0

- eval: E8
  run_id: minted-noi-zalo-cua-san-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/noi-zalo-cua-san/rang/chay.sh
  verified_at: 2026-12-23T06:02:03Z
  output: |
    3 passed (44.8s)
    __EXIT=0

- eval: E9
  run_id: minted-noi-zalo-cua-san-E9-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/noi-zalo-cua-san/rang/chay.sh
  verified_at: 2026-12-23T06:02:03Z
  output: |
    __EXIT=0

- eval: E10
  run_id: minted-noi-zalo-cua-san-E10-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/noi-zalo-cua-san/rang/chay.sh
  verified_at: 2026-12-23T06:02:03Z
  output: |
    E10 the page is not in the register of screens: red with «company-zalo»
    __EXIT=0

- eval: E10U
  run_id: minted-noi-zalo-cua-san-E10U-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/noi-zalo-cua-san/rang/chay.sh
  verified_at: 2026-12-23T06:02:03Z
  screenshot: evidence/E10U-step1.png
  observed: |
    step1 (empty, ready, expired, lost, lost-service, disconnected ở 1440 sáng): mỗi khung có cột Cài đặt bên trái với mục "Zalo của sàn" được chọn, đường dẫn "Cài đặt > Zalo của sàn", một khung viền ở giữa. empty: nhãn "Chưa nối", nút xanh "Nối Zalo", ba gạch đầu dòng lưu ý. ready: "Đã nối", nút viền "Ngắt", các dòng Tên trên Zalo, Người nối, Tin gần nhất (Chưa có). expired: "Hết phiên", "Zalo đã kết thúc phiên lúc 13:06...", một nút xanh "Quét lại mã". lost: "Mất kết nối", "Đang tự nối lại, không cần quét lại mã", chỉ "Ngắt". lost-service: "Mất kết nối", "Dịch vụ nối Zalo không phản hồi từ 13:02", chỉ "Ngắt". disconnected: "Đã ngắt", người và giờ ngắt, nút "Nối Zalo".
    step2 (sáu khung 1440 tối): cùng nội dung và bố cục, nền tối, chữ và nhãn màu đọc được.
    step3 (sáu khung 360 sáng): đường dẫn Cài đặt, một khung; nút nằm dưới câu trạng thái; các dòng xếp dọc; thanh điều hướng đáy; không tràn ngang. expired-360 có đúng một nút chính "Quét lại mã"; lost-360 và lost-service-360 chỉ có "Ngắt". Huy hiệu "N" của Next dev đè lên mục "Tài khoản" ở thanh đáy: đây là công cụ của bản dev, không phải giao diện sản phẩm.
    step4 (sáu khung 360 tối): giống step3 trên nền tối.
    step5 (loading, waiting, scanned, code-expired, declined, failed ở 1440 sáng): hộp "Quét mã để nối Zalo của sàn" giữa màn, nền phía sau mờ. loading: vòng xoay và "Đang lấy mã từ Zalo…". waiting: mã QR đen trên trắng, "Mã còn dùng được 1 phút 32 giây". scanned: "Đã quét bằng [Tên] Số của sàn. Bấm Đăng nhập...". code-expired, declined, failed: câu tương ứng và nút "Lấy mã mới".
    step6 (sáu khung 1440 tối): cùng nội dung trên hộp tối; waiting-1440-dark giữ ô QR nền trắng.
    step7 (sáu khung 360 sáng): hộp vừa bề ngang, chữ không bị cắt; waiting-360 có QR lớn khoảng 190px trong ô trắng.
    step8 (sáu khung 360 tối): như step7; waiting-360-dark ô QR vẫn trắng, có viền trắng quanh mã.
    step9 (bao-1440, bao-1440-dark): trên màn Hôm nay, dải màu cam ngay dưới thanh trên: "Zalo của sàn hết phiên. Từ 13:07 sản phẩm không nhận được tin Zalo mới.", nút "Quét lại mã" bên phải; nội dung Hôm nay nằm bên dưới, không bị che.
    step10 (bao-360, bao-360-dark): dải cùng chỗ, chữ xuống hai dòng, nút nằm dưới chữ; nội dung bị đẩy xuống, không bị che.
    So với ảnh đã chọn: khác nhỏ là bản thật có thêm cột Cài đặt và tên sàn ở thanh trên, câu đầu của lời báo in đậm, và không có bộ chuyển A/B/C của bản mẫu. Bố cục khung, các dòng, vị trí nút và dải báo khớp.
  network_observed: n-a (driver)

- eval: E11
  run_id: minted-noi-zalo-cua-san-E11-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-23T06:02:03Z
  output: |
    34 tệp giao diện ngoài bản đồ
    __EXIT=0

- eval: E12
  run_id: minted-noi-zalo-cua-san-E12-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/noi-zalo-cua-san/rang/chay.sh
  verified_at: 2026-12-23T06:02:03Z
  output: |
    a file changed since: red with «changed since the trial: services/zalo/src/main.ts»
    __EXIT=0

Bộ test không chạy: eval đỏ E2, E5 (`make check`, `npm run build`, `DATABASE_URL= make e2e`).

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 1 — baseline khong do lai round nay

Eval không phân biệt (xanh cả trên nhánh lẫn trên baseline):

- E11 (`design-floor-khuon.mjs --kiem`): chứng minh bộ đo chạy, không chứng minh tính năng. Cần xác nhận đây là phép giữ hồi quy có chủ ý, hoặc viết lại để khẳng định hành vi mới.

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E5 failed — phép phá «bỏ phép kiểm vai ở App Shell» không làm bài đỏ («the break stayed green»); E12 chưa đo được vì chưa có lần thử Zalo thật của chủ kho. Lượt ấy ghi BLOCKED. Bộ test không chạy.

Round 2: E2, E5 failed — ở cả hai, một bản phá thử dừng với «the dev server never served the change»: E2 «huỷ khi một trong hai người đóng», E5 «bỏ phép kiểm vai ở App Shell». Chiều đỏ của hai ca này chưa được chứng minh. E12 đạt ở vòng này. Bộ test không chạy: eval đỏ E2, E5. Trả về bước làm.
