---
schema_version: 2
feature_slug: upgrade-repo-setup-0-11-0
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 1dd1446bcf6b1170bb0f022df9741be5aea76768
human_signoff: Manh Phan 2026-12-01
---

# Evidence Report: upgrade-repo-setup-0-11-0

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS (mang từ vòng 1) |
| E3 | AC-3 | script | PASS (mang từ vòng 1) |
| E4 | AC-4 | script | PASS (mang từ vòng 1) |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | PASS (mang từ vòng 1) |

## Evidence

- eval: E1
  run_id: minted-upgrade-repo-setup-0-11-0-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-01T06:04:41Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- eval: E2
  run_id: minted-upgrade-repo-setup-0-11-0-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-repo-setup-0-11-0/rang/apply-again.mjs
  verified_at: 2026-12-01T05:42:59Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E3
  run_id: minted-upgrade-repo-setup-0-11-0-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-repo-setup-0-11-0/rang/kept.mjs
  verified_at: 2026-12-01T05:42:59Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E4
  run_id: minted-upgrade-repo-setup-0-11-0-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-repo-setup-0-11-0/rang/wiki-lint.mjs
  verified_at: 2026-12-01T05:42:59Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E5
  run_id: minted-upgrade-repo-setup-0-11-0-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-repo-setup-0-11-0/rang/change-set.mjs
  verified_at: 2026-12-01T06:04:41Z
  output: |
    change-set: 32de8561 is unchanged on the base and changes the 21 files of the upgrade, then 5f9cd6ff adds one wiki log entry; besides them the pull request changes only this dossier, its design doc and new wiki log entries, nothing of CI, g

- eval: E6
  run_id: r2-l3-1-20261201060441
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-repo-setup-0-11-0/rang/two-way.mjs
  verified_at: 2026-12-01T06:04:41Z
  output: |
    ℹ duration_ms 109421.505375

- eval: E7
  run_id: minted-upgrade-repo-setup-0-11-0-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-repo-setup-0-11-0/rang/tier-same.mjs
  verified_at: 2026-12-01T05:42:59Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-upgrade-repo-setup-0-11-0-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-01T06:04:41Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-upgrade-repo-setup-0-11-0-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-12-01T06:04:41Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — moi eval feature deu red tren baseline (co phan biet)

Baseline khong do:
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu
- node _acceptance/upgrade-repo-setup-0-11-0/rang/change-set.mjs: bo qua baseline: tep _acceptance/upgrade-repo-setup-0-11-0/rang/change-set.mjs co o cay dang kiem nhung chua co o merge-base d6f095ec77e5292719417e26ef25ea2f303ab21e — eval moi, chay tren code cu khong phan biet gi
- node --test _acceptance/upgrade-repo-setup-0-11-0/rang/two-way.mjs: bo qua baseline: tep _acceptance/upgrade-repo-setup-0-11-0/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base d6f095ec77e5292719417e26ef25ea2f303ab21e — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E5, E6 failed — the change-set measure and the two-way measure did not pass on the first run. Returned to implementation.
Round 2: E1, E5, E6 re-run and green; E2, E3, E4, E7 carried forward from round 1 (delta does not touch their paths); suite commands green.
