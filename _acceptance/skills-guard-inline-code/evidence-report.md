---
schema_version: 2
feature_slug: skills-guard-inline-code
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: f6f4e3e5c005759a7f66fad4fadf733791574e6d
human_signoff:
---

# Evidence Report: skills-guard-inline-code

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-4 | script | PASS |
| E6 | AC-5 | script | PASS |
| E7 | AC-6 | script | PASS |
| E8 | AC-7 | script | PASS |

## Evidence

- eval: E1
  run_id: r1-l1-1-20261201130857
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-01T13:08:57Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- eval: E2
  run_id: r1-l2-1-20261201130857
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/skills-guard-inline-code/rang/inline-shapes.mjs
  verified_at: 2026-12-01T13:08:57Z
  output: |
    inline-shapes: tests/skills-leave-governance.test.ts reports each of the 7 inline-code writes at its file:1 by name and nothing else of it, and the guard of fcd94376 reports the control line as cp and none of the 7

- eval: E3
  run_id: minted-skills-guard-inline-code-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/skills-guard-inline-code/rang/inline-shapes.mjs
  verified_at: 2026-12-01T13:08:57Z
  output: |
    inline-shapes: tests/skills-leave-governance.test.ts passes on a tree of the 6 inline-code read-only lines and names none of them

- eval: E4
  run_id: r1-l4-1-20261201130857
  exit_code: 0
  baseline: green
  verifier: _acceptance/autonomy-change-skill/rang/guard-shapes.mjs
  verified_at: 2026-12-01T13:08:57Z
  output: |
    guard-shapes: tests/skills-leave-governance.test.ts reports each of the 13 write shapes at its file:1 by name, leaves the 9 read-only lines and an untracked writing skill under .claude/worktrees/ alone, and passes on the tree without the write shapes

- eval: E5
  run_id: minted-skills-guard-inline-code-E5-r1
  exit_code: 0
  baseline: green
  verifier: _acceptance/autonomy-change-skill/rang/guard-real.mjs
  verified_at: 2026-12-01T13:08:57Z
  output: |
    guard-real: tests/skills-leave-governance.test.ts passes on a clean copy of HEAD and fails on the same copy with .claude/skills/autonomy-change/SKILL.md back from the base, naming .claude/skills/autonomy-change/SKILL.md:90

- eval: E6
  run_id: r1-l6-1-20261201130857
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/skills-guard-inline-code/rang/unit-cases.mjs
  verified_at: 2026-12-01T13:08:57Z
  output: |
    unit-cases: tests/skills-leave-governance.test.ts passes with a passing case named for each of the 7 inline-code writes and each of the 6 inline-code read-only lines, keeps the 13 write cases and 9 read cases of the base passing, none failed or skipped

- eval: E7
  run_id: minted-skills-guard-inline-code-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/skills-guard-inline-code/rang/change-set.mjs
  verified_at: 2026-12-01T13:08:57Z
  output: |
    change-set: from fcd94376 the pull request changes tests/skills-leave-governance.test.ts and otherwise only this dossier, its design doc, its plan and new wiki log entries

- eval: E8
  run_id: r1-l8-1-20261201130857
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/skills-guard-inline-code/rang/two-way.mjs
  verified_at: 2026-12-01T13:08:57Z
  output: |
    node --test two-way.mjs finished with all 5 cases passing; duration_ms 17673.567209

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-skills-guard-inline-code-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-01T13:08:57Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-skills-guard-inline-code-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-01T13:08:57Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh trên cả HEAD lẫn baseline; chứng minh bộ đo, không phải tính năng; xác nhận là regression-guard có chủ ý hoặc viết lại):
- E4: node _acceptance/autonomy-change-skill/rang/guard-shapes.mjs
- E5: node _acceptance/autonomy-change-skill/rang/guard-real.mjs --base 5884faa160c81a611608d46c52cc39b10fc381db

Baseline khong do
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu
- node _acceptance/skills-guard-inline-code/rang/inline-shapes.mjs --part writes: bo qua baseline: tep _acceptance/skills-guard-inline-code/rang/inline-shapes.mjs co o cay dang kiem nhung chua co o merge-base fcd94376396bdb4775f8216eaeeaf36ffbc0eca0 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/skills-guard-inline-code/rang/inline-shapes.mjs --part reads: bo qua baseline: tep _acceptance/skills-guard-inline-code/rang/inline-shapes.mjs co o cay dang kiem nhung chua co o merge-base fcd94376396bdb4775f8216eaeeaf36ffbc0eca0 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/skills-guard-inline-code/rang/unit-cases.mjs: bo qua baseline: tep _acceptance/skills-guard-inline-code/rang/unit-cases.mjs co o cay dang kiem nhung chua co o merge-base fcd94376396bdb4775f8216eaeeaf36ffbc0eca0 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/skills-guard-inline-code/rang/change-set.mjs --base fcd94376396bdb4775f8216eaeeaf36ffbc0eca0: bo qua baseline: tep _acceptance/skills-guard-inline-code/rang/change-set.mjs co o cay dang kiem nhung chua co o merge-base fcd94376396bdb4775f8216eaeeaf36ffbc0eca0 — eval moi, chay tren code cu khong phan biet gi
- node --test _acceptance/skills-guard-inline-code/rang/two-way.mjs: bo qua baseline: tep _acceptance/skills-guard-inline-code/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base fcd94376396bdb4775f8216eaeeaf36ffbc0eca0 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E1-E8 all passed; no failed eval. Verdict PASS.

### Re-pin lần 1 — 2026-12-01, do main merged in (PR 157: governance/autonomy.yaml, .github/CODEOWNERS) after the graded commit 81a1b052
run_id: repin-20261201T134742Z-52257
sha: f6f4e3e5c005759a7f66fad4fadf733791574e6d · suites: 3 lệnh exit 0 · evals: 8/8 eval máy đạt kỳ vọng · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL)
