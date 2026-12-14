---
schema_version: 2
feature_slug: cach-ly-don-nhan-dai
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: e1bd841240560db8be7a317f822ce532423ccd5c
human_signoff:
---

# Evidence Report: cach-ly-don-nhan-dai

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-cach-ly-don-nhan-dai-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cach-ly-don-nhan-dai/rang/chay.sh
  verified_at: 2026-12-14T15:17:17Z
  output: |
    chay.sh E1: đạt

- eval: E2
  run_id: minted-cach-ly-don-nhan-dai-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cach-ly-don-nhan-dai/rang/chay.sh
  verified_at: 2026-12-14T15:17:17Z
  output: |
    chay.sh E2: đạt

- eval: E3
  run_id: r1-l3-1-20261214151717
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cach-ly-don-nhan-dai/rang/chay.sh
  verified_at: 2026-12-14T15:17:17Z
  output: |
    chay.sh E3: đạt

- eval: E4
  run_id: r1-l4-1-20261214151717
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cach-ly-don-nhan-dai/rang/chay.sh
  verified_at: 2026-12-14T15:17:17Z
  output: |
    chay.sh E4: đạt

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-cach-ly-don-nhan-dai-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-14T15:17:17Z

- cmd: npm run build
  run_id: minted-cach-ly-don-nhan-dai-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-14T15:17:17Z

- cmd: DATABASE_URL= make e2e
  run_id: bgnq3mq3f
  exit_code: 0
  verified_at: 2026-12-14T15:17:17Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — không eval nào đo được là green trên baseline (bốn eval đều là eval mới, baseline không đo).

Baseline khong do:
- bash _acceptance/cach-ly-don-nhan-dai/rang/chay.sh E1: bo qua baseline: tep _acceptance/cach-ly-don-nhan-dai/rang/chay.sh co o cay dang kiem nhung chua co o merge-base a05e630c27610d70ac57b55d273f9c75729d4ee1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cach-ly-don-nhan-dai/rang/chay.sh E2: bo qua baseline: tep _acceptance/cach-ly-don-nhan-dai/rang/chay.sh co o cay dang kiem nhung chua co o merge-base a05e630c27610d70ac57b55d273f9c75729d4ee1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cach-ly-don-nhan-dai/rang/chay.sh E3: bo qua baseline: tep _acceptance/cach-ly-don-nhan-dai/rang/chay.sh co o cay dang kiem nhung chua co o merge-base a05e630c27610d70ac57b55d273f9c75729d4ee1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cach-ly-don-nhan-dai/rang/chay.sh E4: bo qua baseline: tep _acceptance/cach-ly-don-nhan-dai/rang/chay.sh co o cay dang kiem nhung chua co o merge-base a05e630c27610d70ac57b55d273f9c75729d4ee1 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E1, E2, E3, E4 và ba lệnh suite đều đạt; không có eval hỏng.
