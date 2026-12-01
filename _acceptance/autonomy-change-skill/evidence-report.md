---
schema_version: 2
feature_slug: autonomy-change-skill
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: cbc85bb9b3f9f0eda5db82c00200998da4a4446e
human_signoff: Manh Phan 2026-12-01
---

# Evidence Report: autonomy-change-skill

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
  run_id: r1-l1-1-20261201072333
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-01T07:23:33Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- eval: E2
  run_id: minted-autonomy-change-skill-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/autonomy-change-skill/rang/skill-gone.mjs
  verified_at: 2026-12-01T07:23:33Z
  output: |
    skill-gone: .claude/skills/autonomy-change/ is not in HEAD; .repo-setup.json is the base's byte for byte and still hashes .claude/skills/autonomy-change/SKILL.md; apply.py of the tag files it under removed and would not lay it again; no liv

- eval: E3
  run_id: minted-autonomy-change-skill-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/autonomy-change-skill/rang/guard-shapes.mjs
  verified_at: 2026-12-01T07:23:33Z
  output: |
    guard-shapes: tests/skills-leave-governance.test.ts reports each of the 13 write shapes at its file:1 by name, leaves the 9 read-only lines and an untracked writing skill under .claude/worktrees/ alone, and passes on the tree without the wr

- eval: E4
  run_id: minted-autonomy-change-skill-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/autonomy-change-skill/rang/guard-real.mjs
  verified_at: 2026-12-01T07:23:33Z
  output: |
    guard-real: tests/skills-leave-governance.test.ts passes on a clean copy of HEAD and fails on the same copy with .claude/skills/autonomy-change/SKILL.md back from the base, naming .claude/skills/autonomy-change/SKILL.md:90 (git add governan

- eval: E5
  run_id: minted-autonomy-change-skill-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/autonomy-change-skill/rang/change-set.mjs
  verified_at: 2026-12-01T07:23:33Z
  output: |
    change-set: from 5884faa1 the pull request deletes .claude/skills/autonomy-change/SKILL.md, adds tests/skills-leave-governance.test.ts, and otherwise changes only this dossier, its design doc and new wiki log entries; nothing of governance/

- eval: E6
  run_id: r1-l6-1-20261201072333
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/autonomy-change-skill/rang/two-way.mjs
  verified_at: 2026-12-01T07:23:33Z
  output: |
    ℹ duration_ms 42840.592542

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-autonomy-change-skill-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-01T07:23:33Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-autonomy-change-skill-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-01T07:23:33Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — moi eval feature deu red tren baseline (co phan biet)

Baseline khong do:
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu
- node _acceptance/autonomy-change-skill/rang/skill-gone.mjs --base 5884faa160c81a611608d46c52cc39b10fc381db: bo qua baseline: tep _acceptance/autonomy-change-skill/rang/skill-gone.mjs co o cay dang kiem nhung chua co o merge-base 5884faa160c81a611608d46c52cc39b10fc381db — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/autonomy-change-skill/rang/guard-shapes.mjs: bo qua baseline: tep _acceptance/autonomy-change-skill/rang/guard-shapes.mjs co o cay dang kiem nhung chua co o merge-base 5884faa160c81a611608d46c52cc39b10fc381db — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/autonomy-change-skill/rang/guard-real.mjs --base 5884faa160c81a611608d46c52cc39b10fc381db: bo qua baseline: tep _acceptance/autonomy-change-skill/rang/guard-real.mjs co o cay dang kiem nhung chua co o merge-base 5884faa160c81a611608d46c52cc39b10fc381db — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/autonomy-change-skill/rang/change-set.mjs --base 5884faa160c81a611608d46c52cc39b10fc381db: bo qua baseline: tep _acceptance/autonomy-change-skill/rang/change-set.mjs co o cay dang kiem nhung chua co o merge-base 5884faa160c81a611608d46c52cc39b10fc381db — eval moi, chay tren code cu khong phan biet gi
- node --test _acceptance/autonomy-change-skill/rang/two-way.mjs: bo qua baseline: tep _acceptance/autonomy-change-skill/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 5884faa160c81a611608d46c52cc39b10fc381db — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E1-E6 all passed; no judgment items, no stochastic evals. Verdict PASS.

### Re-pin lần 1 — 2026-12-01, do main moved on (PR #154 merged) and was merged into the branch
run_id: repin-20261201T095731Z-89208
sha: cbc85bb9b3f9f0eda5db82c00200998da4a4446e · suites: 3 lệnh exit 0 · evals: 6/6 eval máy đạt kỳ vọng · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL)
