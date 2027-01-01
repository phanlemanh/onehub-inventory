---
schema_version: 2
feature_slug: khoi-an-giu-toi-het-ca
verdict: REJECT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: b04257ff14220b6d21cfabbc586d4b94d908bdf6
human_signoff:
---

# Evidence Report: khoi-an-giu-toi-het-ca

Bốn phép đo riêng của hàng này (E1 tới E4) đều đạt, và `make check` cùng `npm run build` đều xong. Lượt chấm vẫn bị REJECT vì lệnh hồi quy `DATABASE_URL= make e2e` không đạt: một ca đỏ, 3565 ca đạt, 3830 ca bỏ qua. Ca đỏ là `axe, light (2/3)` trong `tests/e2e/ket-ban.spec.ts`, khổ 360. Lệnh này không gắn với eval nào, nên `failed_evals` để trống. Lượt này chưa xác định ca đỏ ấy có liên quan tới thay đổi của hàng hay không.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-4 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-khoi-an-giu-toi-het-ca-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khoi-an-giu-toi-het-ca/rang/chay.sh
  verified_at: 2027-01-01T02:05:28Z
  output: |
    E1: every run went as it had to

- eval: E2
  run_id: minted-khoi-an-giu-toi-het-ca-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khoi-an-giu-toi-het-ca/rang/chay.sh
  verified_at: 2027-01-01T02:05:28Z
  output: |
    E2: every run went as it had to

- eval: E3
  run_id: minted-khoi-an-giu-toi-het-ca-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khoi-an-giu-toi-het-ca/rang/chay.sh
  verified_at: 2027-01-01T02:05:28Z
  output: |
    E3: the pin goes red at a wait of 10000 ms

- eval: E4
  run_id: minted-khoi-an-giu-toi-het-ca-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khoi-an-giu-toi-het-ca/rang/chay.sh
  verified_at: 2027-01-01T02:05:28Z
  output: |
    E4: 3 files, every line as written down, none looser, none touched since; five other changes are each named

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-khoi-an-giu-toi-het-ca-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2027-01-01T02:05:28Z

- cmd: npm run build
  run_id: minted-khoi-an-giu-toi-het-ca-SUITE-build-r1
  exit_code: 0
  verified_at: 2027-01-01T02:05:28Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-khoi-an-giu-toi-het-ca-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 2
  verified_at: 2027-01-01T02:05:28Z

Lệnh không đạt, không gắn eval: `DATABASE_URL= make e2e`. Trích phần cuối đầu ra:

    - Timeout 5000ms exceeded while waiting on the predicate
    at reach (tests/e2e/ket-ban.spec.ts:155:59)
    at tests/e2e/ket-ban.spec.ts:504:24
    1 failed
      [360] › tests/e2e/ket-ban.spec.ts:499:5 › axe, light (2/3)
    3830 skipped
    3565 passed (51.4m)
    gac-hydration: 0 canh bao
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai
    make: *** [e2e] Error 1

## Known limits

## Ngoài hợp đồng

- Một mục mức thấp: phép tự thử của E4 cho việc nới một ngưỡng chờ không đi qua đường đọc thật. Chi tiết và đề xuất ở `review-findings.md`.

## Analyst

none — không eval nào đo được là xanh ở cả hai phía. Baseline của cả bốn eval không đo, nên lượt này cũng không khẳng định được các eval ấy đỏ trên mã cũ bằng phép A/B.

### Baseline khong do

- bash _acceptance/khoi-an-giu-toi-het-ca/rang/chay.sh E1: bo qua baseline: tep _acceptance/khoi-an-giu-toi-het-ca/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f9d60217fe989fd04d02d9db339f6ea5792d7c5f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/khoi-an-giu-toi-het-ca/rang/chay.sh E2: bo qua baseline: tep _acceptance/khoi-an-giu-toi-het-ca/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f9d60217fe989fd04d02d9db339f6ea5792d7c5f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/khoi-an-giu-toi-het-ca/rang/chay.sh E3: bo qua baseline: tep _acceptance/khoi-an-giu-toi-het-ca/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f9d60217fe989fd04d02d9db339f6ea5792d7c5f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/khoi-an-giu-toi-het-ca/rang/chay.sh E4: bo qua baseline: tep _acceptance/khoi-an-giu-toi-het-ca/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f9d60217fe989fd04d02d9db339f6ea5792d7c5f — eval moi, chay tren code cu khong phan biet gi

## Variance

none — không eval nào có nhiều lượt chạy cho kết quả lẫn lộn.

## Iterations

Round 1: E1, E2, E3, E4 đạt; lệnh suite `DATABASE_URL= make e2e` không đạt ở một ca (`ket-ban.spec.ts`, `axe, light (2/3)`, khổ 360, quá hạn chờ 5000 ms). REJECT.
