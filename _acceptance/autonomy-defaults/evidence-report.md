---
schema_version: 2
feature_slug: autonomy-defaults
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 4c2539aa254adc2d7e94a6659bc441107f6d981c
human_signoff: Manh Phan 2026-12-01
---

# Evidence Report: autonomy-defaults

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-autonomy-defaults-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/autonomy-defaults/rang/tiers.mjs
  verified_at: 2026-12-01T10:47:58Z
  output: |
    tiers: under the policy at HEAD (proof gate) 5 paths are high and 23 low as written; of the low ones the acceptance gate asks a signature for 10, a record for 9 and nothing for 4; the file that decides T3, _acceptance/config.yaml, is itself low and T2

- eval: E2
  run_id: minted-autonomy-defaults-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/autonomy-defaults/rang/policy.mjs
  verified_at: 2026-12-01T10:47:58Z
  output: |
    policy: the policy at HEAD has no problem, default low stands, the proof is gate, the setup's own checks are check, secret-scan (no agent pipeline), required_checks is empty

- eval: E3
  run_id: minted-autonomy-defaults-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/autonomy-defaults/rang/codeowners.mjs
  verified_at: 2026-12-01T10:47:58Z
  output: |
    codeowners: make governance passes, the file is what make codeowners writes, 3 lines have an owner — governance/**, .claude/settings*, .github/workflows/** — all @phanlemanh, and no line owns every path

- eval: E4
  run_id: minted-autonomy-defaults-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/autonomy-defaults/rang/change-set.mjs
  verified_at: 2026-12-01T10:47:58Z
  output: |
    change-set: 21 files changed: owners.medium and the high list of the policy, the generated CODEOWNERS block, and only this record, its design doc and wiki log otherwise; the base ranks it high; it merges into origin/main; 4 commits pass the base's rule

- eval: E5
  run_id: minted-autonomy-defaults-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/autonomy-defaults/rang/limits.mjs
  verified_at: 2026-12-01T10:47:58Z
  output: |
    limits: "repo-setup: protect default branch" is active on the default branch and requires gate; the 2 rules in force ask at most 0 approvals and no code owner review, so the high tier is kept only by AGENTS.md: agents do not merge what is not low

- eval: E6
  run_id: r1-l6-1-20261201104758
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/autonomy-defaults/rang/two-way.mjs
  verified_at: 2026-12-01T10:47:58Z
  output: |
    node --test: 24 tests, 24 pass, 0 fail (duration_ms 132733)

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-autonomy-defaults-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-01T10:47:58Z

- cmd: npm run build
  run_id: minted-autonomy-defaults-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-01T10:47:58Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-autonomy-defaults-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-01T10:47:58Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — moi eval feature deu red tren baseline (co phan biet)

Baseline khong do
- node _acceptance/autonomy-defaults/rang/tiers.mjs: bo qua baseline: tep _acceptance/autonomy-defaults/rang/tiers.mjs co o cay dang kiem nhung chua co o merge-base 3a25c30cb7c32895b3bc013b9c4d88748c7e5517 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/autonomy-defaults/rang/policy.mjs: bo qua baseline: tep _acceptance/autonomy-defaults/rang/policy.mjs co o cay dang kiem nhung chua co o merge-base 3a25c30cb7c32895b3bc013b9c4d88748c7e5517 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/autonomy-defaults/rang/codeowners.mjs: bo qua baseline: tep _acceptance/autonomy-defaults/rang/codeowners.mjs co o cay dang kiem nhung chua co o merge-base 3a25c30cb7c32895b3bc013b9c4d88748c7e5517 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/autonomy-defaults/rang/change-set.mjs: bo qua baseline: tep _acceptance/autonomy-defaults/rang/change-set.mjs co o cay dang kiem nhung chua co o merge-base 3a25c30cb7c32895b3bc013b9c4d88748c7e5517 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/autonomy-defaults/rang/limits.mjs: bo qua baseline: tep _acceptance/autonomy-defaults/rang/limits.mjs co o cay dang kiem nhung chua co o merge-base 3a25c30cb7c32895b3bc013b9c4d88748c7e5517 — eval moi, chay tren code cu khong phan biet gi
- node --test _acceptance/autonomy-defaults/rang/two-way.mjs: bo qua baseline: tep _acceptance/autonomy-defaults/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 3a25c30cb7c32895b3bc013b9c4d88748c7e5517 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E1-E6 all passed, suite commands passed. No return to implementation.

### Re-pin lần 1 — 2026-12-01, do gộp nhánh chính vào nhánh trước khi gộp PR
run_id: repin-20261201T123307Z-40359
sha: 4c2539aa254adc2d7e94a6659bc441107f6d981c · suites: 3 lệnh exit 0 · evals: 6/6 eval máy đạt kỳ vọng · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL)
