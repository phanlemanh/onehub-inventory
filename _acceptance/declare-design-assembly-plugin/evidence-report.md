---
schema_version: 2
feature_slug: declare-design-assembly-plugin
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 2030f6a0ab45326dee7d4adc8155350a153f1ad8
human_signoff: Manh Phan 2026-12-02
---

# Evidence Report: declare-design-assembly-plugin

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

## Evidence

- eval: E1
  run_id: r1-l1-1-20261202050439
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-02T05:04:39Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- eval: E2
  run_id: minted-declare-design-assembly-plugin-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/declare-design-assembly-plugin/rang/do.mjs
  verified_at: 2026-12-02T05:04:39Z
  output: |
    settings: .claude/settings.json gains design-assembly@design-assembly and the marketplace phanlemanh/design-assembly, nothing else; permissions, hooks and .mcp.json are as at 47a61c12; the installed manifests name design-assembly@design-ass

- eval: E3
  run_id: minted-declare-design-assembly-plugin-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/declare-design-assembly-plugin/rang/two-way.mjs
  verified_at: 2026-12-02T05:04:39Z
  output: |
    held: settings with the plugin not enabled (red: settings: design-assembly@design-assembly is not enabled)

- eval: E4
  run_id: minted-declare-design-assembly-plugin-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/declare-design-assembly-plugin/rang/do.mjs
  verified_at: 2026-12-02T05:04:39Z
  output: |
    ledger: design/decisions.yaml gains 4 rows (repo-declares, plug-reference, plug-screen-build, plug-design-review), each the owner's answer keep by Manh Phan on 2026-12-02 as the waiting list held it; those questions left the waiting list

- eval: E5
  run_id: minted-declare-design-assembly-plugin-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/declare-design-assembly-plugin/rang/two-way.mjs
  verified_at: 2026-12-02T05:04:39Z
  output: |
    held: ledger with an answered question still waits (red: ledger: plug-reference still waits)

- eval: E6
  run_id: minted-declare-design-assembly-plugin-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/declare-design-assembly-plugin/rang/do.mjs
  verified_at: 2026-12-02T05:04:39Z
  output: |
    again: init run again on HEAD with the same answer writes no byte (at ebc6d145d22b)

- eval: E7
  run_id: r1-l7-1-20261202050439
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/declare-design-assembly-plugin/rang/two-way.mjs
  verified_at: 2026-12-02T05:04:39Z
  output: |
    held: again with the declaration taken back to main (red: again: init run again on HEAD with the same answer writes .claude/settings.json, design/decisions.yaml, design/waiting/plug-design-review.json, design/waiting/plug-reference.json, de

- eval: E8
  run_id: minted-declare-design-assembly-plugin-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/declare-design-assembly-plugin/rang/do.mjs
  verified_at: 2026-12-02T05:04:39Z
  output: |
    changes: from where it leaves main the branch changes 19 files, all in the matrix (at ebc6d145d22b)

- eval: E9
  run_id: minted-declare-design-assembly-plugin-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/declare-design-assembly-plugin/rang/two-way.mjs
  verified_at: 2026-12-02T05:04:39Z
  output: |
    held: changes with a file outside the matrix (red: changes: the branch changes README.md, outside the matrix)

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-declare-design-assembly-plugin-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-02T05:04:39Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-declare-design-assembly-plugin-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-02T05:04:39Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — mọi eval feature đều red trên baseline (có phân biệt). Lưu ý: không eval nào đo được baseline (tất cả n-a), xem mục dưới.

Baseline khong do

- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu
- node _acceptance/declare-design-assembly-plugin/rang/do.mjs settings: bo qua baseline: tep _acceptance/declare-design-assembly-plugin/rang/do.mjs co o cay dang kiem nhung chua co o merge-base 47a61c123d688b4ff77dccda05cf9cb069b2781c — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/declare-design-assembly-plugin/rang/two-way.mjs --only settings: bo qua baseline: tep _acceptance/declare-design-assembly-plugin/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 47a61c123d688b4ff77dccda05cf9cb069b2781c — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/declare-design-assembly-plugin/rang/do.mjs ledger: bo qua baseline: tep _acceptance/declare-design-assembly-plugin/rang/do.mjs co o cay dang kiem nhung chua co o merge-base 47a61c123d688b4ff77dccda05cf9cb069b2781c — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/declare-design-assembly-plugin/rang/two-way.mjs --only ledger: bo qua baseline: tep _acceptance/declare-design-assembly-plugin/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 47a61c123d688b4ff77dccda05cf9cb069b2781c — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/declare-design-assembly-plugin/rang/do.mjs again: bo qua baseline: tep _acceptance/declare-design-assembly-plugin/rang/do.mjs co o cay dang kiem nhung chua co o merge-base 47a61c123d688b4ff77dccda05cf9cb069b2781c — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/declare-design-assembly-plugin/rang/two-way.mjs --only again: bo qua baseline: tep _acceptance/declare-design-assembly-plugin/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 47a61c123d688b4ff77dccda05cf9cb069b2781c — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/declare-design-assembly-plugin/rang/do.mjs changes: bo qua baseline: tep _acceptance/declare-design-assembly-plugin/rang/do.mjs co o cay dang kiem nhung chua co o merge-base 47a61c123d688b4ff77dccda05cf9cb069b2781c — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/declare-design-assembly-plugin/rang/two-way.mjs --only changes: bo qua baseline: tep _acceptance/declare-design-assembly-plugin/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 47a61c123d688b4ff77dccda05cf9cb069b2781c — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E1-E9 đều đạt, không eval nào hỏng; lệnh suite npm run build và DATABASE_URL= make e2e xanh. Chuyển sang Cổng 2.

### Re-pin lần 1 — 2026-12-02, do lấy main sau khi #162 gộp
run_id: repin-20261202T055214Z-96696
sha: 2030f6a0ab45326dee7d4adc8155350a153f1ad8 · suites: 3 lệnh exit 0 · evals: 9/9 eval máy đạt kỳ vọng · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL)
