---
schema_version: 2
feature_slug: e2e-main-only
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: fe7053351b2c713f2d4b3e4912aeab6dfda67685
human_signoff: Manh Phan 2026-12-01
---

# Evidence Report: e2e-main-only

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | test | PASS |
| E7 | AC-7 | script | PASS |
| E8 | AC-8 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-e2e-main-only-E1-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/e2e-main-only/rang/sim.py
  verified_at: 2026-12-01T14:04:51Z
  output: |
    E1 ok: e2e skips on a pull request and a draft, runs on a push to main after quick; push triggers on main only

- eval: E2
  run_id: minted-e2e-main-only-E2-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/e2e-main-only/rang/sim.py
  verified_at: 2026-12-01T14:04:51Z
  output: |
    E2 ok: check waits for quick only; green when quick is green and red when quick is red, on a pull request, a draft and a push to main (tools/ci_verdict.py)

- eval: E3
  run_id: minted-e2e-main-only-E3-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/e2e-main-only/rang/same.py
  verified_at: 2026-12-01T14:04:51Z
  output: |
    E3 ok: only e2e.if and check.needs changed; triggers, env, concurrency, e2e-db, quick, gate and the steps of e2e are the base's

- eval: E4
  run_id: minted-e2e-main-only-E4-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/e2e-main-only/rang/rules.py
  verified_at: 2026-12-01T14:04:51Z
  output: |
    E4 ok: ruleset main requires exactly check and gate; no active ruleset on main requires e2e or e2e-db; no classic protection

- eval: E5
  run_id: minted-e2e-main-only-E5-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/e2e-main-only/rang/suite.py
  verified_at: 2026-12-01T14:04:51Z
  output: |
    E5 ok: each grading round runs executors.script.e2e (make e2e: the whole Playwright suite, no filter)

- eval: E6
  run_id: minted-e2e-main-only-E6-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/e2e-main-only/rang/e6.sh
  verified_at: 2026-12-01T14:04:51Z
  output: |
    pinned test file ran through the record's script and passed (no output tail captured by the runner)

- eval: E7
  run_id: 46661224894
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/e2e-main-only/rang/ci_run.py
  verified_at: 2026-12-01T14:04:51Z
  output: |
    E7 ok: on this pull request's CI run quick succeeded, e2e was skipped and check succeeded without it

- eval: E8
  run_id: r3-l8-1-20261201140451
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/e2e-main-only/rang/two_way.py
  verified_at: 2026-12-01T14:04:51Z
  output: |
    two-way: 18/18 cases as expected

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-e2e-main-only-SUITE-make_check-r3
  exit_code: 0
  verified_at: 2026-12-01T14:04:51Z

- cmd: npm run build
  run_id: minted-e2e-main-only-SUITE-build-r3
  exit_code: 0
  verified_at: 2026-12-01T14:04:51Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-e2e-main-only-SUITE-DATABASE_URL_make_e2e-r3
  exit_code: 0
  verified_at: 2026-12-01T14:04:51Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — moi eval feature deu red tren baseline (co phan biet)

Không có eval kiểu judgment nên không có hội đồng chấm; không có mục chờ người quyết.

Baseline khong do:
- python3 _acceptance/e2e-main-only/rang/sim.py e1: bo qua baseline: tep _acceptance/e2e-main-only/rang/sim.py co o cay dang kiem nhung chua co o merge-base 4b58ac640286bb914e4d2f3a240bb5e4c4a69af3 — eval moi, chay tren code cu khong phan biet gi
- python3 _acceptance/e2e-main-only/rang/sim.py e2: bo qua baseline: tep _acceptance/e2e-main-only/rang/sim.py co o cay dang kiem nhung chua co o merge-base 4b58ac640286bb914e4d2f3a240bb5e4c4a69af3 — eval moi, chay tren code cu khong phan biet gi
- python3 _acceptance/e2e-main-only/rang/same.py: bo qua baseline: tep _acceptance/e2e-main-only/rang/same.py co o cay dang kiem nhung chua co o merge-base 4b58ac640286bb914e4d2f3a240bb5e4c4a69af3 — eval moi, chay tren code cu khong phan biet gi
- python3 _acceptance/e2e-main-only/rang/rules.py: bo qua baseline: tep _acceptance/e2e-main-only/rang/rules.py co o cay dang kiem nhung chua co o merge-base 4b58ac640286bb914e4d2f3a240bb5e4c4a69af3 — eval moi, chay tren code cu khong phan biet gi
- python3 _acceptance/e2e-main-only/rang/suite.py: bo qua baseline: tep _acceptance/e2e-main-only/rang/suite.py co o cay dang kiem nhung chua co o merge-base 4b58ac640286bb914e4d2f3a240bb5e4c4a69af3 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/e2e-main-only/rang/e6.sh: bo qua baseline: tep _acceptance/e2e-main-only/rang/e6.sh co o cay dang kiem nhung chua co o merge-base 4b58ac640286bb914e4d2f3a240bb5e4c4a69af3 — eval moi, chay tren code cu khong phan biet gi
- python3 _acceptance/e2e-main-only/rang/ci_run.py --wait 25: bo qua baseline: tep _acceptance/e2e-main-only/rang/ci_run.py co o cay dang kiem nhung chua co o merge-base 4b58ac640286bb914e4d2f3a240bb5e4c4a69af3 — eval moi, chay tren code cu khong phan biet gi
- python3 _acceptance/e2e-main-only/rang/two_way.py: bo qua baseline: tep _acceptance/e2e-main-only/rang/two_way.py co o cay dang kiem nhung chua co o merge-base 4b58ac640286bb914e4d2f3a240bb5e4c4a69af3 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E8 rejected — the two-way fixture was taken before CI finished. Returned to implementation.
Round 2: all evals passed, contract verified.
Round 3: all evals passed after E6 was moved to run through the record's script; make check, npm run build and make e2e green.
