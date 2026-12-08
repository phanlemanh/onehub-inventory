---
schema_version: 2
feature_slug: proof-gate-0023-timeout
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 949467d8a0fc2210f12144eee29a9c9edf74c54c
human_signoff: Manh Phan 2026-12-08
---

# Evidence Report: proof-gate-0023-timeout

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-3 | test | PASS |
| E2 | AC-1, AC-2 | script | PASS |
| E3 | AC-1, AC-2 | script | PASS |
| E4 | AC-1 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-proof-gate-0023-timeout-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/proof-gate-0023-timeout/rang/chay.sh
  verified_at: 2026-12-08T09:27:55Z
  output: |
    __EXIT=0

- eval: E2
  run_id: minted-proof-gate-0023-timeout-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/proof-gate-0023-timeout/rang/chay.sh
  verified_at: 2026-12-08T09:27:55Z
  output: |
    do: only tools/proof_gate/proof-gate-0023.test.ts changed outside _acceptance/; its one changed line gives «sổ của kho thật đọc được» }, 90_000);
    __EXIT=0

- eval: E3
  run_id: minted-proof-gate-0023-timeout-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/proof-gate-0023-timeout/rang/chay.sh
  verified_at: 2026-12-08T09:27:55Z
  output: |
    ok other-doc: changed outside the test file: docs/superpowers/plans/2026-12-08-other.md
    __EXIT=0

- eval: E4
  run_id: minted-proof-gate-0023-timeout-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/proof-gate-0023-timeout/rang/chay.sh
  verified_at: 2026-12-08T09:27:55Z
  output: |
    e4: base red: Test timed out in 100ms
    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-proof-gate-0023-timeout-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-08T09:27:55Z

- cmd: npm run build
  run_id: minted-proof-gate-0023-timeout-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-08T09:27:55Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-proof-gate-0023-timeout-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-12-08T09:27:55Z

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 1 — baseline khong do lai round nay

Khong co eval khong-phan-biet de liet ke. Field baseline cua tung eval ghi n-a vi round nay khong do lai baseline.

## Variance

none — moi eval deu deterministic (runs: 1), khong co eval nao co phuong sai.

## Iterations

Round 1: bản ghi vòng 1 ra REJECT (commit 949467d8) — returned to implementation.
Round 2: E1, E2, E3, E4 và ba lệnh suite đều xanh — PASS.
