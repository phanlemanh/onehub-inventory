---
schema_version: 2
feature_slug: ten-du-an-can-cho-ra-mat
verdict: PASS
failed_evals: []
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 9e4562d458442b8fb9067706bf0ca1174d7d23bf
human_signoff:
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

## Evidence

- eval: E1
  run_id: minted-ten-du-an-can-cho-ra-mat-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh
  verified_at: 2026-12-20T03:36:27Z
  output: |
    Duration  9.05s (tests 91%, import 5%, transform 4%)
    __EXIT=0

- eval: E2
  run_id: minted-ten-du-an-can-cho-ra-mat-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh
  verified_at: 2026-12-20T03:36:27Z
  output: |
    2 passed (16.4s)
    __EXIT=0

- eval: E3
  run_id: minted-ten-du-an-can-cho-ra-mat-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh
  verified_at: 2026-12-20T03:36:27Z
  output: |
    Duration  8.54s (tests 82%, transform 11%, import 8%)
    __EXIT=0

- eval: E4
  run_id: minted-ten-du-an-can-cho-ra-mat-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh
  verified_at: 2026-12-20T03:36:27Z
  output: |
    __EXIT=0

- eval: E5
  run_id: minted-ten-du-an-can-cho-ra-mat-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh
  verified_at: 2026-12-20T03:36:27Z
  output: |
    Duration  6.25s (tests 84%, import 9%, transform 7%)
    __EXIT=0

- eval: E6
  run_id: minted-ten-du-an-can-cho-ra-mat-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh
  verified_at: 2026-12-20T03:36:27Z
  output: |
    Duration  5.02s (tests 86%, import 10%, transform 4%)
    __EXIT=0

- eval: E7
  run_id: minted-ten-du-an-can-cho-ra-mat-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh
  verified_at: 2026-12-20T03:36:27Z
  output: |
    Duration  223ms (transform 48%, import 35%, tests 13%, worker 3%)
    __EXIT=0

- eval: E8
  run_id: minted-ten-du-an-can-cho-ra-mat-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh
  verified_at: 2026-12-20T03:36:27Z
  output: |
    __EXIT=0

- eval: E9
  run_id: minted-ten-du-an-can-cho-ra-mat-E9-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-20T03:36:27Z
  output: |
    3 tệp giao diện ngoài bản đồ
    __EXIT=0

- eval: E10
  run_id: minted-ten-du-an-can-cho-ra-mat-E10-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh
  verified_at: 2026-12-20T03:36:27Z
  output: |
    cach-ly: 69 ca đạt, vai quy_hang_app, nối bằng quy_hang_login
    __EXIT=0

- eval: E11
  run_id: minted-ten-du-an-can-cho-ra-mat-E11-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh
  verified_at: 2026-12-20T03:36:27Z
  output: |
    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-ten-du-an-can-cho-ra-mat-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-20T03:36:27Z

- cmd: npm run build
  run_id: minted-ten-du-an-can-cho-ra-mat-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-20T03:36:27Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-ten-du-an-can-cho-ra-mat-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-20T03:36:27Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh cả trên mã mới lẫn trên baseline):

- E9 (`config:executors.design.khuon`): xanh trên baseline, nên chỉ là phép chắn hồi quy có chủ ý cho khuôn lưới, không chứng minh tính năng.

Baseline không đo:

- bash _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh E1: bo qua baseline: tep _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base eb6aa942eae17a1934fa26d97c15f3c8f998e6af — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh E2: bo qua baseline: tep _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base eb6aa942eae17a1934fa26d97c15f3c8f998e6af — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh E3: bo qua baseline: tep _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base eb6aa942eae17a1934fa26d97c15f3c8f998e6af — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh E4: bo qua baseline: tep _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base eb6aa942eae17a1934fa26d97c15f3c8f998e6af — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh E5: bo qua baseline: tep _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base eb6aa942eae17a1934fa26d97c15f3c8f998e6af — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh E6: bo qua baseline: tep _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base eb6aa942eae17a1934fa26d97c15f3c8f998e6af — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh E7: bo qua baseline: tep _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base eb6aa942eae17a1934fa26d97c15f3c8f998e6af — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh E8: bo qua baseline: tep _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base eb6aa942eae17a1934fa26d97c15f3c8f998e6af — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh E10: bo qua baseline: tep _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base eb6aa942eae17a1934fa26d97c15f3c8f998e6af — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh E11: bo qua baseline: tep _acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base eb6aa942eae17a1934fa26d97c15f3c8f998e6af — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: mọi eval và lệnh suite đều xanh; không có mục cần người quyết trong hợp đồng.
