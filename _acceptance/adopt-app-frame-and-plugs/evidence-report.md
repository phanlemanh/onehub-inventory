---
schema_version: 2
feature_slug: adopt-app-frame-and-plugs
verdict: REJECT
failed_evals: ["E1"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 330f756d441a78322f5ddb5987f9d2690762a137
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

Lệnh fail không gắn eval: không có. Lệnh `make check` fail đã gắn với E1.

## Evidence

- eval: E1
  run_id: minted-adopt-app-frame-and-plugs-E1-r2
  exit_code: 2
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-17T05:28:43Z
  output: |
    Vitest caught 1 unhandled error during the test run.
    Error: write EPIPE (Serialized Error: errno -32, code EPIPE, syscall write)
    origin: tools/deploy/dat-khoa.test.ts:108 (child.stdin.end(answers.join("\n") + "\n"))
    last test before the error: "E1 · staging lần đầu: sáu lần secret set, không tên nào khác, không giá trị nào lộ"
    Test Files  1 failed | 380 passed (381)
    Tests  1 failed | 6927 passed | 2 skipped (6930)
    Errors  1 error
    make: *** [test] Error 1
    Dòng 'design-assembly: 28 decisions held by 47 checks, each seen failing on a changed copy' không có trong đầu ra: make check dừng ở bước test, chưa tới cổng design-assembly.

- eval: E2
  run_id: minted-adopt-app-frame-and-plugs-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/adopt-app-frame-and-plugs/rang/chay.sh
  verified_at: 2026-12-17T05:28:43Z
  output: |
    frame: src/app/(app)/layout.tsx draws AppShell with every slot the page requires

- eval: E3
  run_id: minted-adopt-app-frame-and-plugs-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/adopt-app-frame-and-plugs/rang/chay.sh
  verified_at: 2026-12-17T05:28:43Z
  output: |
    plugs: 3 plug rows name their plug, each kept by Phan Le Manh in a marked answer

- eval: E4
  run_id: minted-adopt-app-frame-and-plugs-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/adopt-app-frame-and-plugs/rang/chay.sh
  verified_at: 2026-12-17T05:28:43Z
  output: |
    rules: 2 chosen plugs each name their skill (design:ux-copy, axe-core)

- eval: E5
  run_id: minted-adopt-app-frame-and-plugs-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/adopt-app-frame-and-plugs/rang/chay.sh
  verified_at: 2026-12-17T05:28:43Z
  output: |
    audit: P3 of design-assembly 0.140.2 names no src/components/templates/app-shell.tsx

- eval: E6
  run_id: minted-adopt-app-frame-and-plugs-E6-r2
  exit_code: 0
  baseline: green
  verifier: config:executors.test.proof_gate
  verified_at: 2026-12-17T05:28:43Z
  output: |
    npx vitest run tools/proof_gate --coverage.enabled=false --reporter=verbose
    (đầu ra rỗng sau khi cắt; lệnh kết thúc thành công)

- eval: E7
  run_id: minted-adopt-app-frame-and-plugs-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/adopt-app-frame-and-plugs/rang/chay.sh
  verified_at: 2026-12-17T05:28:43Z
  output: |
    shape now: the commit under test differs from origin/main by 31 files, none under src/, and the same 3 rows

- eval: E8
  run_id: minted-adopt-app-frame-and-plugs-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/adopt-app-frame-and-plugs/rang/chay.sh
  verified_at: 2026-12-17T05:28:43Z
  output: |
    ℹ duration_ms 31100.781375

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-adopt-app-frame-and-plugs-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-17T05:28:43Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-adopt-app-frame-and-plugs-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-12-17T05:28:43Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh cả trên HEAD lẫn baseline):
- E6: `npx vitest run tools/proof_gate --coverage.enabled=false --reporter=verbose` xanh trên cả hai cây, nên chỉ chứng minh bộ đo, không chứng minh tính năng mới. Đây là regression-guard, cần xác nhận là có chủ ý.

Baseline khong do:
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

Round 1: bị REJECT (xem commit e38303cba, ghi vòng 1 của adopt-app-frame-and-plugs). Returned to implementation.
Round 2: E1 failed — `make check` dừng ở bước test: một lỗi chưa bắt (write EPIPE) ở tools/deploy/dat-khoa.test.ts:108 làm vitest báo 1 tệp hỏng và 1 lỗi, nên cổng design-assembly chưa chạy tới. E2 đến E8 và hai lệnh suite xanh. Returned to implementation.
