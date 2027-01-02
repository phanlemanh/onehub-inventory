---
schema_version: 2
feature_slug: nap-tep-ten-cot-kieu-la
verdict: PENDING-JUDGMENT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 69409b55645f24df5df0e4862d9fbc15084c14b7
human_signoff:
---

# Evidence Report: nap-tep-ten-cot-kieu-la

còn 4 mục trong hợp đồng chưa định đoạt — người quyết ở Cổng Bằng chứng

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-4 | test | PASS |
| E5 | AC-5 | test | PASS |

## Evidence

- eval: E1
  run_id: minted-nap-tep-ten-cot-kieu-la-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ten-cot-kieu-la/rang/chay.sh
  verified_at: 2027-01-02T03:10:55Z
  output: |
    E1: 7/7 breaks red

    __EXIT=0

- eval: E2
  run_id: minted-nap-tep-ten-cot-kieu-la-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ten-cot-kieu-la/rang/chay.sh
  verified_at: 2027-01-02T03:10:55Z
  output: |
    E2: 2/2 breaks red

    __EXIT=0

- eval: E3
  run_id: E3-xanh-77813
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ten-cot-kieu-la/rang/chay.sh
  verified_at: 2027-01-02T03:10:55Z
  output: |
    E3: signed tests, 15 files: 2188/2188 cases passed

    __EXIT=0

- eval: E4
  run_id: minted-nap-tep-ten-cot-kieu-la-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ten-cot-kieu-la/rang/chay.sh
  verified_at: 2027-01-02T03:10:55Z
  output: |
    __EXIT=0

- eval: E5
  run_id: minted-nap-tep-ten-cot-kieu-la-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ten-cot-kieu-la/rang/chay.sh
  verified_at: 2027-01-02T03:10:55Z
  output: |
    E5: 2/2 breaks red

    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-nap-tep-ten-cot-kieu-la-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2027-01-02T03:10:55Z

- cmd: npm run build
  run_id: minted-nap-tep-ten-cot-kieu-la-SUITE-build-r1
  exit_code: 0
  verified_at: 2027-01-02T03:10:55Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-nap-tep-ten-cot-kieu-la-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2027-01-02T03:10:55Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — không eval nào được ghi nhận là xanh trên cả nhánh lẫn baseline. Baseline của cả năm eval không đo được (n-a), nên cũng chưa eval nào được chứng minh là red trên code cũ.

Baseline khong do:

- bash _acceptance/nap-tep-ten-cot-kieu-la/rang/chay.sh E1: bo qua baseline: tep _acceptance/nap-tep-ten-cot-kieu-la/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 0a23539c9d34e2b6cc4e78fffdfe2e4286b45d0e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ten-cot-kieu-la/rang/chay.sh E2: bo qua baseline: tep _acceptance/nap-tep-ten-cot-kieu-la/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 0a23539c9d34e2b6cc4e78fffdfe2e4286b45d0e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ten-cot-kieu-la/rang/chay.sh E3: bo qua baseline: tep _acceptance/nap-tep-ten-cot-kieu-la/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 0a23539c9d34e2b6cc4e78fffdfe2e4286b45d0e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ten-cot-kieu-la/rang/chay.sh E4: bo qua baseline: tep _acceptance/nap-tep-ten-cot-kieu-la/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 0a23539c9d34e2b6cc4e78fffdfe2e4286b45d0e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ten-cot-kieu-la/rang/chay.sh E5: bo qua baseline: tep _acceptance/nap-tep-ten-cot-kieu-la/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 0a23539c9d34e2b6cc4e78fffdfe2e4286b45d0e — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: năm eval máy và ba lệnh suite đều đạt; verdict PENDING-JUDGMENT. Review còn nêu lỗi trong và ngoài hợp đồng, đọc review-findings.md trước khi ký.
