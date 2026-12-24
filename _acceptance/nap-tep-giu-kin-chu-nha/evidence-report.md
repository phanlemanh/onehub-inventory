---
schema_version: 2
feature_slug: nap-tep-giu-kin-chu-nha
verdict: REJECT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 2ca71057dd56b71aae359ade35bf87e0ce4cbd9d
human_signoff:
---

# Evidence Report: nap-tep-giu-kin-chu-nha

Chín phép đo và ba lệnh suite đều xanh. Vòng này vẫn bị trả lại vì bước soát tìm thấy một lỗi mức cao nằm trong hợp đồng (AC-1) mà các phép đo không bắt được: tiêu đề chủ nhà viết dính với một số chữ vẫn thành trường riêng của sàn. Chi tiết ở `review-findings.md`, mục «Trong hợp đồng».

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-4 | test | PASS |
| E5 | AC-5 | test | PASS |
| E6 | AC-6 | test | PASS |
| E7 | AC-7 | test | PASS |
| E8 | AC-7 | test | PASS |
| E9 | AC-8 | test | PASS |

## Evidence

- eval: E1
  run_id: minted-nap-tep-giu-kin-chu-nha-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh
  verified_at: 2026-12-24T17:07:44Z
  output: |
    E1: 4/4 new cases passed

- eval: E2
  run_id: E2-88790
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh
  verified_at: 2026-12-24T17:07:44Z
  output: |
    E2: 3/3 new cases passed

- eval: E3
  run_id: minted-nap-tep-giu-kin-chu-nha-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh
  verified_at: 2026-12-24T17:07:44Z
  output: |
    E3: 2/2 new cases passed

- eval: E4
  run_id: minted-nap-tep-giu-kin-chu-nha-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh
  verified_at: 2026-12-24T17:07:44Z
  output: |
    E4: 3/3 earlier cases passed in tests/nhap-tep-ghep-cot-dap-an.test.ts

- eval: E5
  run_id: minted-nap-tep-giu-kin-chu-nha-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh
  verified_at: 2026-12-24T17:07:44Z
  output: |
    E5: 4/4 new cases passed

- eval: E6
  run_id: minted-nap-tep-giu-kin-chu-nha-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh
  verified_at: 2026-12-24T17:07:44Z
  output: |
    E6: 3/3 new cases passed

- eval: E7
  run_id: minted-nap-tep-giu-kin-chu-nha-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh
  verified_at: 2026-12-24T17:07:44Z
  output: |
    E7: 2/2 new cases passed

- eval: E8
  run_id: E8-88107
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh
  verified_at: 2026-12-24T17:07:44Z
  output: |
    E8: 5/5 new cases passed

- eval: E9
  run_id: minted-nap-tep-giu-kin-chu-nha-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh
  verified_at: 2026-12-24T17:07:44Z
  output: |
    E9: 8/8 earlier cases passed in tests/nap-tep-ai-ro-ri.test.ts

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-nap-tep-giu-kin-chu-nha-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-24T17:07:44Z

- cmd: npm run build
  run_id: minted-nap-tep-giu-kin-chu-nha-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-24T17:07:44Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-nap-tep-giu-kin-chu-nha-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-24T17:07:44Z

## Known limits

Các giới hạn đã khai của hàng nằm ở `_acceptance/nap-tep-giu-kin-chu-nha/gioi-han.md`.

## Ngoài hợp đồng

Có 6 mục ngoài hợp đồng chờ người quyết ở Gate 2, ghi ở `review-findings.md`.

## Analyst

none — không có eval nào được ghi nhận xanh trên cả HEAD lẫn baseline. Baseline không đo được ở cả chín eval, nên vòng này cũng chưa chứng minh được eval nào đỏ trên code cũ.

### Baseline khong do

- bash _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh E1: bo qua baseline: tep _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f5540d765aea5644358039ff3fb750ae35395774 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh E2: bo qua baseline: tep _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f5540d765aea5644358039ff3fb750ae35395774 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh E3: bo qua baseline: tep _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f5540d765aea5644358039ff3fb750ae35395774 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh E4: bo qua baseline: tep _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f5540d765aea5644358039ff3fb750ae35395774 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh E5: bo qua baseline: tep _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f5540d765aea5644358039ff3fb750ae35395774 — eval moi, chay tren code cu khong phan biet gi
- DB_LANE=${DB_LANE:-c} DB_PORT=${DB_PORT:-5581} bash _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh E6: bo qua baseline: tep _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f5540d765aea5644358039ff3fb750ae35395774 — eval moi, chay tren code cu khong phan biet gi
- DB_LANE=${DB_LANE:-c} DB_PORT=${DB_PORT:-5581} bash _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh E7: bo qua baseline: tep _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f5540d765aea5644358039ff3fb750ae35395774 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh E8: bo qua baseline: tep _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f5540d765aea5644358039ff3fb750ae35395774 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh E9: bo qua baseline: tep _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f5540d765aea5644358039ff3fb750ae35395774 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — không eval nào chạy nhiều lần.

## Iterations

Round 1: chín eval và ba lệnh suite đều xanh; REJECT vì một lỗi mức cao trong hợp đồng (AC-1) do bước soát tìm ra — tiêu đề chủ nhà viết dính với chữ mở đầu bằng nguyên âm hay chữ không phải âm tiết Việt không bị bỏ. Returned to implementation.
