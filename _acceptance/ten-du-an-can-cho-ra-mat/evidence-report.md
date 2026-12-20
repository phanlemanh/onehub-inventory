---
schema_version: 2
feature_slug: ten-du-an-can-cho-ra-mat
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 5a9fa75567dde2bdb7c440066429197d88076cf9
human_signoff: Manh Phan 2026-12-20
---

# Evidence Report: ten-du-an-can-cho-ra-mat

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-1 | script | PASS |
| E3 | AC-2 | test | PASS |
| E4 | AC-3 | test | PASS |
| E5 | AC-4 | test | PASS |
| E6 | AC-5 | test | PASS |
| E7 | AC-6 | test | PASS |
| E8 | AC-7 | test | PASS |
| E9 | AC-1 | script | PASS |
| E10 | AC-4 | test | PASS |
| E11 | AC-1 | test | PASS |
| E12 | AC-3 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-ten-du-an-can-cho-ra-mat-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh
  verified_at: 2026-12-20T06:32:31Z
  output: |
    Duration  20.21s (tests 82%, transform 12%, import 6%)

- eval: E2
  run_id: minted-ten-du-an-can-cho-ra-mat-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh
  verified_at: 2026-12-20T06:32:31Z
  output: |
    2 passed (17.6s)

- eval: E3
  run_id: minted-ten-du-an-can-cho-ra-mat-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh
  verified_at: 2026-12-20T06:32:31Z
  output: |
    Duration  19.36s (tests 83%, transform 11%, import 6%)

- eval: E4
  run_id: minted-ten-du-an-can-cho-ra-mat-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh
  verified_at: 2026-12-20T06:32:31Z
  output: |
    (lệnh không in dòng tóm tắt; kết thúc thành công)

- eval: E5
  run_id: minted-ten-du-an-can-cho-ra-mat-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh
  verified_at: 2026-12-20T06:32:31Z
  output: |
    Duration  9.85s (tests 83%, transform 8%, import 6%)

- eval: E6
  run_id: minted-ten-du-an-can-cho-ra-mat-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh
  verified_at: 2026-12-20T06:32:31Z
  output: |
    Duration  8.74s (tests 84%, transform 9%, import 7%)

- eval: E7
  run_id: minted-ten-du-an-can-cho-ra-mat-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh
  verified_at: 2026-12-20T06:32:31Z
  output: |
    Duration  307ms (transform 61%, import 31%, tests 5%, worker 3%)

- eval: E8
  run_id: minted-ten-du-an-can-cho-ra-mat-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh
  verified_at: 2026-12-20T06:32:31Z
  output: |
    (lệnh không in dòng tóm tắt; kết thúc thành công)

- eval: E9
  run_id: minted-ten-du-an-can-cho-ra-mat-E9-r2
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-20T06:32:31Z
  output: |
    4 tệp giao diện ngoài bản đồ

- eval: E10
  run_id: minted-ten-du-an-can-cho-ra-mat-E10-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh
  verified_at: 2026-12-20T06:32:31Z
  output: |
    cach-ly: 69 ca đạt, vai quy_hang_app, nối bằng quy_hang_login

- eval: E11
  run_id: minted-ten-du-an-can-cho-ra-mat-E11-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh
  verified_at: 2026-12-20T06:32:31Z
  output: |
    (lệnh không in dòng tóm tắt; kết thúc thành công)

- eval: E12
  run_id: minted-ten-du-an-can-cho-ra-mat-E12-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh
  verified_at: 2026-12-20T06:32:31Z
  output: |
    1 passed (29.3s)

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-ten-du-an-can-cho-ra-mat-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-20T06:32:31Z

- cmd: npm run build
  run_id: minted-ten-du-an-can-cho-ra-mat-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-20T06:32:31Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-ten-du-an-can-cho-ra-mat-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-12-20T06:32:31Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh cả trên mã hiện tại lẫn baseline; chứng minh khung đo chứ không chứng minh tính năng):

- E9 (`R="${CLAUDE_PLUGIN_ROOT:-$(node tools/kit-root.mjs)}" && node "$R/scripts/design-floor-khuon.mjs" --kiem --root .`): xanh cả hai phía. Nên ghim thêm dấu hiệu dương (ví dụ tệp lưới có mặt trong danh sách đã chấm) hoặc xác nhận đây là regression-guard có chủ ý.

Baseline không đo:

- bash _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh E1: bo qua baseline: tep _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 8b421ff077f54742ecc122a4b9cd05bff366f27f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh E2: bo qua baseline: tep _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 8b421ff077f54742ecc122a4b9cd05bff366f27f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh E3: bo qua baseline: tep _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 8b421ff077f54742ecc122a4b9cd05bff366f27f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh E4: bo qua baseline: tep _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 8b421ff077f54742ecc122a4b9cd05bff366f27f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh E5: bo qua baseline: tep _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 8b421ff077f54742ecc122a4b9cd05bff366f27f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh E6: bo qua baseline: tep _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 8b421ff077f54742ecc122a4b9cd05bff366f27f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh E7: bo qua baseline: tep _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 8b421ff077f54742ecc122a4b9cd05bff366f27f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh E8: bo qua baseline: tep _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 8b421ff077f54742ecc122a4b9cd05bff366f27f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh E10: bo qua baseline: tep _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 8b421ff077f54742ecc122a4b9cd05bff366f27f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh E11: bo qua baseline: tep _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 8b421ff077f54742ecc122a4b9cd05bff366f27f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh E12: bo qua baseline: tep _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 8b421ff077f54742ecc122a4b9cd05bff366f27f — eval moi, chay tren code cu khong phan biet gi

## Variance

none — mọi eval chạy một lần, xác định, không có eval nhiều lần chạy.

## Iterations

Round 1: lượt chấm 1 nêu các mục lệch sổ thiết kế (xem review-findings.md); commit 5a9fa755 dời chỗ khai độ dài đọc và đổi 20 thành 18, giữ cột «Về tay» trong khung.
Round 2: tất cả 12 eval và 3 lệnh suite xanh trên 5a9fa75567dde2bdb7c440066429197d88076cf9; verdict PASS.
