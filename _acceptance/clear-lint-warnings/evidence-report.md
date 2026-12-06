---
schema_version: 2
feature_slug: clear-lint-warnings
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 073f169f36b1eed2656b372b246ad8f6001c61f2
human_signoff:
---

# Evidence Report: clear-lint-warnings

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E3b | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | judgment | PASS |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | PASS |
| E8 | AC-7 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-clear-lint-warnings-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/clear-lint-warnings/rang/lint-zero.mjs
  verified_at: 2026-12-04T01:10:04Z
  output: |
    lint-zero: 0 errors, 0 warnings in 1047 files

- eval: E2
  run_id: minted-clear-lint-warnings-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/clear-lint-warnings/rang/scope-matrix.mjs
  verified_at: 2026-12-04T01:10:04Z
  output: |
    scope-matrix: 14 of 14 cases report the rules of the matrix

- eval: E3
  run_id: minted-clear-lint-warnings-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-04T01:10:04Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- eval: E3b
  run_id: minted-clear-lint-warnings-E3b-r1
  exit_code: 0
  baseline: red
  verifier: config:executors.script.build
  verified_at: 2026-12-04T01:10:04Z
  output: |
    (npm run build finished with no trailing output)

- eval: E4
  run_id: minted-clear-lint-warnings-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/clear-lint-warnings/rang/probes-untouched.mjs
  verified_at: 2026-12-04T01:10:04Z
  output: |
    probes-untouched: no file of another record changed since 890d1c3f

- eval: E5
  judged_by: judge panel (fresh context), three lenses
  verdict: PASS
  rationale: Panel proposal. Both copy-check statements in tests/e2e/sheet.spec.ts expect the exact message from checkCopied, and no expect statement lacks the call of the comparison. Votes are listed below.
  human_override:  # chi nguoi ghi

  Judge votes (proposal, for the human to confirm at Gate 2):
  - domain-correctness: PASS — AC-2 and E2 require the copied text to carry no header line and no row-number column, and two broken cases (raw string, string with an extra header line) must assert the message 'copied text differs from the selected cells'. checkCopied throws that message when the strings differ. The test 'copies what the cells show' has two expect statements with a copy that has an extra header line, one with a '#' column (line 208) and one without (line 211), both in the form expect(() => checkCopied(...)).toThrow("copied text differs from the selected cells"). The whole file was read and no expect statement lacks its call.
  - operational-feasibility: PASS — checkCopied (lines 185-190) throws the exact message when the two strings differ. Both expect statements at lines 208-213 use the full call with toThrow. Every toThrow in the file has parentheses; the closest to a missing call is the not.toThrow at line 1290 and it has its parentheses.
  - spec-alignment: PASS — AC-2 and E2 forbid a header line and a row-number column in the copied text and require the broken case to assert the message. The two expect statements at lines 208-213 wrap the call in a function and call toThrow with that message, one with the '#' column and one without. No expect statement lacks the call of the comparison.

- eval: E6
  run_id: minted-clear-lint-warnings-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/clear-lint-warnings/rang/two-way.mjs
  verified_at: 2026-12-04T01:10:04Z
  output: |
    ℹ duration_ms 46965.906

- eval: E7
  run_id: minted-clear-lint-warnings-E7-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-04T01:10:04Z
  output: |
    2 tệp giao diện ngoài bản đồ

- eval: E8
  run_id: minted-clear-lint-warnings-E8-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-04T01:10:04Z
  output: |
    (design floor reported nothing)

### Lệnh suite (hồi quy)

- cmd: DATABASE_URL= make e2e
  run_id: b6xpuqu0o
  exit_code: 0
  verified_at: 2026-12-04T01:10:04Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh cả trên HEAD lẫn baseline, chứng minh harness chứ không phải feature; hoặc là regression-guard có chủ ý):
- E7: design-floor-khuon --kiem, baseline green
- E8: design-floor-s4, baseline green

Baseline khong do
- node _acceptance/clear-lint-warnings/rang/lint-zero.mjs: bo qua baseline: tep _acceptance/clear-lint-warnings/rang/lint-zero.mjs co o cay dang kiem nhung chua co o merge-base 890d1c3feabf374f9040544dcfcef0232928b92a — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/clear-lint-warnings/rang/scope-matrix.mjs: bo qua baseline: tep _acceptance/clear-lint-warnings/rang/scope-matrix.mjs co o cay dang kiem nhung chua co o merge-base 890d1c3feabf374f9040544dcfcef0232928b92a — eval moi, chay tren code cu khong phan biet gi
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu
- node _acceptance/clear-lint-warnings/rang/probes-untouched.mjs: bo qua baseline: tep _acceptance/clear-lint-warnings/rang/probes-untouched.mjs co o cay dang kiem nhung chua co o merge-base 890d1c3feabf374f9040544dcfcef0232928b92a — eval moi, chay tren code cu khong phan biet gi
- node --test _acceptance/clear-lint-warnings/rang/two-way.mjs: bo qua baseline: tep _acceptance/clear-lint-warnings/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 890d1c3feabf374f9040544dcfcef0232928b92a — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: all evals passed (E1, E2, E3, E3b, E4, E5, E6, E7, E8); no returns to implementation.
