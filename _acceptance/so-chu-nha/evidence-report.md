---
schema_version: 2
feature_slug: so-chu-nha
verdict: REJECT
failed_evals: ["E2","E5","E6"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: af0d0b41efe2c73638b18add981f816c7718dbd1
human_signoff:
---

# Evidence Report: so-chu-nha

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | FAIL |
| E3 | AC-3 | test | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | FAIL |
| E6 | AC-6 | script | FAIL |
| E7 | AC-7 | script | PASS |
| E8 | AC-8 | test | PASS |
| E9 | AC-9 | script | PASS |
| E9U | AC-9 | ui-check | PASS |
| E10 | AC-10 | script | PASS |
| E11 | AC-9 | script | PASS |

Lệnh fail không gắn riêng eval nào: không có. Ba lệnh fail đều gắn đúng eval của nó (E2, E5, E6).

## Evidence

- eval: E1
  run_id: minted-so-chu-nha-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/so-chu-nha/rang/chay.sh
  verified_at: 2026-12-06T15:49:32Z
  output: |
    gac-hydration: 0 canh bao

- eval: E2
  run_id: minted-so-chu-nha-E2-r2
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/so-chu-nha/rang/chay.sh
  verified_at: 2026-12-06T15:49:32Z
  output: |
    Bài chạy xong (1 passed, 3 skipped) nhưng bước dọn cuối của bộ e2e-db báo lỗi:
    Error: the signed-in suite wrote into _acceptance/ (2 files):
    _acceptance/so-chu-nha/evidence/e9u/E9U-dang-ghi-1024.png,
    _acceptance/so-chu-nha/evidence/e9u/E9U-dang-ghi-1440.png
    at canh-ho-so.ts:75 (ketThucCanh, teardown.ts:20)
    1 error was not a part of any test

- eval: E3
  run_id: minted-so-chu-nha-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/so-chu-nha/rang/chay.sh
  verified_at: 2026-12-06T15:49:32Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

- eval: E4
  run_id: minted-so-chu-nha-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/so-chu-nha/rang/chay.sh
  verified_at: 2026-12-06T15:49:32Z
  output: |
    gac-hydration: 0 canh bao

- eval: E5
  run_id: minted-so-chu-nha-E5-r2
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/so-chu-nha/rang/chay.sh
  verified_at: 2026-12-06T15:49:32Z
  output: |
    tests/db/so-chu-nha.db.test.ts: 3 passed, 11 skipped (1 file passed).
    e2e-db «ai thấy số»: ca 1440 passed, ba khổ còn lại bị bỏ qua.
    Cùng lỗi dọn cuối: the signed-in suite wrote into _acceptance/ (2 files):
    E9U-dang-ghi-1024.png và E9U-dang-ghi-1440.png (canh-ho-so.ts:75)
    1 error was not a part of any test

- eval: E6
  run_id: minted-so-chu-nha-E6-r2
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/so-chu-nha/rang/chay.sh
  verified_at: 2026-12-06T15:49:32Z
  output: |
    e2e «gỡ khỏi căn» (mẫu): 2 passed, 2 skipped.
    e2e-db «gỡ khỏi căn»: ca 1440 passed, ba khổ còn lại bị bỏ qua.
    Cùng lỗi dọn cuối: the signed-in suite wrote into _acceptance/ (2 files):
    E9U-dang-ghi-1024.png và E9U-dang-ghi-1440.png (canh-ho-so.ts:75)
    1 error was not a part of any test

- eval: E7
  run_id: minted-so-chu-nha-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/so-chu-nha/rang/chay.sh
  verified_at: 2026-12-06T15:49:32Z
  output: |
    (chạy xong, không có dòng lỗi)

- eval: E8
  run_id: minted-so-chu-nha-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/so-chu-nha/rang/chay.sh
  verified_at: 2026-12-06T15:49:32Z
  output: |
    (chạy xong, không có dòng lỗi)

- eval: E9
  run_id: minted-so-chu-nha-E9-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/so-chu-nha/rang/chay.sh
  verified_at: 2026-12-06T15:49:32Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

- eval: E9U
  run_id: minted-so-chu-nha-E9U-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-06T15:49:32Z
  screenshot: evidence/e9u/E9U-co-chu-nha-360.png
  observed: |
    Đã mở từng khung 360 và 1440 cho sáu trạng thái.
    co-chu-nha-360 và co-chu-nha-1440: ngăn hồ sơ căn 0902 · S1.03 theo thứ tự Căn, Lần chào đang mở, Các lần chào của căn, rồi «CHỦ NHÀ CỦA CĂN» ở cuối. Có nút viền «Ghi chủ nhà» ở đầu phần. Hai dòng "[Tên] Chủ bán 13 · MAU" và "[Tên] Chủ bán 40 · MAU" cùng chữ «Chủ bán» và số che "•••• ••• 013" và "•••• ••• 040". Mỗi dòng có nút «…». Phía dưới không còn gì.
    co-chu-nha-toi-360 và co-chu-nha-toi-1440: bản tối giống bố cục trên, nút «Ghi chủ nhà» vẫn viền, chữ đọc được, không tràn.
    menu-mo-360 và menu-mo-1440: menu nổi từ «…» của dòng 13 có «Hiện số» chữ thường và «Gỡ khỏi căn» chữ đỏ ở dưới cùng, ngăn cách bằng một đường kẻ. Menu che nút «Ghi chủ nhà» và một phần tiêu đề phần.
    so-da-mo-360 và so-da-mo-1440: số dòng 13 hiện "0900 000 013" chữ xanh gạch chân, trông là đường gọi. Dòng 40 vẫn che. «Ghi chủ nhà» vẫn viền (ở 360 nền hơi xám, vẫn có viền).
    hop-go-360: hộp xác nhận «Bạn chắc muốn gỡ khỏi căn?» hiện trong ngăn, có nút xanh đặc «Gỡ khỏi căn» và nút viền «Thôi». Hộp che dòng «Toà» của hồ sơ. Dưới hộp thấy phần Chủ nhà với số 0900 000 013 đã mở và nút viền «Ghi chủ nhà».
    hop-go-1440: hộp thoại giữa màn hình, nền mờ, nút «Thôi» viền và «Gỡ khỏi căn» xanh đặc. Hộp chung của kho nên không chấm. Nền sau hộp là ngăn đã cuộn tới phần Chủ nhà, số 13 đang mở.
    dang-ghi-360: ngăn đã cuộn tới phần cuối, «CHỦ NHÀ CỦA CĂN» có «Thôi» và «Lưu» viền ở hàng dưới tên phần. Dưới là hai dòng chủ nhà và các ô «Tên chủ nhà» (đang focus, viền xanh), «Số chủ nhà», «Vai» = «Chủ bán». Không có chữ bị cắt, không tràn ngang.
    dang-ghi-1440: «Thôi» và «Lưu» viền nằm cùng hàng với tên phần, rồi hai dòng chủ nhà và ba ô nhập, ô «Vai» ở cuối. Không có nút xanh đặc.
    Kết luận: các khung khớp Expected; mọi điểm của câu hỏi trả lời CÓ.
  network_observed: n-a (driver)

- eval: E10
  run_id: minted-so-chu-nha-E10-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/so-chu-nha/rang/chay.sh
  verified_at: 2026-12-06T15:49:32Z
  output: |
    (chạy xong, không có dòng lỗi)

- eval: E11
  run_id: minted-so-chu-nha-E11-r2
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-06T15:49:32Z
  output: |
    10 tệp giao diện ngoài bản đồ

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-so-chu-nha-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-06T15:49:32Z

- cmd: npm run build
  run_id: minted-so-chu-nha-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-06T15:49:32Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-so-chu-nha-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-12-06T15:49:32Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không-phân-biệt (xanh cả trên nhánh lẫn baseline): E11 (lệnh `design-floor-khuon.mjs --kiem`, baseline green). Đây là bước kiểm khuôn thiết kế; xác nhận là regression-guard có chủ ý hay viết lại để khẳng định hành vi mới thì do người quyết.

Nguyên nhân chung của ba eval đỏ: bộ e2e-db ghi hai ảnh E9U-dang-ghi-1024.png và E9U-dang-ghi-1440.png vào `_acceptance/so-chu-nha/evidence/e9u/`, và bước dọn cuối (`canh-ho-so.ts:75`) cấm bộ chạy có đăng nhập ghi vào `_acceptance/`. Các ca kiểm chính của E2, E5, E6 ở khổ 1440 đã qua; lỗi nằm ở bước dọn, không phải ở một assert nghiệp vụ.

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

none — every multi-run eval is uniform

## Iterations

Round 1: E9U bị từ chối (REJECT) ở vòng chấm đầu; đã sửa khung E9U và số chủ nhà đã mở hiện như liên kết gọi.
Round 2: E2, E5, E6 failed — bộ e2e-db ghi hai ảnh E9U-dang-ghi-1024 và E9U-dang-ghi-1440 vào _acceptance/ nên bước dọn cuối báo lỗi; E9U nay đạt. Returned to implementation.
