---
schema_version: 2
feature_slug: ci-db-chia-phan-tren-may
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: d9e7ba47a8e613e7a4ce73cf77a53479d73a82bf
human_signoff:
---

# Evidence Report: ci-db-chia-phan-tren-may

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS (mang từ vòng 2) |
| E2 | AC-2 | script | PASS (mang từ vòng 2) |
| E3 | AC-3 | script | PASS (mang từ vòng 2) |
| E4 | AC-4 | script | PASS (mang từ vòng 2) |
| E5 | AC-5 | script | PASS (mang từ vòng 2) |
| E6 | AC-6 | script | PASS (mang từ vòng 2) |
| E7 | AC-7 | script | PASS |
| E8 | AC-8 | script | PASS |
| E9 | AC-9 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-ci-db-chia-phan-tren-may-E1-r2
  exit_code: 0
  carried_from_round: 2
  verifier: _acceptance/ci-db-chia-phan-tren-may/rang/vitest.sh
  verified_at: 2026-12-14T02:19:47Z
  output: |
    carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E2
  run_id: minted-ci-db-chia-phan-tren-may-E2-r2
  exit_code: 0
  carried_from_round: 2
  verifier: _acceptance/ci-db-chia-phan-tren-may/rang/vitest.sh
  verified_at: 2026-12-14T02:19:47Z
  output: |
    carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E3
  run_id: minted-ci-db-chia-phan-tren-may-E3-r2
  exit_code: 0
  carried_from_round: 2
  verifier: _acceptance/ci-db-chia-phan-tren-may/rang/vitest.sh
  verified_at: 2026-12-14T02:19:47Z
  output: |
    carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E4
  run_id: minted-ci-db-chia-phan-tren-may-E4-r2
  exit_code: 0
  carried_from_round: 2
  verifier: _acceptance/ci-db-chia-phan-tren-may/rang/vitest.sh
  verified_at: 2026-12-14T02:19:47Z
  output: |
    carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E5
  run_id: minted-ci-db-chia-phan-tren-may-E5-r2
  exit_code: 0
  carried_from_round: 2
  verifier: _acceptance/ci-db-chia-phan-tren-may/rang/vitest.sh
  verified_at: 2026-12-14T02:19:47Z
  output: |
    carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E6
  run_id: minted-ci-db-chia-phan-tren-may-E6-r2
  exit_code: 0
  carried_from_round: 2
  verifier: _acceptance/ci-db-chia-phan-tren-may/rang/vitest.sh
  verified_at: 2026-12-14T02:19:47Z
  output: |
    carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E7
  run_id: minted-ci-db-chia-phan-tren-may-E7-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ci-db-chia-phan-tren-may/rang/hai-chieu.sh
  verified_at: 2026-12-14T03:52:28Z
  output: |
    hai-chieu: E7 ok (good run green, every break red with its line)

- eval: E8
  run_id: minted-ci-db-chia-phan-tren-may-E8-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ci-db-chia-phan-tren-may/rang/hai-chieu.sh
  verified_at: 2026-12-14T03:52:28Z
  output: |
    hai-chieu: E8 ok (good run green, every break red with its line)

- eval: E9
  run_id: minted-ci-db-chia-phan-tren-may-E9-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ci-db-chia-phan-tren-may/rang/hai-chieu.sh
  verified_at: 2026-12-14T03:52:28Z
  output: |
    hai-chieu: E9 ok (good run green, every break red with its line)

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-ci-db-chia-phan-tren-may-SUITE-make_check-r3
  exit_code: 0
  verified_at: 2026-12-14T03:52:28Z

- cmd: npm run build
  run_id: minted-ci-db-chia-phan-tren-may-SUITE-build-r3
  exit_code: 0
  verified_at: 2026-12-14T03:52:28Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-ci-db-chia-phan-tren-may-SUITE-DATABASE_URL_make_e2e-r3
  exit_code: 0
  verified_at: 2026-12-14T03:52:28Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — moi eval feature deu red tren baseline (co phan biet)

Baseline khong do
- bash _acceptance/ci-db-chia-phan-tren-may/rang/hai-chieu.sh E7: bo qua baseline: tep _acceptance/ci-db-chia-phan-tren-may/rang/hai-chieu.sh co o cay dang kiem nhung chua co o merge-base 9f3314033b36bfa10812787bb79b7cf71f308bd1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ci-db-chia-phan-tren-may/rang/hai-chieu.sh E8: bo qua baseline: tep _acceptance/ci-db-chia-phan-tren-may/rang/hai-chieu.sh co o cay dang kiem nhung chua co o merge-base 9f3314033b36bfa10812787bb79b7cf71f308bd1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ci-db-chia-phan-tren-may/rang/hai-chieu.sh E9: bo qua baseline: tep _acceptance/ci-db-chia-phan-tren-may/rang/hai-chieu.sh co o cay dang kiem nhung chua co o merge-base 9f3314033b36bfa10812787bb79b7cf71f308bd1 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: ket qua do o commit dee22d7d da duoc dat sang mot ben, do lai o round 2.
Round 2: do lai ca hai luot tai bb4fd7df, PASS; E1-E6 chay o round nay.
Round 3: E7, E8, E9 chay lai tai d9e7ba47 va PASS; E1-E6 carry-forward tu round 2.
