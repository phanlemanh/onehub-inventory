---
schema_version: 2
feature_slug: upgrade-repo-setup-0-11-1
verdict: REJECT
failed_evals: ["E8","E9"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 8f917dfffb905ce7dd229750885a8170c3887ff4
human_signoff:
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
| E8 | AC-8 | script | FAIL |
| E9 | AC-9 | script | FAIL |

## Evidence

- eval: E1
  run_id: minted-upgrade-repo-setup-0-11-1-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-06T09:46:59Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- eval: E2
  run_id: r2-l2-1-20261206094659
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-repo-setup-0-11-1/rang/apply-again.mjs
  verified_at: 2026-12-06T09:46:59Z
  output: |
    apply-again: apply.py of repo-setup-v0.11.1 on HEAD has nothing left to do (nothing marked, the 9 removed files not made again); on the base it creates 3, updates 9, merges 0 and marks 3 files, nothing else

- eval: E3
  run_id: r2-l3-1-20261206094659
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-repo-setup-0-11-1/rang/resolved.mjs
  verified_at: 2026-12-06T09:46:59Z
  output: |
    resolved: CODEOWNERS and governance/autonomy.yaml are the 0.11.1 side of their marked blocks byte for byte; AGENTS.md is that side less the sentence on the removed skill, with "## Infrastructure standing permission" back

- eval: E4
  run_id: minted-upgrade-repo-setup-0-11-1-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-repo-setup-0-11-1/rang/replay.mjs
  verified_at: 2026-12-06T09:46:59Z
  output: |
    replay: on the 150 merges of main from 2026-11-10 to 2026-12-04, a person is called for: before 90, policy kept 28, this pull request 24

- eval: E5
  run_id: minted-upgrade-repo-setup-0-11-1-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-repo-setup-0-11-1/rang/tiers.mjs
  verified_at: 2026-12-06T09:46:59Z
  output: |
    tiers: under HEAD's policy and tool: the policy high, the agents' rules high, the session's settings high, the autonomy gate high, the tier tool high, CODEOWNERS high, a CI job removed high, a CI job added low, the kit pin moved up low, a migration low, product code low, the docs low, a skill low

- eval: E6
  run_id: r2-l6-1-20261206094659
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-repo-setup-0-11-1/rang/gate-still.mjs
  verified_at: 2026-12-06T09:46:59Z
  output: |
    gate-still: ci.yml and _acceptance/config.yaml are the base's and the proof is still gate; pre-merge-check of the kit v3.6.0 holds a change to db/migrations/9999_example.sql, src/modules/identity/index.ts, src/modules/sharing/index.ts for want of a dossier, and lets docs/van-hanh/README.md by

- eval: E7
  run_id: minted-upgrade-repo-setup-0-11-1-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-repo-setup-0-11-1/rang/change-set.mjs
  verified_at: 2026-12-06T09:46:59Z
  output: |
    change-set: 86f55e63 is unchanged on the base and changes the 16 files of the upgrade; beyond it AGENTS.md only gets "## Infrastructure standing permission" back; it merges into origin/main without a conflict; every commit passes the base's rule

- eval: E8
  run_id: minted-upgrade-repo-setup-0-11-1-E8-r2
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/upgrade-repo-setup-0-11-1/rang/two-way.mjs
  verified_at: 2026-12-06T09:46:59Z
  output: |
    not ok - live-gate is green on the tree
    live-gate: there is no run of "Autonomy gate" on 8f917dff: push it and let it run
    not ok - live-gate: the workflow did not hold a change it should
    cause: the two live-gate cases need the pushed HEAD to have a finished run on GitHub

- eval: E9
  run_id: minted-upgrade-repo-setup-0-11-1-E9-r2
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/upgrade-repo-setup-0-11-1/rang/live-gate.mjs
  verified_at: 2026-12-06T09:46:59Z
  output: |
    live-gate: there is no run of "Autonomy gate" on 8f917dff: push it and let it run

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-upgrade-repo-setup-0-11-1-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-06T09:46:59Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-upgrade-repo-setup-0-11-1-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-12-06T09:46:59Z

## Analyst

none — moi eval feature deu red tren baseline (co phan biet) la KHONG xac dinh duoc: khong eval nao do duoc baseline (tat ca n-a), nen khong co eval nao duoc xac nhan la non-discriminating.

Lenh fail khong gan eval: khong co. Hai lenh fail deu gan eval (E8 va E9).

Nguyen nhan hai eval do: commit 8f917dff chua duoc day len GitHub nen workflow "Autonomy gate" chua chay tren no. Day la dieu kien moi truong cua AC-9 (va hai bai live-gate trong AC-8), khong phai loi tren cay ma nguon. Cach go: day HEAD, doi workflow chay xong, chay lai E8 va E9.

Baseline khong do
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu
- node _acceptance/upgrade-repo-setup-0-11-1/rang/apply-again.mjs: bo qua baseline: tep _acceptance/upgrade-repo-setup-0-11-1/rang/apply-again.mjs co o cay dang kiem nhung chua co o merge-base 850d90379c11cd092a4dce09e1137a93b88c0646 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-repo-setup-0-11-1/rang/resolved.mjs: bo qua baseline: tep _acceptance/upgrade-repo-setup-0-11-1/rang/resolved.mjs co o cay dang kiem nhung chua co o merge-base 850d90379c11cd092a4dce09e1137a93b88c0646 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-repo-setup-0-11-1/rang/replay.mjs: bo qua baseline: tep _acceptance/upgrade-repo-setup-0-11-1/rang/replay.mjs co o cay dang kiem nhung chua co o merge-base 850d90379c11cd092a4dce09e1137a93b88c0646 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-repo-setup-0-11-1/rang/tiers.mjs: bo qua baseline: tep _acceptance/upgrade-repo-setup-0-11-1/rang/tiers.mjs co o cay dang kiem nhung chua co o merge-base 850d90379c11cd092a4dce09e1137a93b88c0646 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-repo-setup-0-11-1/rang/gate-still.mjs: bo qua baseline: tep _acceptance/upgrade-repo-setup-0-11-1/rang/gate-still.mjs co o cay dang kiem nhung chua co o merge-base 850d90379c11cd092a4dce09e1137a93b88c0646 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-repo-setup-0-11-1/rang/change-set.mjs: bo qua baseline: tep _acceptance/upgrade-repo-setup-0-11-1/rang/change-set.mjs co o cay dang kiem nhung chua co o merge-base 850d90379c11cd092a4dce09e1137a93b88c0646 — eval moi, chay tren code cu khong phan biet gi
- node --test _acceptance/upgrade-repo-setup-0-11-1/rang/two-way.mjs: bo qua baseline: tep _acceptance/upgrade-repo-setup-0-11-1/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 850d90379c11cd092a4dce09e1137a93b88c0646 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-repo-setup-0-11-1/rang/live-gate.mjs: bo qua baseline: tep _acceptance/upgrade-repo-setup-0-11-1/rang/live-gate.mjs co o cay dang kiem nhung chua co o merge-base 850d90379c11cd092a4dce09e1137a93b88c0646 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — moi eval nhieu-lan deu dong nhat (khong eval nao co runs > 1).

## Iterations

Round 2: E8, E9 failed — HEAD 8f917dff chua duoc day len GitHub nen khong co lan chay "Autonomy gate" tren no (hai bai live-gate cua E8 va phep do E9 can lan chay do). Returned to implementation: day HEAD, doi workflow chay xong, chay lai. Lich su round 1 khong nam trong dau vao cua buoc nay.
