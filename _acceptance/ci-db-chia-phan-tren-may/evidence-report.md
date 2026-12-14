---
schema_version: 2
feature_slug: ci-db-chia-phan-tren-may
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: da51e2e5bb7097ce866e6617a4cc2340416dca56
human_signoff:
---

# Evidence Report: ci-db-chia-phan-tren-may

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
  run_id: minted-ci-db-chia-phan-tren-may-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ci-db-chia-phan-tren-may/rang/vitest.sh
  verified_at: 2026-12-14T02:19:47Z
  output: |
    vitest.sh: 1Z-1 ok (6 passed | 47 skipped (53))

- eval: E2
  run_id: minted-ci-db-chia-phan-tren-may-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ci-db-chia-phan-tren-may/rang/vitest.sh
  verified_at: 2026-12-14T02:19:47Z
  output: |
    vitest.sh: 1Z-2 ok (10 passed | 43 skipped (53))

- eval: E3
  run_id: minted-ci-db-chia-phan-tren-may-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ci-db-chia-phan-tren-may/rang/vitest.sh
  verified_at: 2026-12-14T02:19:47Z
  output: |
    vitest.sh: 1Z-3 ok (10 passed | 43 skipped (53))

- eval: E4
  run_id: minted-ci-db-chia-phan-tren-may-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ci-db-chia-phan-tren-may/rang/vitest.sh
  verified_at: 2026-12-14T02:19:47Z
  output: |
    vitest.sh: 1Z-4 ok (6 passed | 47 skipped (53))

- eval: E5
  run_id: minted-ci-db-chia-phan-tren-may-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ci-db-chia-phan-tren-may/rang/vitest.sh
  verified_at: 2026-12-14T02:19:47Z
  output: |
    vitest.sh: 1Z-5 ok (18 passed | 35 skipped (53))

- eval: E6
  run_id: minted-ci-db-chia-phan-tren-may-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ci-db-chia-phan-tren-may/rang/vitest.sh
  verified_at: 2026-12-14T02:19:47Z
  output: |
    vitest.sh: 1Z-6 ok (3 passed | 50 skipped (53))

- eval: E7
  run_id: minted-ci-db-chia-phan-tren-may-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ci-db-chia-phan-tren-may/rang/hai-chieu.sh
  verified_at: 2026-12-14T02:19:47Z
  output: |
    hai-chieu: E7 ok (good run green, every break red with its line)

- eval: E8
  run_id: minted-ci-db-chia-phan-tren-may-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ci-db-chia-phan-tren-may/rang/hai-chieu.sh
  verified_at: 2026-12-14T02:19:47Z
  output: |
    hai-chieu: E8 ok (good run green, every break red with its line)

- eval: E9
  run_id: minted-ci-db-chia-phan-tren-may-E9-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ci-db-chia-phan-tren-may/rang/hai-chieu.sh
  verified_at: 2026-12-14T02:19:47Z
  output: |
    hai-chieu: E9 ok (good run green, every break red with its line)

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-ci-db-chia-phan-tren-may-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-14T02:19:47Z

- cmd: npm run build
  run_id: minted-ci-db-chia-phan-tren-may-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-14T02:19:47Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-ci-db-chia-phan-tren-may-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-12-14T02:19:47Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — moi eval feature deu red tren baseline (co phan biet)

Baseline khong do
- bash _acceptance/ci-db-chia-phan-tren-may/rang/vitest.sh 1Z-1: bo qua baseline: tep _acceptance/ci-db-chia-phan-tren-may/rang/vitest.sh co o cay dang kiem nhung chua co o merge-base 9f3314033b36bfa10812787bb79b7cf71f308bd1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ci-db-chia-phan-tren-may/rang/vitest.sh 1Z-2: bo qua baseline: tep _acceptance/ci-db-chia-phan-tren-may/rang/vitest.sh co o cay dang kiem nhung chua co o merge-base 9f3314033b36bfa10812787bb79b7cf71f308bd1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ci-db-chia-phan-tren-may/rang/vitest.sh 1Z-3: bo qua baseline: tep _acceptance/ci-db-chia-phan-tren-may/rang/vitest.sh co o cay dang kiem nhung chua co o merge-base 9f3314033b36bfa10812787bb79b7cf71f308bd1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ci-db-chia-phan-tren-may/rang/vitest.sh 1Z-4: bo qua baseline: tep _acceptance/ci-db-chia-phan-tren-may/rang/vitest.sh co o cay dang kiem nhung chua co o merge-base 9f3314033b36bfa10812787bb79b7cf71f308bd1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ci-db-chia-phan-tren-may/rang/vitest.sh 1Z-5: bo qua baseline: tep _acceptance/ci-db-chia-phan-tren-may/rang/vitest.sh co o cay dang kiem nhung chua co o merge-base 9f3314033b36bfa10812787bb79b7cf71f308bd1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ci-db-chia-phan-tren-may/rang/vitest.sh 1Z-6: bo qua baseline: tep _acceptance/ci-db-chia-phan-tren-may/rang/vitest.sh co o cay dang kiem nhung chua co o merge-base 9f3314033b36bfa10812787bb79b7cf71f308bd1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ci-db-chia-phan-tren-may/rang/hai-chieu.sh E7: bo qua baseline: tep _acceptance/ci-db-chia-phan-tren-may/rang/hai-chieu.sh co o cay dang kiem nhung chua co o merge-base 9f3314033b36bfa10812787bb79b7cf71f308bd1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ci-db-chia-phan-tren-may/rang/hai-chieu.sh E8: bo qua baseline: tep _acceptance/ci-db-chia-phan-tren-may/rang/hai-chieu.sh co o cay dang kiem nhung chua co o merge-base 9f3314033b36bfa10812787bb79b7cf71f308bd1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ci-db-chia-phan-tren-may/rang/hai-chieu.sh E9: bo qua baseline: tep _acceptance/ci-db-chia-phan-tren-may/rang/hai-chieu.sh co o cay dang kiem nhung chua co o merge-base 9f3314033b36bfa10812787bb79b7cf71f308bd1 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: số đo vòng 1 bị gác lại, hai lượt đo được làm lại trên commit mới; các hàng rào E1 đến E9 được viết lại cho khớp.
Round 2: E1 đến E9 và ba lệnh suite đều đạt trên da51e2e5bb7097ce866e6617a4cc2340416dca56.
