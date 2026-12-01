---
schema_version: 2
feature_slug: e2e-main-only
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 71d31013d32bc48b023c9060e0e9abbb04db1695
human_signoff:
---

# Evidence Report: e2e-main-only

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | test | PASS (mang từ vòng 1) |
| E7 | AC-7 | script | PASS |
| E8 | AC-8 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-e2e-main-only-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/e2e-main-only/rang/sim.py
  verified_at: 2026-12-01T13:31:55Z
  output: |
    E1 ok: e2e skips on a pull request and a draft, runs on a push to main after quick; push triggers on main only

- eval: E2
  run_id: minted-e2e-main-only-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/e2e-main-only/rang/sim.py
  verified_at: 2026-12-01T13:31:55Z
  output: |
    E2 ok: check waits for quick only; green when quick is green and red when quick is red, on a pull request, a draft and a push to main (tools/ci_verdict.py)

- eval: E3
  run_id: minted-e2e-main-only-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/e2e-main-only/rang/same.py
  verified_at: 2026-12-01T13:31:55Z
  output: |
    E3 ok: only e2e.if and check.needs changed; triggers, env, concurrency, e2e-db, quick, gate and the steps of e2e are the base's

- eval: E4
  run_id: minted-e2e-main-only-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/e2e-main-only/rang/rules.py
  verified_at: 2026-12-01T13:31:55Z
  output: |
    E4 ok: ruleset main requires exactly check and gate; no active ruleset on main requires e2e or e2e-db; no classic protection

- eval: E5
  run_id: minted-e2e-main-only-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/e2e-main-only/rang/suite.py
  verified_at: 2026-12-01T13:31:55Z
  output: |
    E5 ok: each grading round runs executors.script.e2e (make e2e: the whole Playwright suite, no filter)

- eval: E6
  run_id: minted-e2e-main-only-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: không có nguồn
  verified_at: 2026-12-01T13:08:52Z
  carried_from_round: 1
  # carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E7
  run_id: 46657327266
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/e2e-main-only/rang/ci_run.py
  verified_at: 2026-12-01T13:31:55Z
  output: |
    E7 ok: on this pull request's CI run quick succeeded, e2e was skipped and check succeeded without it

- eval: E8
  run_id: minted-e2e-main-only-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/e2e-main-only/rang/two_way.py
  verified_at: 2026-12-01T13:31:55Z
  output: |
    two-way: 18/18 cases as expected

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-e2e-main-only-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-01T13:31:55Z

- cmd: npm run build
  run_id: minted-e2e-main-only-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-01T13:31:55Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-e2e-main-only-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-12-01T13:31:55Z

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 1 — baseline khong do lai round nay.

Eval không phân biệt (xanh trên cả HEAD lẫn nền, chứng minh harness chứ không phải tính năng): E6 (`npx vitest run tests/ci-yml-patch.test.ts --coverage.enabled=false --reporter=verbose`). Cần viết lại để assert hành vi mới hoặc xác nhận là regression-guard có chủ ý.

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E8 failed — the two-way fixture was taken before CI finished. Returned to implementation.
Round 2: all evals green on commit 71d31013 (E8 now waits for the finished CI run, as E7 does); E6 carried from round 1.
