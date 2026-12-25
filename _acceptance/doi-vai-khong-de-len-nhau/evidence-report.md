---
schema_version: 2
feature_slug: doi-vai-khong-de-len-nhau
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 15c87ecbc92e723d0361693698001f50ddb63705
human_signoff:
---

# Evidence Report: doi-vai-khong-de-len-nhau

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | PASS |
| E8 | AC-2 | ui-check | PASS |

## Evidence

- eval: E1
  run_id: E1-47591
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/doi-vai-khong-de-len-nhau/rang/chay.sh
  verified_at: 2026-12-25T22:09:06Z
  output: |
    E1: 1 cases passed in tests/db/doi-vai-khong-de.db.test.ts
    __EXIT=0

- eval: E2
  run_id: minted-doi-vai-khong-de-len-nhau-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/doi-vai-khong-de-len-nhau/rang/chay.sh
  verified_at: 2026-12-25T22:09:06Z
  output: |
    E2: 12/12 browser cases passed
    __EXIT=0

- eval: E3
  run_id: E3-74187
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/doi-vai-khong-de-len-nhau/rang/chay.sh
  verified_at: 2026-12-25T22:09:06Z
  output: |
    E3: 1 cases passed in tests/db/doi-vai-khong-de.db.test.ts
    __EXIT=0

- eval: E4
  run_id: minted-doi-vai-khong-de-len-nhau-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/doi-vai-khong-de-len-nhau/rang/chay.sh
  verified_at: 2026-12-25T22:09:06Z
  output: |
    E4: 1 cases passed in src/modules/identity/members-http.test.ts
    __EXIT=0

- eval: E5
  run_id: E5-85361
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/doi-vai-khong-de-len-nhau/rang/chay.sh
  verified_at: 2026-12-25T22:09:06Z
  output: |
    E5: 1 cases passed in src/modules/identity/members-http.test.ts
    __EXIT=0

- eval: E6
  run_id: E6-90071
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/doi-vai-khong-de-len-nhau/rang/chay.sh
  verified_at: 2026-12-25T22:09:06Z
  output: |
    E6: 22 cases passed in tests/db/nhat-ky-quan-tri.db.test.ts
    __EXIT=0

- eval: E7
  run_id: minted-doi-vai-khong-de-len-nhau-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/doi-vai-khong-de-len-nhau/rang/chay.sh
  verified_at: 2026-12-25T22:09:06Z
  output: |
    E7: 3 cases passed in tests/doi-vai-mot-cho-goi.test.ts
    __EXIT=0

- eval: E8
  run_id: minted-doi-vai-khong-de-len-nhau-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-25T22:09:06Z
  screenshot: evidence/E8-step1.png
  observed: |
    E8-step1.png (360x800, sáng): hộp «Đổi vai» còn mở; bốn ô xếp dọc, chỉ «Đầu chủ» được tích, «Đầu khách», «Trưởng nhóm», «Quản trị sàn» trống; ngay dưới các ô là câu đỏ «Vai của người này vừa được người khác đổi. Các ô trên là vai mới; bạn chọn lại rồi lưu.» (2 dòng); nút «Lưu», «Thôi»; tiêu đề, mô tả, câu báo và nút đều hiện trọn, không bị cắt.
    E8-step2.png (360x800, tối): cùng bố cục và cùng trạng thái ô (chỉ «Đầu chủ»); câu báo đỏ nhạt trên nền tối đọc rõ, đủ 2 dòng; không chữ nào bị cắt.
    E8-step3.png (1440x900, sáng): hộp giữa màn, ô xếp 2 cột, chỉ «Đầu chủ» được tích; câu báo nằm ngay dưới lưới ô, đủ chữ, đọc rõ; nút «Thôi», «Lưu»; phía sau (mờ) dòng [Tên] R hiện «Đầu chủ».
    E8-step4.png (1440x900, tối): như step3 ở nền tối; chỉ «Đầu chủ» được tích; câu báo đọc rõ, không bị cắt.
    Cả bốn khung: các ô chọn có viền quầng đỏ (kiểu báo lỗi); huy hiệu «N» của Next dev ở góc dưới, không che hộp.
  network_observed: n-a (driver)
  output: |
    Giới hạn: không có nhật ký của lượt chụp, nên dòng «vai mới (...)» mà lượt chạy in ra KHÔNG được đọc trực tiếp. Bộ vai mới lấy từ tests/e2e-db/doi-vai-khong-de.spec.ts: trước khi chụp, bài khẳng định vai lưu trong Postgres = ["ListAgent"] (= «Đầu chủ») và các ô chọn khớp bộ đó.
    Khung đã lưu (.acceptance-runs/doi-vai-khong-de-len-nhau/s4-ui/20261225220906/): E8-step1.png (360 sáng), E8-step2.png (360 tối), E8-step3.png (1440 sáng), E8-step4.png (1440 tối).

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-doi-vai-khong-de-len-nhau-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-25T22:09:06Z

- cmd: npm run build
  run_id: minted-doi-vai-khong-de-len-nhau-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-25T22:09:06Z

- cmd: DATABASE_URL= make e2e
  run_id: r1-l10-1-20261225220906
  exit_code: 0
  verified_at: 2026-12-25T22:09:06Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — không eval nào được ghi là xanh trên cả hai phía. Baseline của cả tám eval là n-a (không đo), nên vòng này không có bằng chứng đỏ trên code cũ cho eval nào.

Giá trị verified_at trong các khối trên là mốc của vòng chấm, lấy từ mã vòng 20261225220906, không phải giờ riêng của từng lệnh.

Baseline khong do:

- DB_LANE=${DB_LANE:-c} DB_PORT=${DB_PORT:-5581} bash _acceptance/doi-vai-khong-de-len-nhau/rang/chay.sh E1: bo qua baseline: tep _acceptance/doi-vai-khong-de-len-nhau/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9796466ff4d15a91659b57c9bf2a41ba2c12492e — eval moi, chay tren code cu khong phan biet gi
- DB_LANE=${DB_LANE:-c} DB_PORT=${DB_PORT:-5581} bash _acceptance/doi-vai-khong-de-len-nhau/rang/chay.sh E2: bo qua baseline: tep _acceptance/doi-vai-khong-de-len-nhau/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9796466ff4d15a91659b57c9bf2a41ba2c12492e — eval moi, chay tren code cu khong phan biet gi
- DB_LANE=${DB_LANE:-c} DB_PORT=${DB_PORT:-5581} bash _acceptance/doi-vai-khong-de-len-nhau/rang/chay.sh E3: bo qua baseline: tep _acceptance/doi-vai-khong-de-len-nhau/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9796466ff4d15a91659b57c9bf2a41ba2c12492e — eval moi, chay tren code cu khong phan biet gi
- DB_LANE=${DB_LANE:-c} DB_PORT=${DB_PORT:-5581} bash _acceptance/doi-vai-khong-de-len-nhau/rang/chay.sh E4: bo qua baseline: tep _acceptance/doi-vai-khong-de-len-nhau/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9796466ff4d15a91659b57c9bf2a41ba2c12492e — eval moi, chay tren code cu khong phan biet gi
- DB_LANE=${DB_LANE:-c} DB_PORT=${DB_PORT:-5581} bash _acceptance/doi-vai-khong-de-len-nhau/rang/chay.sh E5: bo qua baseline: tep _acceptance/doi-vai-khong-de-len-nhau/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9796466ff4d15a91659b57c9bf2a41ba2c12492e — eval moi, chay tren code cu khong phan biet gi
- DB_LANE=${DB_LANE:-c} DB_PORT=${DB_PORT:-5581} bash _acceptance/doi-vai-khong-de-len-nhau/rang/chay.sh E6: bo qua baseline: tep _acceptance/doi-vai-khong-de-len-nhau/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9796466ff4d15a91659b57c9bf2a41ba2c12492e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/doi-vai-khong-de-len-nhau/rang/chay.sh E7: bo qua baseline: tep _acceptance/doi-vai-khong-de-len-nhau/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9796466ff4d15a91659b57c9bf2a41ba2c12492e — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E1–E8 đều đạt; ba lệnh suite (make check, npm run build, make e2e) đều đạt.
