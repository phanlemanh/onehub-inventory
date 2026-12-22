---
schema_version: 2
feature_slug: cho-ngan-mo-xong-that
verdict: REJECT
failed_evals: [E2, E3, E8]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 50eefc9a6770a0ff9fb4c501ba19396ad01dd3bf
human_signoff:
---

# Evidence Report: cho-ngan-mo-xong-that

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | test | FAIL |
| E3 | AC-3 | test | FAIL |
| E4 | AC-4 | test | PASS |
| E5 | AC-5 | test | PASS |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | test | PASS |
| E8 | AC-8 | script | FAIL |

bo test khong chay: eval do E2, E3 (`make check`, `npm run build`, `DATABASE_URL= make e2e`).

## Evidence

- eval: E1
  run_id: minted-cho-ngan-mo-xong-that-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cho-ngan-mo-xong-that/rang/chay.sh
  verified_at: 2026-12-22T02:25:21Z
  output: |
    12 passed (2.0m)
    __EXIT=0

- eval: E2
  run_id: minted-cho-ngan-mo-xong-that-E2-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/cho-ngan-mo-xong-that/rang/chay.sh
  verified_at: 2026-12-22T02:25:21Z
  output: |
    [1440] › tests/e2e/settle.spec.ts:236:3 › cho ngan, tiem › ngan mo khi khung tre: ham cu tra ve som @cho
    Error: ngan tra ve truoc khi mo xong
    Expected: true
    Received: false
    at tests/e2e/settle.spec.ts:243:89
    1 failed
    15 passed (42.4s)
    __EXIT=1

- eval: E3
  run_id: minted-cho-ngan-mo-xong-that-E3-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/cho-ngan-mo-xong-that/rang/chay.sh
  verified_at: 2026-12-22T02:25:21Z
  output: |
    [360] › tests/e2e/settle.spec.ts:255:3 › cho ngan, tiem › ngan bam tre: ham cu bam hai lan @cho
    Error: expect(received).toBe(expected) // Object.is equality
    Expected: 2
    Received: 3
    - Timeout 20000ms exceeded while waiting on the predicate
    at tests/e2e/settle.spec.ts:261:70
    1 failed
    19 passed (1.2m)
    __EXIT=1

- eval: E4
  run_id: minted-cho-ngan-mo-xong-that-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cho-ngan-mo-xong-that/rang/chay.sh
  verified_at: 2026-12-22T02:25:21Z
  output: |
    12 passed (2.0m)
    __EXIT=0

- eval: E5
  run_id: minted-cho-ngan-mo-xong-that-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cho-ngan-mo-xong-that/rang/chay.sh
  verified_at: 2026-12-22T02:25:21Z
  output: |
    24 passed (1.1m)
    __EXIT=0

- eval: E6
  run_id: r1-l5-1-20261222022521
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cho-ngan-mo-xong-that/rang/chay.sh
  verified_at: 2026-12-22T02:25:21Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E7
  run_id: minted-cho-ngan-mo-xong-that-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cho-ngan-mo-xong-that/rang/chay.sh
  verified_at: 2026-12-22T02:25:21Z
  output: |
    Duration  100.87s (tests 100%)
    __EXIT=0

- eval: E8
  run_id: r1-l7-1-20261222022521
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/cho-ngan-mo-xong-that/rang/chay.sh
  verified_at: 2026-12-22T02:25:21Z
  output: |
    176 skipped
    357 passed (12.3m)
    gac-hydration: 0 canh bao
    tests/e2e tron: ma thoat 1 · tests/e2e-db (noi goi): ma thoat 0
    bai cua 25 noi goi: 1092 · qua 773 · bo qua theo kho man 318 · do 1
    do: tests/e2e/sua-tren-o.spec.ts › phim-giu-nguyen [1440] (failed)
    dung-cay: {"ma":1,"dung":null,"lan":null}
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=1

## Known limits

## Ngoài hợp đồng

## Analyst

none — không eval nào xanh trên cả nhánh lẫn baseline. Baseline không đo eval nào (mọi eval ghi n-a), nên round này cũng chưa chứng được eval nào phân biệt code mới với code cũ.

Baseline khong do

- bash _acceptance/cho-ngan-mo-xong-that/rang/chay.sh E1: bo qua baseline: tep _acceptance/cho-ngan-mo-xong-that/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 51ea28c0a5a16d0fb80d84f5594b30cf7a4a19c9 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cho-ngan-mo-xong-that/rang/chay.sh E2: bo qua baseline: tep _acceptance/cho-ngan-mo-xong-that/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 51ea28c0a5a16d0fb80d84f5594b30cf7a4a19c9 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cho-ngan-mo-xong-that/rang/chay.sh E3: bo qua baseline: tep _acceptance/cho-ngan-mo-xong-that/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 51ea28c0a5a16d0fb80d84f5594b30cf7a4a19c9 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cho-ngan-mo-xong-that/rang/chay.sh E5: bo qua baseline: tep _acceptance/cho-ngan-mo-xong-that/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 51ea28c0a5a16d0fb80d84f5594b30cf7a4a19c9 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cho-ngan-mo-xong-that/rang/chay.sh E6: bo qua baseline: tep _acceptance/cho-ngan-mo-xong-that/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 51ea28c0a5a16d0fb80d84f5594b30cf7a4a19c9 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cho-ngan-mo-xong-that/rang/chay.sh E7: bo qua baseline: tep _acceptance/cho-ngan-mo-xong-that/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 51ea28c0a5a16d0fb80d84f5594b30cf7a4a19c9 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cho-ngan-mo-xong-that/rang/chay.sh E8: bo qua baseline: tep _acceptance/cho-ngan-mo-xong-that/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 51ea28c0a5a16d0fb80d84f5594b30cf7a4a19c9 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — mọi eval round này chạy một lần, không eval nào có pass_rate lẫn.

## Iterations

Round 1: E2, E3, E8 failed. E2: ca đối chứng hàm cũ «ngan mo khi khung tre» khổ 1440 không trả về sớm. E3: ca đối chứng hàm cũ «ngan bam tre» khổ 360 đếm 3 lần bấm thay vì 2. E8: một bài đỏ, tests/e2e/sua-tren-o.spec.ts «phim-giu-nguyen» khổ 1440, chưa xác định nguyên nhân.

Ghi chú: verified_at của các khối là mốc giờ của round (lấy từ run_id của round), không phải giờ riêng từng lệnh.
