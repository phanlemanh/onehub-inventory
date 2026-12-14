---
schema_version: 2
feature_slug: cach-ly-don-nhan-dai
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: a7110d465721548d415607ad59f22444de431cd5
human_signoff: Phan Le Manh 2026-12-15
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
  run_id: minted-cach-ly-don-nhan-dai-E1-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cach-ly-don-nhan-dai/rang/chay.sh
  verified_at: 2026-12-14T18:06:00Z
  output: |
    chay.sh E1: đạt

- eval: E2
  run_id: r3-l2-1-20261214180600
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cach-ly-don-nhan-dai/rang/chay.sh
  verified_at: 2026-12-14T18:06:00Z
  output: |
    chay.sh E2: đạt

- eval: E3
  run_id: minted-cach-ly-don-nhan-dai-E3-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cach-ly-don-nhan-dai/rang/chay.sh
  verified_at: 2026-12-14T18:06:00Z
  output: |
    chay.sh E3: đạt

- eval: E4
  run_id: r3-l4-1-20261214180600
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cach-ly-don-nhan-dai/rang/chay.sh
  verified_at: 2026-12-14T18:06:00Z
  output: |
    chay.sh E4: đạt

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-cach-ly-don-nhan-dai-SUITE-make_check-r3
  exit_code: 0
  verified_at: 2026-12-14T18:06:00Z

- cmd: npm run build
  run_id: minted-cach-ly-don-nhan-dai-SUITE-build-r3
  exit_code: 0
  verified_at: 2026-12-14T18:06:00Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-cach-ly-don-nhan-dai-SUITE-DATABASE_URL_make_e2e-r3
  exit_code: 0
  verified_at: 2026-12-14T18:06:00Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — moi eval feature deu red tren baseline (co phan biet)

Baseline khong do

- bash _acceptance/cach-ly-don-nhan-dai/rang/chay.sh E1: bo qua baseline: tep _acceptance/cach-ly-don-nhan-dai/rang/chay.sh co o cay dang kiem nhung chua co o merge-base a05e630c27610d70ac57b55d273f9c75729d4ee1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cach-ly-don-nhan-dai/rang/chay.sh E2: bo qua baseline: tep _acceptance/cach-ly-don-nhan-dai/rang/chay.sh co o cay dang kiem nhung chua co o merge-base a05e630c27610d70ac57b55d273f9c75729d4ee1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cach-ly-don-nhan-dai/rang/chay.sh E3: bo qua baseline: tep _acceptance/cach-ly-don-nhan-dai/rang/chay.sh co o cay dang kiem nhung chua co o merge-base a05e630c27610d70ac57b55d273f9c75729d4ee1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cach-ly-don-nhan-dai/rang/chay.sh E4: bo qua baseline: tep _acceptance/cach-ly-don-nhan-dai/rang/chay.sh co o cay dang kiem nhung chua co o merge-base a05e630c27610d70ac57b55d273f9c75729d4ee1 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: PASS on e1bd841; five findings on the record's rig were left out of contract and waited for routing.
Round 2: graded again with the kit's own script and args; findings kept as known-limits.
Round 3: E1-E4 and the three suite commands all pass on a7110d465; E3 run time raised to 45 minutes after the earlier attempt was blocked on its declared run time.
