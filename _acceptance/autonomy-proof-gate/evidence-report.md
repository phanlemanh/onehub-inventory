---
schema_version: 2
feature_slug: autonomy-proof-gate
verdict: PASS
failed_evals: []
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 1e5548d5b16d114009e3ae8c3737b5b191981a70
human_signoff:
---

# Evidence Report: autonomy-proof-gate

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-autonomy-proof-gate-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/autonomy-proof-gate/rang/tiers.mjs
  verified_at: 2026-12-01T08:24:03Z
  output: |
    tiers: under the policy at HEAD (proof gate) 6 paths are low and 9 high as written; a deleted or disabled test is medium, an added one low; dependabot patch low, minor medium, major high

- eval: E2
  run_id: minted-autonomy-proof-gate-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/autonomy-proof-gate/rang/codeowners.mjs
  verified_at: 2026-12-01T08:24:03Z
  output: |
    codeowners: --check-codeowners passes, the file is what --write-codeowners writes, no line owns every path, and @phanlemanh owns all 29 high globs

- eval: E3
  run_id: minted-autonomy-proof-gate-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/autonomy-proof-gate/rang/gate-every-pr.mjs
  verified_at: 2026-12-01T08:24:03Z
  output: |
    gate-every-pr: ci.yml runs on every pull request and the gate job has no if:, no needs and reads no policy; gate reported on #150 dependabot failure, #112 dependabot success, #154 phanlemanh failure

- eval: E4
  run_id: r1-l4-1-20261201082403
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/autonomy-proof-gate/rang/signoff-still.mjs
  verified_at: 2026-12-01T08:24:03Z
  output: |
    signoff-still: kit v3.3.0 reads no policy (34 files), config asks T3 a signature, identity code is T3 there and low in the policy; the signed record of #143 is clean and blocked with "human_signoff is empty (Gate 2 pending)" once the signat

- eval: E5
  run_id: minted-autonomy-proof-gate-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/autonomy-proof-gate/rang/ruleset.mjs
  verified_at: 2026-12-01T08:24:03Z
  output: |
    ruleset: "repo-setup: protect default branch" is active on the default branch and requires check, secret-scan, conventional-title, conventional-commits, gate; rebase merges are off; production still requires @phanlemanh and keeps its branch

- eval: E6
  run_id: minted-autonomy-proof-gate-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/autonomy-proof-gate/rang/change-set.mjs
  verified_at: 2026-12-01T08:24:03Z
  output: |
    change-set: 22 files changed: the owner's two policy lines, the one CODEOWNERS line, and only this record, its design doc and wiki log otherwise; the base ranks it high; it merges into origin/main; 6 commits pass the base's rule

- eval: E7
  run_id: minted-autonomy-proof-gate-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/autonomy-proof-gate/rang/two-way.mjs
  verified_at: 2026-12-01T08:24:03Z
  output: |
    node --test over two-way.mjs: 19 tests, 19 pass, 0 fail (duration_ms 178045.5045)

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-autonomy-proof-gate-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-01T08:24:03Z

- cmd: npm run build
  run_id: minted-autonomy-proof-gate-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-01T08:24:03Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-autonomy-proof-gate-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-01T08:24:03Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — mọi eval feature deu red tren baseline (co phan biet) không áp dụng được vì không eval nào đo được baseline; không có eval nào được xác định là không-phân-biệt (green trên cả hai phía).

### Baseline khong do

- node _acceptance/autonomy-proof-gate/rang/tiers.mjs: bo qua baseline: tep _acceptance/autonomy-proof-gate/rang/tiers.mjs co o cay dang kiem nhung chua co o merge-base 5884faa160c81a611608d46c52cc39b10fc381db — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/autonomy-proof-gate/rang/codeowners.mjs: bo qua baseline: tep _acceptance/autonomy-proof-gate/rang/codeowners.mjs co o cay dang kiem nhung chua co o merge-base 5884faa160c81a611608d46c52cc39b10fc381db — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/autonomy-proof-gate/rang/gate-every-pr.mjs: bo qua baseline: tep _acceptance/autonomy-proof-gate/rang/gate-every-pr.mjs co o cay dang kiem nhung chua co o merge-base 5884faa160c81a611608d46c52cc39b10fc381db — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/autonomy-proof-gate/rang/signoff-still.mjs: bo qua baseline: tep _acceptance/autonomy-proof-gate/rang/signoff-still.mjs co o cay dang kiem nhung chua co o merge-base 5884faa160c81a611608d46c52cc39b10fc381db — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/autonomy-proof-gate/rang/ruleset.mjs: bo qua baseline: tep _acceptance/autonomy-proof-gate/rang/ruleset.mjs co o cay dang kiem nhung chua co o merge-base 5884faa160c81a611608d46c52cc39b10fc381db — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/autonomy-proof-gate/rang/change-set.mjs: bo qua baseline: tep _acceptance/autonomy-proof-gate/rang/change-set.mjs co o cay dang kiem nhung chua co o merge-base 5884faa160c81a611608d46c52cc39b10fc381db — eval moi, chay tren code cu khong phan biet gi
- node --test _acceptance/autonomy-proof-gate/rang/two-way.mjs: bo qua baseline: tep _acceptance/autonomy-proof-gate/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 5884faa160c81a611608d46c52cc39b10fc381db — eval moi, chay tren code cu khong phan biet gi

## Variance

none — mọi eval chạy một lần và xác định; không eval nào có pass_rate lẫn.

## Iterations

Round 1: E1-E7 và ba lệnh suite đều xanh; không eval nào hỏng.
