---
schema_version: 2
feature_slug: upgrade-design-assembly-0-109-0
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 7a7c01f893ebbd8be3f78200feee5f3f1e89b233
human_signoff: Manh Phan 2026-12-02
---

# Evidence Report: upgrade-design-assembly-0-109-0

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-2 | script | PASS |
| E4 | AC-3 | script | PASS |
| E5 | AC-3 | script | PASS |
| E6 | AC-4 | script | PASS |
| E7 | AC-4 | script | PASS |
| E8 | AC-5 | script | PASS |
| E9 | AC-5 | script | PASS |
| E10 | AC-6 | script | PASS |
| E11 | AC-6 | script | PASS |
| E12 | AC-7 | script | PASS |
| E13 | AC-7 | script | PASS |
| E14 | AC-8 | script | PASS |
| E15 | AC-8 | script | PASS |
| E16 | AC-9 | script | PASS |
| E17 | AC-9 | script | PASS |

## Evidence

- eval: E1
  run_id: r1-l1-1-20261201171807
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-01T17:18:07Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- eval: E2
  run_id: r1-l2-1-20261201171807
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-design-assembly-0-109-0/rang/gate-lines.mjs
  verified_at: 2026-12-01T17:18:07Z
  output: |
    gate: the gate holds 27 decisions by 42 checks; determinism rate 65/77, 27 held and 38 claimed (at 7a7c01f893eb)

- eval: E3
  run_id: minted-upgrade-design-assembly-0-109-0-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-design-assembly-0-109-0/rang/two-way.mjs
  verified_at: 2026-12-01T17:18:07Z
  output: |
    held: gate-lines without one check of color-contrast (red)

- eval: E4
  run_id: minted-upgrade-design-assembly-0-109-0-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-design-assembly-0-109-0/rang/tool-tree.mjs
  verified_at: 2026-12-01T17:18:07Z
  output: |
    tool: tools/design-assembly is the plugin's version 0.109.0, 64 files, tree 1bd3ffb1ab3b; the stamp says the same; mk/design-assembly.mk is the template's; the installed plugin is 0.109.0, names that tree in its release ledger and its templ

- eval: E5
  run_id: minted-upgrade-design-assembly-0-109-0-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-design-assembly-0-109-0/rang/two-way.mjs
  verified_at: 2026-12-01T17:18:07Z
  output: |
    held: tool-tree without the plugin folder (red)

- eval: E6
  run_id: r1-l6-1-20261201171807
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-design-assembly-0-109-0/rang/decision-states.mjs
  verified_at: 2026-12-01T17:18:07Z
  output: |
    states: aebe4210 (0.76.0) says 64/76 and HEAD (0.109.0) says 65/77; each of the 76 decisions of aebe4210 has the same state on both; the one new decision, structure-first, is held (at 7a7c01f893eb)

- eval: E7
  run_id: minted-upgrade-design-assembly-0-109-0-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-design-assembly-0-109-0/rang/two-way.mjs
  verified_at: 2026-12-01T17:18:07Z
  output: |
    held: decision-states with a second new decision (red)

- eval: E8
  run_id: minted-upgrade-design-assembly-0-109-0-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-design-assembly-0-109-0/rang/audit.mjs
  verified_at: 2026-12-01T17:18:07Z
  output: |
    audit: coverage: 53 of 71 core decisions answered (19 held and re-run here, 27 claimed and not re-run, 7 recorded) (at 7a7c01f893eb)

- eval: E9
  run_id: minted-upgrade-design-assembly-0-109-0-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-design-assembly-0-109-0/rang/two-way.mjs
  verified_at: 2026-12-01T17:18:07Z
  output: |
    held: audit without the row error-copy (red)

- eval: E10
  run_id: minted-upgrade-design-assembly-0-109-0-E10-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-design-assembly-0-109-0/rang/structure-row.mjs
  verified_at: 2026-12-01T17:18:07Z
  output: |
    structure: the ledger row structure-first is closed, layer templates, held by tool:tools/design-assembly/check.mjs; design/theme.json has one structure-first check on design/screens.yaml and ontology; without it the gate is red: structure-f

- eval: E11
  run_id: minted-upgrade-design-assembly-0-109-0-E11-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-design-assembly-0-109-0/rang/two-way.mjs
  verified_at: 2026-12-01T17:18:07Z
  output: |
    held: structure-row with two checks (red)

- eval: E12
  run_id: r1-l12-1-20261201171807
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-design-assembly-0-109-0/rang/icon-set.mjs
  verified_at: 2026-12-01T17:18:07Z
  output: |
    icons: design/sources/lucide-react.json pins lucide-react 1.70.0 as the lockfile does, licence ISC as the installed package says; the owner kept it (Manh Phan, 2026-12-01); the gate's owner-calls check is green (at 7a7c01f893eb)

- eval: E13
  run_id: r1-l13-1-20261201171807
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-design-assembly-0-109-0/rang/two-way.mjs
  verified_at: 2026-12-01T17:18:07Z
  output: |
    held: icon-set with the answer gone (red)

- eval: E14
  run_id: minted-upgrade-design-assembly-0-109-0-E14-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-design-assembly-0-109-0/rang/shallow.mjs
  verified_at: 2026-12-01T17:18:07Z
  output: |
    shallow: tests/ci-ban-sao-nong.test.ts passes with structure-first in FALLS_BACK; a depth-1 clone of HEAD is shallow, its design gate exits 0 and says 27 by 42, and a commit there that adds an action to ontology/actions.yaml with no row of ...

- eval: E15
  run_id: minted-upgrade-design-assembly-0-109-0-E15-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-design-assembly-0-109-0/rang/two-way.mjs
  verified_at: 2026-12-01T17:18:07Z
  output: |
    held: shallow with a change that adds no action (red)

- eval: E16
  run_id: minted-upgrade-design-assembly-0-109-0-E16-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-design-assembly-0-109-0/rang/change-list.mjs
  verified_at: 2026-12-01T17:18:07Z
  output: |
    changes: the adopt commit changes its 41 files and the keep commit its 2; the branch changes nothing beyond them and this record (at 7a7c01f893eb)

- eval: E17
  run_id: minted-upgrade-design-assembly-0-109-0-E17-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-design-assembly-0-109-0/rang/two-way.mjs
  verified_at: 2026-12-01T17:18:07Z
  output: |
    held: change-list once merged (green)

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-upgrade-design-assembly-0-109-0-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-01T17:18:07Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-upgrade-design-assembly-0-109-0-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-01T17:18:07Z

## Known limits

## Ngoài hợp đồng

Có 7 phát hiện ngoài hợp đồng, xem review-findings.md để người quyết ở Cổng 2.

## Analyst

Không có eval nào được xác nhận là không-phân-biệt: baseline không đo được cho mọi eval (đều n-a), nên chưa thể kết luận eval nào đỏ trên code cũ. Không có phán đoán judgment nào (mọi eval là script), nên không có panel judge.

### Baseline khong do

- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu
- node _acceptance/upgrade-design-assembly-0-109-0/rang/gate-lines.mjs: bo qua baseline: tep _acceptance/upgrade-design-assembly-0-109-0/rang/gate-lines.mjs co o cay dang kiem nhung chua co o merge-base aebe4210ab20ca4954045fa2e0373a12beb01868 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-design-assembly-0-109-0/rang/two-way.mjs --only gate-lines: bo qua baseline: tep _acceptance/upgrade-design-assembly-0-109-0/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base aebe4210ab20ca4954045fa2e0373a12beb01868 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-design-assembly-0-109-0/rang/tool-tree.mjs: bo qua baseline: tep _acceptance/upgrade-design-assembly-0-109-0/rang/tool-tree.mjs co o cay dang kiem nhung chua co o merge-base aebe4210ab20ca4954045fa2e0373a12beb01868 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-design-assembly-0-109-0/rang/two-way.mjs --only tool-tree: bo qua baseline: tep _acceptance/upgrade-design-assembly-0-109-0/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base aebe4210ab20ca4954045fa2e0373a12beb01868 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-design-assembly-0-109-0/rang/decision-states.mjs: bo qua baseline: tep _acceptance/upgrade-design-assembly-0-109-0/rang/decision-states.mjs co o cay dang kiem nhung chua co o merge-base aebe4210ab20ca4954045fa2e0373a12beb01868 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-design-assembly-0-109-0/rang/two-way.mjs --only decision-states: bo qua baseline: tep _acceptance/upgrade-design-assembly-0-109-0/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base aebe4210ab20ca4954045fa2e0373a12beb01868 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-design-assembly-0-109-0/rang/audit.mjs: bo qua baseline: tep _acceptance/upgrade-design-assembly-0-109-0/rang/audit.mjs co o cay dang kiem nhung chua co o merge-base aebe4210ab20ca4954045fa2e0373a12beb01868 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-design-assembly-0-109-0/rang/two-way.mjs --only audit: bo qua baseline: tep _acceptance/upgrade-design-assembly-0-109-0/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base aebe4210ab20ca4954045fa2e0373a12beb01868 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-design-assembly-0-109-0/rang/structure-row.mjs: bo qua baseline: tep _acceptance/upgrade-design-assembly-0-109-0/rang/structure-row.mjs co o cay dang kiem nhung chua co o merge-base aebe4210ab20ca4954045fa2e0373a12beb01868 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-design-assembly-0-109-0/rang/two-way.mjs --only structure-row: bo qua baseline: tep _acceptance/upgrade-design-assembly-0-109-0/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base aebe4210ab20ca4954045fa2e0373a12beb01868 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-design-assembly-0-109-0/rang/icon-set.mjs: bo qua baseline: tep _acceptance/upgrade-design-assembly-0-109-0/rang/icon-set.mjs co o cay dang kiem nhung chua co o merge-base aebe4210ab20ca4954045fa2e0373a12beb01868 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-design-assembly-0-109-0/rang/two-way.mjs --only icon-set: bo qua baseline: tep _acceptance/upgrade-design-assembly-0-109-0/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base aebe4210ab20ca4954045fa2e0373a12beb01868 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-design-assembly-0-109-0/rang/shallow.mjs: bo qua baseline: tep _acceptance/upgrade-design-assembly-0-109-0/rang/shallow.mjs co o cay dang kiem nhung chua co o merge-base aebe4210ab20ca4954045fa2e0373a12beb01868 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-design-assembly-0-109-0/rang/two-way.mjs --only shallow: bo qua baseline: tep _acceptance/upgrade-design-assembly-0-109-0/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base aebe4210ab20ca4954045fa2e0373a12beb01868 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-design-assembly-0-109-0/rang/change-list.mjs: bo qua baseline: tep _acceptance/upgrade-design-assembly-0-109-0/rang/change-list.mjs co o cay dang kiem nhung chua co o merge-base aebe4210ab20ca4954045fa2e0373a12beb01868 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-design-assembly-0-109-0/rang/two-way.mjs --only change-list: bo qua baseline: tep _acceptance/upgrade-design-assembly-0-109-0/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base aebe4210ab20ca4954045fa2e0373a12beb01868 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: tất cả 17 eval đạt, hai lệnh suite xanh. PASS.
