---
schema_version: 2
feature_slug: adopt-app-frame-and-plugs
verdict: REJECT
failed_evals: ["E1"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 8807d0eafb18b11a6db5c905c0fd886481c79b0e
human_signoff:
---

# Evidence Report: adopt-app-frame-and-plugs

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | FAIL |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | test | PASS |
| E7 | AC-7 | script | PASS |
| E8 | AC-2 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-adopt-app-frame-and-plugs-E1-r1
  exit_code: 2
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-17T03:05:50Z
  output: |
    FAIL tests/vai-man-so-man.test.ts > so-man-du-cua-vao > pha: a missing entry rule, an unknown action, a built screen gated by a planned action
    Error: Test timed out in 20000ms.
    Test Files  1 failed | 380 passed (381)
    Tests  1 failed | 6924 passed | 2 skipped (6927)
    Duration  345.30s
    make: *** [test] Error 1

- eval: E2
  run_id: minted-adopt-app-frame-and-plugs-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/adopt-app-frame-and-plugs/rang/chay.sh
  verified_at: 2026-12-17T03:05:50Z
  output: |
    frame: design/patterns/app-frame.md names src/components/templates/app-shell.tsx; the owner kept it in a marked answer

- eval: E3
  run_id: minted-adopt-app-frame-and-plugs-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/adopt-app-frame-and-plugs/rang/chay.sh
  verified_at: 2026-12-17T03:05:50Z
  output: |
    plugs: 3 plug rows name their plug, each kept by Phan Le Manh in a marked answer

- eval: E4
  run_id: minted-adopt-app-frame-and-plugs-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/adopt-app-frame-and-plugs/rang/chay.sh
  verified_at: 2026-12-17T03:05:50Z
  output: |
    rules: 2 chosen plugs each name their skill (design:ux-copy, axe-core)

- eval: E5
  run_id: minted-adopt-app-frame-and-plugs-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/adopt-app-frame-and-plugs/rang/chay.sh
  verified_at: 2026-12-17T03:05:50Z
  output: |
    audit: P3 of design-assembly 0.140.2 names no src/components/templates/app-shell.tsx

- eval: E6
  run_id: minted-adopt-app-frame-and-plugs-E6-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.test.proof_gate
  verified_at: 2026-12-17T03:05:50Z
  output: |
    npx vitest run tools/proof_gate: all tests passed, 0 failed

- eval: E7
  run_id: minted-adopt-app-frame-and-plugs-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/adopt-app-frame-and-plugs/rang/chay.sh
  verified_at: 2026-12-17T03:05:50Z
  output: |
    shape: 10 files changed, none under src/; the ledger gained the 3 plug rows and nothing else

- eval: E8
  run_id: minted-adopt-app-frame-and-plugs-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/adopt-app-frame-and-plugs/rang/chay.sh
  verified_at: 2026-12-17T03:05:50Z
  output: |
    two-way run finished with no failing case (duration_ms 22823.699833)

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-adopt-app-frame-and-plugs-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-17T03:05:50Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-adopt-app-frame-and-plugs-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 2
  verified_at: 2026-12-17T03:05:50Z
  note: lệnh này không gắn eval nào. 1 bài hỏng ở màn rộng 414, tests/e2e/anh-can.spec.ts dòng 300, E11 (sau khi gỡ ảnh cuối, ô «Thêm ảnh» phải nhận tiêu điểm; ô đếm thẻ ảnh không về 0 như mong đợi). 2353 bài đạt, 2586 bỏ qua. gac-hydration: 0 cảnh báo; gac-bien-dich: 0 dòng biên dịch.

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh cả trên HEAD lẫn baseline):
- npx vitest run tools/proof_gate --coverage.enabled=false --reporter=verbose (E6): xanh cả hai phía, chứng minh bộ chạy chứ không chứng minh tính năng. Cần viết lại để assert hành vi mới, hoặc xác nhận là regression-guard có chủ ý.

Baseline không đo:
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu
- bash _acceptance/adopt-app-frame-and-plugs/rang/chay.sh frame: bo qua baseline: tep _acceptance/adopt-app-frame-and-plugs/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 89a903b2f909046ea81bbd3023e97a9917dd0d55 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/adopt-app-frame-and-plugs/rang/chay.sh plugs: bo qua baseline: tep _acceptance/adopt-app-frame-and-plugs/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 89a903b2f909046ea81bbd3023e97a9917dd0d55 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/adopt-app-frame-and-plugs/rang/chay.sh rules: bo qua baseline: tep _acceptance/adopt-app-frame-and-plugs/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 89a903b2f909046ea81bbd3023e97a9917dd0d55 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/adopt-app-frame-and-plugs/rang/chay.sh audit: bo qua baseline: tep _acceptance/adopt-app-frame-and-plugs/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 89a903b2f909046ea81bbd3023e97a9917dd0d55 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/adopt-app-frame-and-plugs/rang/chay.sh shape: bo qua baseline: tep _acceptance/adopt-app-frame-and-plugs/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 89a903b2f909046ea81bbd3023e97a9917dd0d55 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/adopt-app-frame-and-plugs/rang/chay.sh two-way: bo qua baseline: tep _acceptance/adopt-app-frame-and-plugs/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 89a903b2f909046ea81bbd3023e97a9917dd0d55 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E1 failed — make check dừng ở bước test: một bài của tests/vai-man-so-man.test.ts hết thời gian 20 giây trong lượt chạy toàn bộ 381 tệp (345 giây). Thêm vào đó lệnh suite DATABASE_URL= make e2e có 1 bài hỏng ở màn 414 (tests/e2e/anh-can.spec.ts E11), lệnh này không gắn eval nào. Returned to implementation.
