---
schema_version: 2
feature_slug: can-moi-nap-tu-khop
verdict: PENDING-JUDGMENT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: e9ae7360be8f2440be77e1a15ebd6a721647227c
human_signoff:
---

# Evidence Report: can-moi-nap-tu-khop

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

còn 1 mục trong hợp đồng chưa định đoạt — người quyết ở Cổng Bằng chứng

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | PASS |
| E8 | AC-8 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-can-moi-nap-tu-khop-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-moi-nap-tu-khop/rang/chay.sh
  verified_at: 2026-12-23T22:22:36Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E2
  run_id: minted-can-moi-nap-tu-khop-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-moi-nap-tu-khop/rang/chay.sh
  verified_at: 2026-12-23T22:22:36Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E3
  run_id: minted-can-moi-nap-tu-khop-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-moi-nap-tu-khop/rang/chay.sh
  verified_at: 2026-12-23T22:22:36Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E4
  run_id: minted-can-moi-nap-tu-khop-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-moi-nap-tu-khop/rang/chay.sh
  verified_at: 2026-12-23T22:22:36Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E5
  run_id: minted-can-moi-nap-tu-khop-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-moi-nap-tu-khop/rang/chay.sh
  verified_at: 2026-12-23T22:22:36Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E6
  run_id: minted-can-moi-nap-tu-khop-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-moi-nap-tu-khop/rang/chay.sh
  verified_at: 2026-12-23T22:22:36Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E7
  run_id: minted-can-moi-nap-tu-khop-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-moi-nap-tu-khop/rang/chay.sh
  verified_at: 2026-12-23T22:22:36Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E8
  run_id: minted-can-moi-nap-tu-khop-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-moi-nap-tu-khop/rang/chay.sh
  verified_at: 2026-12-23T22:22:36Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-can-moi-nap-tu-khop-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-23T22:22:36Z

- cmd: npm run build
  run_id: minted-can-moi-nap-tu-khop-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-23T22:22:36Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-can-moi-nap-tu-khop-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-23T22:22:36Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — không eval nào được ghi nhận là xanh trên cả HEAD lẫn baseline. Baseline của cả tám eval là n-a (không đo), nên báo cáo này chưa có bằng chứng A/B rằng các eval phân biệt được code cũ với code mới.

Baseline khong do

- bash _acceptance/can-moi-nap-tu-khop/rang/chay.sh E1: bo qua baseline: tep _acceptance/can-moi-nap-tu-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 81435d3cdbb49aa3d9f6dc857b8d7620eddcad53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/can-moi-nap-tu-khop/rang/chay.sh E2: bo qua baseline: tep _acceptance/can-moi-nap-tu-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 81435d3cdbb49aa3d9f6dc857b8d7620eddcad53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/can-moi-nap-tu-khop/rang/chay.sh E3: bo qua baseline: tep _acceptance/can-moi-nap-tu-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 81435d3cdbb49aa3d9f6dc857b8d7620eddcad53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/can-moi-nap-tu-khop/rang/chay.sh E4: bo qua baseline: tep _acceptance/can-moi-nap-tu-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 81435d3cdbb49aa3d9f6dc857b8d7620eddcad53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/can-moi-nap-tu-khop/rang/chay.sh E5: bo qua baseline: tep _acceptance/can-moi-nap-tu-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 81435d3cdbb49aa3d9f6dc857b8d7620eddcad53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/can-moi-nap-tu-khop/rang/chay.sh E6: bo qua baseline: tep _acceptance/can-moi-nap-tu-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 81435d3cdbb49aa3d9f6dc857b8d7620eddcad53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/can-moi-nap-tu-khop/rang/chay.sh E7: bo qua baseline: tep _acceptance/can-moi-nap-tu-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 81435d3cdbb49aa3d9f6dc857b8d7620eddcad53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/can-moi-nap-tu-khop/rang/chay.sh E8: bo qua baseline: tep _acceptance/can-moi-nap-tu-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 81435d3cdbb49aa3d9f6dc857b8d7620eddcad53 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — không eval nào chạy nhiều lần và không eval nào dao động.

## Iterations

Round 1: E1–E8 và ba lệnh suite đều qua trên Mini M6; verdict PENDING-JUDGMENT, chờ người quyết ở Gate 2. Rà soát mã có nêu một điểm trong hợp đồng (AC-3) mà eval không đo tới; xem review-findings.md trước khi ký.
