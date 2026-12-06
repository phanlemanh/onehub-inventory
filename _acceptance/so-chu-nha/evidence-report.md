---
schema_version: 2
feature_slug: so-chu-nha
verdict: REJECT
failed_evals: [E9U]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 962b25fdf0261d1ebd90d8509d659c0cfe8d90a1
human_signoff:
---

# Evidence Report: so-chu-nha

Round 1. Có một lệnh fail không gắn eval nào ngoài eval của nó: ui-check:E9U (kết quả xem ở khối E9U).

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | PASS |
| E8 | AC-8 | test | PASS |
| E9 | AC-9 | script | PASS |
| E9U | AC-9 | ui-check | FAIL |
| E10 | AC-10 | script | PASS |
| E11 | AC-9 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-so-chu-nha-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/so-chu-nha/rang/chay.sh
  verified_at: 2026-12-06T15:08:01Z
  output: |
    gac-hydration: 0 canh bao

- eval: E2
  run_id: minted-so-chu-nha-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/so-chu-nha/rang/chay.sh
  verified_at: 2026-12-06T15:08:01Z
  output: |
    gac-hydration: 0 canh bao

- eval: E3
  run_id: minted-so-chu-nha-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/so-chu-nha/rang/chay.sh
  verified_at: 2026-12-06T15:08:01Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

- eval: E4
  run_id: minted-so-chu-nha-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/so-chu-nha/rang/chay.sh
  verified_at: 2026-12-06T15:08:01Z
  output: |
    gac-hydration: 0 canh bao

- eval: E5
  run_id: minted-so-chu-nha-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/so-chu-nha/rang/chay.sh
  verified_at: 2026-12-06T15:08:01Z
  output: |
    gac-hydration: 0 canh bao

- eval: E6
  run_id: minted-so-chu-nha-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/so-chu-nha/rang/chay.sh
  verified_at: 2026-12-06T15:08:01Z
  output: |
    gac-hydration: 0 canh bao

- eval: E7
  run_id: minted-so-chu-nha-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/so-chu-nha/rang/chay.sh
  verified_at: 2026-12-06T15:08:01Z
  output: |
    (không có dòng tóm tắt)

- eval: E8
  run_id: minted-so-chu-nha-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/so-chu-nha/rang/chay.sh
  verified_at: 2026-12-06T15:08:01Z
  output: |
    (không có dòng tóm tắt)

- eval: E9
  run_id: minted-so-chu-nha-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/so-chu-nha/rang/chay.sh
  verified_at: 2026-12-06T15:08:01Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

- eval: E9U
  run_id: minted-so-chu-nha-E9U-r1
  exit_code: 1
  baseline: n-a
  verifier: không có nguồn
  verified_at: 2026-12-06T15:08:01Z
  screenshot: evidence/e9u/E9U-co-chu-nha-360.png
  observed: |
    Mở mọi khung 360 và 1440, mỗi trạng thái một khung. Phần chủ nhà đứng ngay dưới «Các lần chào của căn · 1», nút «Ghi chủ nhà» viền, số che «•••• ••• 013» và «•••• ••• 040».
    Sau «Hiện số», «0900 000 013» hiện bằng chữ thường, không màu liên kết, không gạch chân, không biểu tượng gọi. Hộp «Bạn chắc muốn gỡ khỏi căn?» có nút đặc màu xanh «Gỡ khỏi căn».
    Không khung nào hiện mục «Lịch sử»: phần bị cắt ở mép dưới khung nhìn, nên nửa «trước Lịch sử» không có bằng chứng.
  network_observed: n-a (driver)
  output: |
    Playwright chạy xong, 4 trên 4 bài đạt ở 360, 414, 1024, 1440; 24 khung lưu ở _acceptance/so-chu-nha/evidence/e9u/.
    Điểm 1 (thứ tự trước Lịch sử): không xác nhận được. Điểm 3 (số mở giống liên kết gọi): chỉ đạt phần đọc được, không có kiểu liên kết. Điểm 5 (không nút đặc trừ cuối hồ sơ): sai, hộp gỡ có nút đặc xanh, thanh cuối hồ sơ không có trong khung nào.
    Điểm 2, 4, 6 đạt. Eval không đạt vì điểm 1, 3 và 5.

- eval: E10
  run_id: minted-so-chu-nha-E10-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/so-chu-nha/rang/chay.sh
  verified_at: 2026-12-06T15:08:01Z
  output: |
    (không có dòng tóm tắt)

- eval: E11
  run_id: minted-so-chu-nha-E11-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-06T15:08:01Z
  output: |
    10 tệp giao diện ngoài bản đồ

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-so-chu-nha-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-06T15:08:01Z

- cmd: npm run build
  run_id: minted-so-chu-nha-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-06T15:08:01Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-so-chu-nha-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-06T15:08:01Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh cả trên bản cũ lẫn bản mới, chứng minh khung chấm chứ không chứng minh tính năng): E11 (bước chấm khuôn thiết kế). Cần viết lại để khẳng định hành vi mới, hoặc xác nhận đây là lưới hồi quy có chủ ý.

Baseline khong do
- bash _acceptance/so-chu-nha/rang/chay.sh E1: bo qua baseline: tep _acceptance/so-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f9998fe882b3af011e4e2dedc13aa69d180088bd — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/so-chu-nha/rang/chay.sh E2: bo qua baseline: tep _acceptance/so-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f9998fe882b3af011e4e2dedc13aa69d180088bd — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/so-chu-nha/rang/chay.sh E3: bo qua baseline: tep _acceptance/so-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f9998fe882b3af011e4e2dedc13aa69d180088bd — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/so-chu-nha/rang/chay.sh E4: bo qua baseline: tep _acceptance/so-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f9998fe882b3af011e4e2dedc13aa69d180088bd — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/so-chu-nha/rang/chay.sh E5: bo qua baseline: tep _acceptance/so-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f9998fe882b3af011e4e2dedc13aa69d180088bd — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/so-chu-nha/rang/chay.sh E6: bo qua baseline: tep _acceptance/so-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f9998fe882b3af011e4e2dedc13aa69d180088bd — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/so-chu-nha/rang/chay.sh E7: bo qua baseline: tep _acceptance/so-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f9998fe882b3af011e4e2dedc13aa69d180088bd — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/so-chu-nha/rang/chay.sh E8: bo qua baseline: tep _acceptance/so-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f9998fe882b3af011e4e2dedc13aa69d180088bd — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/so-chu-nha/rang/chay.sh E9: bo qua baseline: tep _acceptance/so-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f9998fe882b3af011e4e2dedc13aa69d180088bd — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/so-chu-nha/rang/chay.sh E10: bo qua baseline: tep _acceptance/so-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f9998fe882b3af011e4e2dedc13aa69d180088bd — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E9U failed — ảnh chụp cho thấy ba điều không đạt: không có bằng chứng mục «Lịch sử» đứng sau phần chủ nhà, số vừa mở hiện chữ thường không có kiểu liên kết gọi, và hộp xác nhận gỡ có nút đặc màu xanh. Returned to implementation.
