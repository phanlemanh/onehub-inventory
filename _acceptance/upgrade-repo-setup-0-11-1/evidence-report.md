---
schema_version: 2
feature_slug: upgrade-repo-setup-0-11-1
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 42e159fec2a2ad3a5f791a67acb634bba917f958
human_signoff: Phan Le Manh 2026-12-06
---

# Evidence Report: upgrade-repo-setup-0-11-1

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
  run_id: bs6pao4ww
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-06T00:01:16Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- eval: E2
  run_id: b8gp5y67k
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-repo-setup-0-11-1/rang/apply-again.mjs
  verified_at: 2026-12-06T00:01:16Z
  output: |
    apply-again: apply.py of repo-setup-v0.11.1 on HEAD has nothing left to do (nothing marked, the 9 removed files not made again); on the base it creates 3, updates 9, merges 0 and marks 3 files, nothing else; applied to a copy of the base it

- eval: E3
  run_id: minted-upgrade-repo-setup-0-11-1-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-repo-setup-0-11-1/rang/resolved.mjs
  verified_at: 2026-12-06T00:01:16Z
  output: |
    resolved: CODEOWNERS and governance/autonomy.yaml are the 0.11.1 side of their marked blocks byte for byte; AGENTS.md is that side less the sentence on the removed skill, with "## Infrastructure standing permission" back, and keeps every li

- eval: E4
  run_id: r1-l4-1-20261206000116
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-repo-setup-0-11-1/rang/replay.mjs
  verified_at: 2026-12-06T00:01:16Z
  output: |
    replay: on the 150 merges of main from 2026-11-10 to 2026-12-04, a person is called for: before 90, policy kept 28, this pull request 24

- eval: E5
  run_id: minted-upgrade-repo-setup-0-11-1-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-repo-setup-0-11-1/rang/tiers.mjs
  verified_at: 2026-12-06T00:01:16Z
  output: |
    tiers: under HEAD's policy and tool: the policy high, the agents' rules high, the session's settings high, the autonomy gate high, the tier tool high, CODEOWNERS high, a CI job removed high, a CI job added low, the kit pin moved up low, a m

- eval: E6
  run_id: r1-l6-1-20261206000116
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-repo-setup-0-11-1/rang/gate-still.mjs
  verified_at: 2026-12-06T00:01:16Z
  output: |
    gate-still: ci.yml and _acceptance/config.yaml are the base's and the proof is still gate; on a copy of HEAD, pre-merge-check of the kit v3.5.0 holds a change to db/migrations/9999_example.sql, src/modules/identity/index.ts, src/modules/sha

- eval: E7
  run_id: minted-upgrade-repo-setup-0-11-1-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-repo-setup-0-11-1/rang/change-set.mjs
  verified_at: 2026-12-06T00:01:16Z
  output: |
    change-set: 86f55e63 is unchanged on the base and changes the 16 files of the upgrade; after it AGENTS.md only gets "## Infrastructure standing permission" back; besides them the pull request changes only this dossier, its design doc and on

- eval: E8
  run_id: minted-upgrade-repo-setup-0-11-1-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-repo-setup-0-11-1/rang/two-way.mjs
  verified_at: 2026-12-06T00:01:16Z
  output: |
    ℹ duration_ms 1067538.475333

- eval: E9
  run_id: minted-upgrade-repo-setup-0-11-1-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-repo-setup-0-11-1/rang/live-gate.mjs
  verified_at: 2026-12-06T00:01:16Z
  output: |
    live-gate: on #189 at 42e159fe, "Autonomy gate" ran green, put the pull request at tier high, held it above low, and auto-merge is off

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-upgrade-repo-setup-0-11-1-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-06T00:01:16Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-upgrade-repo-setup-0-11-1-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-06T00:01:16Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — moi eval feature deu red tren baseline (co phan biet)

Ghi chu: baseline cua moi eval o tren la n-a (xem muc duoi), nen khong co eval nao duoc do la green-tren-ca-hai-phia.

### Baseline khong do

- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu
- node _acceptance/upgrade-repo-setup-0-11-1/rang/apply-again.mjs: bo qua baseline: tep _acceptance/upgrade-repo-setup-0-11-1/rang/apply-again.mjs co o cay dang kiem nhung chua co o merge-base 4aadcd3c9cef5fedff01351838028e3e5412ec57 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-repo-setup-0-11-1/rang/resolved.mjs: bo qua baseline: tep _acceptance/upgrade-repo-setup-0-11-1/rang/resolved.mjs co o cay dang kiem nhung chua co o merge-base 4aadcd3c9cef5fedff01351838028e3e5412ec57 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-repo-setup-0-11-1/rang/replay.mjs: bo qua baseline: tep _acceptance/upgrade-repo-setup-0-11-1/rang/replay.mjs co o cay dang kiem nhung chua co o merge-base 4aadcd3c9cef5fedff01351838028e3e5412ec57 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-repo-setup-0-11-1/rang/tiers.mjs: bo qua baseline: tep _acceptance/upgrade-repo-setup-0-11-1/rang/tiers.mjs co o cay dang kiem nhung chua co o merge-base 4aadcd3c9cef5fedff01351838028e3e5412ec57 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-repo-setup-0-11-1/rang/gate-still.mjs: bo qua baseline: tep _acceptance/upgrade-repo-setup-0-11-1/rang/gate-still.mjs co o cay dang kiem nhung chua co o merge-base 4aadcd3c9cef5fedff01351838028e3e5412ec57 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-repo-setup-0-11-1/rang/change-set.mjs: bo qua baseline: tep _acceptance/upgrade-repo-setup-0-11-1/rang/change-set.mjs co o cay dang kiem nhung chua co o merge-base 4aadcd3c9cef5fedff01351838028e3e5412ec57 — eval moi, chay tren code cu khong phan biet gi
- node --test _acceptance/upgrade-repo-setup-0-11-1/rang/two-way.mjs: bo qua baseline: tep _acceptance/upgrade-repo-setup-0-11-1/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 4aadcd3c9cef5fedff01351838028e3e5412ec57 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-repo-setup-0-11-1/rang/live-gate.mjs: bo qua baseline: tep _acceptance/upgrade-repo-setup-0-11-1/rang/live-gate.mjs co o cay dang kiem nhung chua co o merge-base 4aadcd3c9cef5fedff01351838028e3e5412ec57 — eval moi, chay tren code cu khong phan biet gi

## Judgment

Khong co eval judgment trong hop dong nay; moi eval la script. Khong co panel nao can cham, khong co muc cho human_override.

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E1-E9 pass, cac lenh suite xanh. Khong eval nao fail.
