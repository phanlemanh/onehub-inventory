---
schema_version: 2
feature_slug: so-chu-nha
verdict: REJECT
failed_evals: [E1, E2, E4, E5, E6]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 32756e5f4e7a896e2e17dc64ce0b3d832bffad81
human_signoff:
---

# Evidence Report: so-chu-nha

Vòng 3. Năm eval E1, E2, E4, E5, E6 đỏ cùng một nguyên nhân: bộ e2e-db ghi khung E9U vào thư mục _acceptance/ (hồ sơ), và bước dọn cuối của bộ chạy có đăng nhập (canh-ho-so.ts:75) ném lỗi "the signed-in suite wrote into _acceptance/". Các ca kiểm hành vi của từng eval đều xanh ở khổ 1440 (các khổ khác bị bỏ qua theo thiết kế của lệnh), nhưng lệnh thoát khác 0 nên eval đỏ. Lệnh suite make check, npm run build và DATABASE_URL= make e2e xanh.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | FAIL |
| E2 | AC-2 | script | FAIL |
| E3 | AC-3 | test | PASS |
| E4 | AC-4 | script | FAIL |
| E5 | AC-5 | script | FAIL |
| E6 | AC-6 | script | FAIL |
| E7 | AC-7 | script | PASS |
| E8 | AC-8 | test | PASS |
| E9 | AC-9 | script | PASS |
| E9U | AC-9 | ui-check | PASS |
| E10 | AC-10 | script | PASS |
| E11 | AC-9 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-so-chu-nha-E1-r3
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/so-chu-nha/rang/chay.sh
  verified_at: 2026-12-06T16:28:18Z
  output: |
    3 passed (47.6s) tại khổ 1440; 9 ca khổ khác bị bỏ qua theo thiết kế.
    Lỗi ngoài ca kiểm: the signed-in suite wrote into _acceptance/ (1 files): _acceptance/so-chu-nha/evidence/E9U-network.txt
    tại canh-ho-so.ts:75 (ketThucCanh, teardown.ts:20)

- eval: E2
  run_id: minted-so-chu-nha-E2-r3
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/so-chu-nha/rang/chay.sh
  verified_at: 2026-12-06T16:28:18Z
  output: |
    1 passed (41.5s) tại khổ 1440; 3 ca khổ khác bị bỏ qua theo thiết kế.
    Lỗi ngoài ca kiểm: the signed-in suite wrote into _acceptance/ (12 files): các khung E9U-step*.png
    tại canh-ho-so.ts:75

- eval: E3
  run_id: minted-so-chu-nha-E3-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/so-chu-nha/rang/chay.sh
  verified_at: 2026-12-06T16:28:18Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

- eval: E4
  run_id: minted-so-chu-nha-E4-r3
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/so-chu-nha/rang/chay.sh
  verified_at: 2026-12-06T16:28:18Z
  output: |
    e2e trang mẫu: 2 passed; e2e-db: 1 passed (33.2s) tại khổ 1440.
    Lỗi ngoài ca kiểm: the signed-in suite wrote into _acceptance/ (1 files): _acceptance/so-chu-nha/evidence/E9U-network.txt
    tại canh-ho-so.ts:75

- eval: E5
  run_id: minted-so-chu-nha-E5-r3
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/so-chu-nha/rang/chay.sh
  verified_at: 2026-12-06T16:28:18Z
  output: |
    tests/db: 3 passed; e2e-db «ai thấy số» 1 passed (43.8s) tại khổ 1440.
    Lỗi ngoài ca kiểm: the signed-in suite wrote into _acceptance/ (12 files): các khung E9U-step*.png
    tại canh-ho-so.ts:75

- eval: E6
  run_id: minted-so-chu-nha-E6-r3
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/so-chu-nha/rang/chay.sh
  verified_at: 2026-12-06T16:28:18Z
  output: |
    e2e trang mẫu: 2 passed; e2e-db «gỡ khỏi căn» và «tải lại chậm»: 2 passed (50.2s) tại khổ 1440.
    Lỗi ngoài ca kiểm: the signed-in suite wrote into _acceptance/ (13 files): E9U-network.txt và các khung E9U-step*.png
    tại canh-ho-so.ts:75

- eval: E7
  run_id: minted-so-chu-nha-E7-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/so-chu-nha/rang/chay.sh
  verified_at: 2026-12-06T16:28:18Z
  output: |
    lệnh chạy xong, không lỗi

- eval: E8
  run_id: minted-so-chu-nha-E8-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/so-chu-nha/rang/chay.sh
  verified_at: 2026-12-06T16:28:18Z
  output: |
    lệnh chạy xong, không lỗi

- eval: E9
  run_id: minted-so-chu-nha-E9-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/so-chu-nha/rang/chay.sh
  verified_at: 2026-12-06T16:28:18Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

- eval: E9U
  run_id: minted-so-chu-nha-E9U-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-06T16:28:18Z
  screenshot: evidence/E9U-step1.png
  observed: |
    step1 (360): phần "Chủ nhà của căn" đứng cuối hồ sơ, nút "Ghi chủ nhà" viền, hai chủ nhà với số che "•••• ••• 013" và "•••• ••• 040", chữ không bị cắt. step2 đến step4: cùng bố cục ở 1440, nền sáng và tối.
    step5/6: menu "…" có "Hiện số" rồi "Gỡ khỏi căn" chữ đỏ ở cuối. step7/8: "0900 000 013" xanh, gạch chân (liên kết gọi), chủ thứ hai vẫn che.
    step9/10: hộp "Bạn chắc muốn gỡ khỏi căn?" với "Gỡ khỏi căn" nút đặc và "Thôi" viền. step11/12: form ghi với "Thôi", "Lưu" viền, ô "Vai" trong khung, không có gì sau phần chủ nhà.
  network_observed: n-a (driver)

- eval: E10
  run_id: minted-so-chu-nha-E10-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/so-chu-nha/rang/chay.sh
  verified_at: 2026-12-06T16:28:18Z
  output: |
    lệnh chạy xong, không lỗi

- eval: E11
  run_id: minted-so-chu-nha-E11-r3
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-06T16:28:18Z
  output: |
    10 tệp giao diện ngoài bản đồ

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-so-chu-nha-SUITE-make_check-r3
  exit_code: 0
  verified_at: 2026-12-06T16:28:18Z

- cmd: npm run build
  run_id: minted-so-chu-nha-SUITE-build-r3
  exit_code: 0
  verified_at: 2026-12-06T16:28:18Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-so-chu-nha-SUITE-DATABASE_URL_make_e2e-r3
  exit_code: 0
  verified_at: 2026-12-06T16:28:18Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt được (xanh cả trên nhánh lẫn bản gốc, chứng minh khung chạy chứ không phải tính năng): E11 (lệnh chấm khuôn giao diện, tệp thuộc nhóm luoi không lệch).

Baseline không đo:
- bash _acceptance/so-chu-nha/rang/chay.sh E1: bo qua baseline: tep _acceptance/so-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d504e4df4622c24476c368e84348cba4e02bac1b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/so-chu-nha/rang/chay.sh E2: bo qua baseline: tep _acceptance/so-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d504e4df4622c24476c368e84348cba4e02bac1b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/so-chu-nha/rang/chay.sh E3: bo qua baseline: tep _acceptance/so-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d504e4df4622c24476c368e84348cba4e02bac1b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/so-chu-nha/rang/chay.sh E4: bo qua baseline: tep _acceptance/so-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d504e4df4622c24476c368e84348cba4e02bac1b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/so-chu-nha/rang/chay.sh E5: bo qua baseline: tep _acceptance/so-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d504e4df4622c24476c368e84348cba4e02bac1b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/so-chu-nha/rang/chay.sh E6: bo qua baseline: tep _acceptance/so-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d504e4df4622c24476c368e84348cba4e02bac1b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/so-chu-nha/rang/chay.sh E7: bo qua baseline: tep _acceptance/so-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d504e4df4622c24476c368e84348cba4e02bac1b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/so-chu-nha/rang/chay.sh E8: bo qua baseline: tep _acceptance/so-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d504e4df4622c24476c368e84348cba4e02bac1b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/so-chu-nha/rang/chay.sh E9: bo qua baseline: tep _acceptance/so-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d504e4df4622c24476c368e84348cba4e02bac1b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/so-chu-nha/rang/chay.sh E10: bo qua baseline: tep _acceptance/so-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d504e4df4622c24476c368e84348cba4e02bac1b — eval moi, chay tren code cu khong phan biet gi

## Variance

none — mọi eval chạy một lần, không có eval nhiều lần chạy.

## Iterations

Round 1: E9U bị bác — khung E9U chưa đạt (xem commit sửa hiện số và khung cuối hồ sơ).
Round 2: E2, E5, E6 bị bác — trả về triển khai (số mở phải hiện như liên kết gọi, tải lại giữ phần chủ nhà).
Round 3: E1, E2, E4, E5, E6 đỏ — bộ e2e-db ghi khung E9U vào _acceptance/, bước dọn canh-ho-so.ts:75 ném lỗi dù các ca kiểm xanh. Sau vòng 3 chuyển người quyết, verdict REJECT.
