---
schema_version: 2
feature_slug: nap-tep-ai-gia-tri
verdict: REJECT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 7cc8e39fa5746329cddeaa50c161b76fd89f6638
human_signoff:
---

# Evidence Report: nap-tep-ai-gia-tri

Sáu eval máy và ba lệnh suite đều qua. Verdict REJECT của vòng này (workflow tính sẵn) không đến từ eval đỏ, nên `failed_evals` rỗng. Các lỗi review đã xếp vào hợp đồng (AC-1, AC-4) nằm ở `review-findings.md`, mục «Trong hợp đồng». Cột Verdict dưới đây chỉ là kết quả chạy eval. Riêng E1 qua nhưng theo review thì không đo vế «dán nhiều dòng» của AC-1.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-4 | test | PASS |
| E5 | AC-5 | test | PASS |
| E6 | AC-6 | test | PASS |

## Evidence

- eval: E1
  run_id: minted-nap-tep-ai-gia-tri-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-gia-tri/rang/chay.sh
  verified_at: 2026-12-23T09:18:06Z
  output: |
    Duration  452ms (import 57%, transform 27%, tests 15%, worker 1%)

    __EXIT=0

- eval: E2
  run_id: minted-nap-tep-ai-gia-tri-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-gia-tri/rang/chay.sh
  verified_at: 2026-12-23T09:18:06Z
  output: |
    Duration  8.43s (tests 97%, import 2%, transform 1%)

    __EXIT=0

- eval: E3
  run_id: minted-nap-tep-ai-gia-tri-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-gia-tri/rang/chay.sh
  verified_at: 2026-12-23T09:18:06Z
  output: |
    băm ghim ở 7d37d3381f5cfeb58c7b6a96b6721aeeb3ff222e: đúng cả

    __EXIT=0

- eval: E4
  run_id: minted-nap-tep-ai-gia-tri-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-gia-tri/rang/chay.sh
  verified_at: 2026-12-23T09:18:06Z
  output: |
    Duration  284ms (import 60%, transform 24%, tests 15%, worker 1%)

    __EXIT=0

- eval: E5
  run_id: minted-nap-tep-ai-gia-tri-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-gia-tri/rang/chay.sh
  verified_at: 2026-12-23T09:18:06Z
  output: |
    Duration  4.21s (tests 94%, import 4%, transform 2%)

    __EXIT=0

- eval: E6
  run_id: minted-nap-tep-ai-gia-tri-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-gia-tri/rang/chay.sh
  verified_at: 2026-12-23T09:18:06Z
  output: |
    48 passed (4.5m)

    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-nap-tep-ai-gia-tri-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-23T09:18:06Z

- cmd: npm run build
  run_id: minted-nap-tep-ai-gia-tri-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-23T09:18:06Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-nap-tep-ai-gia-tri-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-23T09:18:06Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — không eval nào được ghi nhận là xanh ở cả nhánh lẫn baseline. Baseline của cả sáu eval là n-a (không đo), nên điều này chưa chứng minh được eval nào phân biệt code mới với code cũ.

### Baseline không đo

- bash _acceptance/nap-tep-ai-gia-tri/rang/chay.sh E1: bo qua baseline: tep _acceptance/nap-tep-ai-gia-tri/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 7d37d3381f5cfeb58c7b6a96b6721aeeb3ff222e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ai-gia-tri/rang/chay.sh E2: bo qua baseline: tep _acceptance/nap-tep-ai-gia-tri/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 7d37d3381f5cfeb58c7b6a96b6721aeeb3ff222e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ai-gia-tri/rang/chay.sh E3: bo qua baseline: tep _acceptance/nap-tep-ai-gia-tri/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 7d37d3381f5cfeb58c7b6a96b6721aeeb3ff222e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ai-gia-tri/rang/chay.sh E4: bo qua baseline: tep _acceptance/nap-tep-ai-gia-tri/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 7d37d3381f5cfeb58c7b6a96b6721aeeb3ff222e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ai-gia-tri/rang/chay.sh E5: bo qua baseline: tep _acceptance/nap-tep-ai-gia-tri/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 7d37d3381f5cfeb58c7b6a96b6721aeeb3ff222e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ai-gia-tri/rang/chay.sh E6: bo qua baseline: tep _acceptance/nap-tep-ai-gia-tri/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 7d37d3381f5cfeb58c7b6a96b6721aeeb3ff222e — eval moi, chay tren code cu khong phan biet gi

## Variance

none — không eval nào chạy nhiều lần cho kết quả lẫn lộn.

## Iterations

Round 1: cả sáu eval và ba lệnh suite qua; REJECT, `failed_evals` rỗng. Các mục trong hợp đồng (AC-1: đường dán nhiều dòng không được đo; AC-4: ô hướng có «N» và ô «constructor») ghi ở review-findings.md.
