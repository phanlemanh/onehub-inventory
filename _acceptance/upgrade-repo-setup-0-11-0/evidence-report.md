---
schema_version: 2
feature_slug: upgrade-repo-setup-0-11-0
verdict: REJECT
failed_evals: ["E5","E6"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 93fb6bb86819229ecaa3174abef335180cef12b7
human_signoff:
---

# Evidence Report: upgrade-repo-setup-0-11-0

Round 1. E5 và E6 đỏ cùng một nguyên nhân: nhánh sửa tệp kế hoạch docs/superpowers/plans/2026-12-01-upgrade-repo-setup-0-11-0.md, nằm ngoài danh sách tệp mà E5 cho phép.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | FAIL |
| E6 | AC-6 | script | FAIL |
| E7 | AC-7 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-upgrade-repo-setup-0-11-0-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-01T05:42:59Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- eval: E2
  run_id: minted-upgrade-repo-setup-0-11-0-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-repo-setup-0-11-0/rang/apply-again.mjs
  verified_at: 2026-12-01T05:42:59Z
  output: |
    apply-again: apply.py of repo-setup-v0.11.0 on HEAD would only lay governance/outside.toml (nothing marked, the 8 deleted samples not made again); on the base it creates 11, updates 10, merges 3 and marks 5 files, nothing else; applied to a

- eval: E3
  run_id: minted-upgrade-repo-setup-0-11-0-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-repo-setup-0-11-0/rang/kept.mjs
  verified_at: 2026-12-01T05:42:59Z
  output: |
    kept: the 8 kept files are the base's byte for byte and governance/outside.toml is neither in HEAD nor hashed in .repo-setup.json; the 0.11.0 side of .claude/settings.json drops both Edit deny lines, which HEAD keeps; tools/ontology_checks.

- eval: E4
  run_id: minted-upgrade-repo-setup-0-11-0-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-repo-setup-0-11-0/rang/wiki-lint.mjs
  verified_at: 2026-12-01T05:42:59Z
  output: |
    wiki-lint: tools/wiki_lint.py is the tag's marked file with both sides of its block (check_decision_numbers, then not_drawn); on HEAD the model check is clean, a second decision 0046 is an error, a link to an ignored missing file is "not dr

- eval: E5
  run_id: minted-upgrade-repo-setup-0-11-0-E5-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/upgrade-repo-setup-0-11-0/rang/change-set.mjs
  verified_at: 2026-12-01T05:42:59Z
  output: |
    change-set: the pull request changes docs/superpowers/plans/2026-12-01-upgrade-repo-setup-0-11-0.md, outside the upgrade and its round

- eval: E6
  run_id: r1-l6-1-20261201054259
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/upgrade-repo-setup-0-11-0/rang/two-way.mjs
  verified_at: 2026-12-01T05:42:59Z
  output: |
    tests 17, pass 16, fail 1
    failing: "change-set is green on the tree" (two-way.mjs:59)
    change-set: the pull request changes docs/superpowers/plans/2026-12-01-upgrade-repo-setup-0-11-0.md, outside the upgrade and its round
    the other 16 tests pass, including all twelve breaking tests (apply-again, kept, wiki-lint, change-set, tier-same)

- eval: E7
  run_id: minted-upgrade-repo-setup-0-11-0-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-repo-setup-0-11-0/rang/tier-same.mjs
  verified_at: 2026-12-01T05:42:59Z
  output: |
    tier-same: on the policy the repository kept, the base's and HEAD's tools/autonomy.py give the same tier and reason for all 5851 tracked files, the same tier for the six sets (ci high, docs low, governance high, migrations high, product med

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-upgrade-repo-setup-0-11-0-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-01T05:42:59Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-upgrade-repo-setup-0-11-0-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-01T05:42:59Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — moi eval feature deu red tren baseline (co phan biet)

Baseline khong do:
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu
- node _acceptance/upgrade-repo-setup-0-11-0/rang/apply-again.mjs: bo qua baseline: tep _acceptance/upgrade-repo-setup-0-11-0/rang/apply-again.mjs co o cay dang kiem nhung chua co o merge-base d6f095ec77e5292719417e26ef25ea2f303ab21e — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-repo-setup-0-11-0/rang/kept.mjs: bo qua baseline: tep _acceptance/upgrade-repo-setup-0-11-0/rang/kept.mjs co o cay dang kiem nhung chua co o merge-base d6f095ec77e5292719417e26ef25ea2f303ab21e — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-repo-setup-0-11-0/rang/wiki-lint.mjs: bo qua baseline: tep _acceptance/upgrade-repo-setup-0-11-0/rang/wiki-lint.mjs co o cay dang kiem nhung chua co o merge-base d6f095ec77e5292719417e26ef25ea2f303ab21e — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-repo-setup-0-11-0/rang/change-set.mjs: bo qua baseline: tep _acceptance/upgrade-repo-setup-0-11-0/rang/change-set.mjs co o cay dang kiem nhung chua co o merge-base d6f095ec77e5292719417e26ef25ea2f303ab21e — eval moi, chay tren code cu khong phan biet gi
- node --test _acceptance/upgrade-repo-setup-0-11-0/rang/two-way.mjs: bo qua baseline: tep _acceptance/upgrade-repo-setup-0-11-0/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base d6f095ec77e5292719417e26ef25ea2f303ab21e — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-repo-setup-0-11-0/rang/tier-same.mjs: bo qua baseline: tep _acceptance/upgrade-repo-setup-0-11-0/rang/tier-same.mjs co o cay dang kiem nhung chua co o merge-base d6f095ec77e5292719417e26ef25ea2f303ab21e — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E5, E6 failed — the pull request changes docs/superpowers/plans/2026-12-01-upgrade-repo-setup-0-11-0.md, a file outside the upgrade, its dossier and its round; E6 fails only because it runs the same change-set check on the tree. Returned to implementation.
