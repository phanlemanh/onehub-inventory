---
schema_version: 2
feature_slug: ci-e2e-db-muoi-lam-phan
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 01d3d664182ee0c6a7d7d96624f54f8cc7ff4ab2
human_signoff: Phan Le Manh 2026-12-30
---

# Evidence Report: ci-e2e-db-muoi-lam-phan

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
| E9 | AC-9 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-ci-e2e-db-muoi-lam-phan-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ci-e2e-db-muoi-lam-phan/rang/vitest.sh
  verified_at: 2026-12-30T13:03:14Z
  output: |
    vitest.sh: ML-1 ok (tests/ci-db.test.ts: 25 passed | 37 skipped (62), exit 0)

- eval: E2
  run_id: minted-ci-e2e-db-muoi-lam-phan-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ci-e2e-db-muoi-lam-phan/rang/vitest.sh
  verified_at: 2026-12-30T13:03:14Z
  output: |
    vitest.sh: ML-2 ok (tests/ci-db.test.ts: 13 passed | 49 skipped (62), exit 0; tests/ci-yml-patch.test.ts: 5 passed | 109 skipped (114), exit 0)

- eval: E3
  run_id: minted-ci-e2e-db-muoi-lam-phan-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ci-e2e-db-muoi-lam-phan/rang/vitest.sh
  verified_at: 2026-12-30T13:03:14Z
  output: |
    vitest.sh: ML-3 ok (tests/ci-yml-patch.test.ts: 11 passed | 103 skipped (114), exit 0)

- eval: E4
  run_id: minted-ci-e2e-db-muoi-lam-phan-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ci-e2e-db-muoi-lam-phan/rang/vitest.sh
  verified_at: 2026-12-30T13:03:14Z
  output: |
    vitest.sh: ML-4 ok (tests/dem-giao-nhan.test.ts: 40 passed | 13 skipped (53), exit 0; tests/bai-do.test.ts: 15 passed | 8 skipped (23), exit 0)

- eval: E5
  run_id: minted-ci-e2e-db-muoi-lam-phan-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ci-e2e-db-muoi-lam-phan/rang/vitest.sh
  verified_at: 2026-12-30T13:03:14Z
  output: |
    vitest.sh: ML-5 ok (tests/dem-giao-nhan.test.ts: 21 passed | 32 skipped (53), exit 0)

- eval: E6
  run_id: minted-ci-e2e-db-muoi-lam-phan-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ci-e2e-db-muoi-lam-phan/rang/vitest.sh
  verified_at: 2026-12-30T13:03:14Z
  output: |
    vitest.sh: ML-6 ok (tests/ci-db.test.ts: 2 passed | 60 skipped (62), exit 0)

- eval: E7
  run_id: minted-ci-e2e-db-muoi-lam-phan-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ci-e2e-db-muoi-lam-phan/rang/vitest.sh
  verified_at: 2026-12-30T13:03:14Z
  output: |
    vitest.sh: ML-7 ok (tests/ci-db-chia-phan.test.ts: 14 passed | 53 skipped (67), exit 0)

- eval: E8
  run_id: 52733034419
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ci-e2e-db-muoi-lam-phan/rang/luot-ci.mjs
  verified_at: 2026-12-30T13:03:14Z
  output: |
    luot-ci: ok

- eval: E9
  run_id: minted-ci-e2e-db-muoi-lam-phan-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ci-e2e-db-muoi-lam-phan/rang/khong-noi.mjs
  verified_at: 2026-12-30T13:03:14Z
  output: |
    khong-noi: ok, 42 files changed, nothing loosened

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-ci-e2e-db-muoi-lam-phan-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-30T13:03:14Z

- cmd: npm run build
  run_id: minted-ci-e2e-db-muoi-lam-phan-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-30T13:03:14Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-ci-e2e-db-muoi-lam-phan-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-30T13:03:14Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — không eval nào được ghi nhận là xanh trên cả hai phía. Baseline không đo được cho eval nào, nên vòng này không chứng minh bằng A/B rằng eval nào phân biệt được mã cũ với mã mới.

Baseline khong do

- bash _acceptance/ci-e2e-db-muoi-lam-phan/rang/vitest.sh ML-1: bo qua baseline: tep _acceptance/ci-e2e-db-muoi-lam-phan/rang/vitest.sh co o cay dang kiem nhung chua co o merge-base 8e9aad7ff6c36623b6247aa8a3fc647f60d45c6b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ci-e2e-db-muoi-lam-phan/rang/vitest.sh ML-2: bo qua baseline: tep _acceptance/ci-e2e-db-muoi-lam-phan/rang/vitest.sh co o cay dang kiem nhung chua co o merge-base 8e9aad7ff6c36623b6247aa8a3fc647f60d45c6b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ci-e2e-db-muoi-lam-phan/rang/vitest.sh ML-3: bo qua baseline: tep _acceptance/ci-e2e-db-muoi-lam-phan/rang/vitest.sh co o cay dang kiem nhung chua co o merge-base 8e9aad7ff6c36623b6247aa8a3fc647f60d45c6b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ci-e2e-db-muoi-lam-phan/rang/vitest.sh ML-4: bo qua baseline: tep _acceptance/ci-e2e-db-muoi-lam-phan/rang/vitest.sh co o cay dang kiem nhung chua co o merge-base 8e9aad7ff6c36623b6247aa8a3fc647f60d45c6b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ci-e2e-db-muoi-lam-phan/rang/vitest.sh ML-5: bo qua baseline: tep _acceptance/ci-e2e-db-muoi-lam-phan/rang/vitest.sh co o cay dang kiem nhung chua co o merge-base 8e9aad7ff6c36623b6247aa8a3fc647f60d45c6b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ci-e2e-db-muoi-lam-phan/rang/vitest.sh ML-6: bo qua baseline: tep _acceptance/ci-e2e-db-muoi-lam-phan/rang/vitest.sh co o cay dang kiem nhung chua co o merge-base 8e9aad7ff6c36623b6247aa8a3fc647f60d45c6b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ci-e2e-db-muoi-lam-phan/rang/vitest.sh ML-7: bo qua baseline: tep _acceptance/ci-e2e-db-muoi-lam-phan/rang/vitest.sh co o cay dang kiem nhung chua co o merge-base 8e9aad7ff6c36623b6247aa8a3fc647f60d45c6b — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/ci-e2e-db-muoi-lam-phan/rang/luot-ci.mjs: bo qua baseline: tep _acceptance/ci-e2e-db-muoi-lam-phan/rang/luot-ci.mjs co o cay dang kiem nhung chua co o merge-base 8e9aad7ff6c36623b6247aa8a3fc647f60d45c6b — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/ci-e2e-db-muoi-lam-phan/rang/khong-noi.mjs: bo qua baseline: tep _acceptance/ci-e2e-db-muoi-lam-phan/rang/khong-noi.mjs co o cay dang kiem nhung chua co o merge-base 8e9aad7ff6c36623b6247aa8a3fc647f60d45c6b — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E1 tới E9 và ba lệnh suite (make check, npm run build, make e2e) đều đạt.
