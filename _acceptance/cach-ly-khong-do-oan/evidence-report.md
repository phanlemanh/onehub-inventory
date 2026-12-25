---
schema_version: 2
feature_slug: cach-ly-khong-do-oan
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 6e4fdc11e945584e1e9123bb7f8eed754c310371
human_signoff: Phan Le Manh 2026-12-25
---

# Evidence Report: cach-ly-khong-do-oan

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | script | PASS (mang từ vòng 1) |
| E4 | AC-4 | test | PASS |
| E5 | AC-5 | test | PASS |
| E6 | AC-6 | test | PASS |
| E7 | AC-7 | test | PASS |
| E8 | AC-8 | script | PASS |
| E9 | AC-9 | script | PASS (mang từ vòng 1) |
| E10 | AC-10 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-cach-ly-khong-do-oan-E1-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cach-ly-khong-do-oan/bai.sh
  verified_at: 2026-12-24T16:13:39Z
  output: |
    __EXIT=0

- eval: E2
  run_id: minted-cach-ly-khong-do-oan-E2-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cach-ly-khong-do-oan/bai.sh
  verified_at: 2026-12-24T16:13:39Z
  output: |
    __EXIT=0

- eval: E3
  run_id: r1-l3-1-20261224120836
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cach-ly-khong-do-oan/rang/chay.sh
  verified_at: 2026-12-24T12:08:36Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E4
  run_id: minted-cach-ly-khong-do-oan-E4-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cach-ly-khong-do-oan/bai.sh
  verified_at: 2026-12-24T16:13:39Z
  output: |
    __EXIT=0

- eval: E5
  run_id: minted-cach-ly-khong-do-oan-E5-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cach-ly-khong-do-oan/bai.sh
  verified_at: 2026-12-24T16:13:39Z
  output: |
    __EXIT=0

- eval: E6
  run_id: r3-l5-1-20261224161339
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cach-ly-khong-do-oan/bai.sh
  verified_at: 2026-12-24T16:13:39Z
  output: |
    __EXIT=0

- eval: E7
  run_id: minted-cach-ly-khong-do-oan-E7-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cach-ly-khong-do-oan/bai.sh
  verified_at: 2026-12-24T16:13:39Z
  output: |
    __EXIT=0

- eval: E8
  run_id: bww20dhkz
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cach-ly-khong-do-oan/rang/chay.sh
  verified_at: 2026-12-24T16:13:39Z
  output: |
    chay.sh E8: đạt
    __EXIT=0

- eval: E9
  run_id: minted-cach-ly-khong-do-oan-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cach-ly-khong-do-oan/rang/chay.sh
  verified_at: 2026-12-24T12:08:36Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E10
  run_id: r3-l8-1-20261224161339
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cach-ly-khong-do-oan/rang/chay.sh
  verified_at: 2026-12-24T16:13:39Z
  output: |
    chay.sh E10: đạt
    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-cach-ly-khong-do-oan-SUITE-make_check-r3
  exit_code: 0
  verified_at: 2026-12-24T16:13:39Z

- cmd: npm run build
  run_id: minted-cach-ly-khong-do-oan-SUITE-build-r3
  exit_code: 0
  verified_at: 2026-12-24T16:13:39Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-cach-ly-khong-do-oan-SUITE-DATABASE_URL_make_e2e-r3
  exit_code: 0
  verified_at: 2026-12-24T16:13:39Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — không eval nào được thấy xanh trên cả hai phía. Cũng không eval nào được thấy đỏ trên baseline: các eval chạy lại ở round này đều là n-a, hai eval mang sang (E3, E9) không được đo lại, nên round này không có bằng chứng A/B về khả năng phân biệt.

### Baseline khong do

- bash _acceptance/cach-ly-khong-do-oan/bai.sh E1: bo qua baseline: tep _acceptance/cach-ly-khong-do-oan/bai.sh co o cay dang kiem nhung chua co o merge-base f5540d765aea5644358039ff3fb750ae35395774 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cach-ly-khong-do-oan/bai.sh E2: bo qua baseline: tep _acceptance/cach-ly-khong-do-oan/bai.sh co o cay dang kiem nhung chua co o merge-base f5540d765aea5644358039ff3fb750ae35395774 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cach-ly-khong-do-oan/bai.sh E4: bo qua baseline: tep _acceptance/cach-ly-khong-do-oan/bai.sh co o cay dang kiem nhung chua co o merge-base f5540d765aea5644358039ff3fb750ae35395774 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cach-ly-khong-do-oan/bai.sh E5: bo qua baseline: tep _acceptance/cach-ly-khong-do-oan/bai.sh co o cay dang kiem nhung chua co o merge-base f5540d765aea5644358039ff3fb750ae35395774 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cach-ly-khong-do-oan/bai.sh E6: bo qua baseline: tep _acceptance/cach-ly-khong-do-oan/bai.sh co o cay dang kiem nhung chua co o merge-base f5540d765aea5644358039ff3fb750ae35395774 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cach-ly-khong-do-oan/bai.sh E7: bo qua baseline: tep _acceptance/cach-ly-khong-do-oan/bai.sh co o cay dang kiem nhung chua co o merge-base f5540d765aea5644358039ff3fb750ae35395774 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cach-ly-khong-do-oan/rang/chay.sh E8: bo qua baseline: tep _acceptance/cach-ly-khong-do-oan/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f5540d765aea5644358039ff3fb750ae35395774 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cach-ly-khong-do-oan/rang/chay.sh E10: bo qua baseline: tep _acceptance/cach-ly-khong-do-oan/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f5540d765aea5644358039ff3fb750ae35395774 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — không eval nào chạy nhiều lần cho kết quả lẫn lộn.

## Iterations

Round 1: không eval nào đỏ, ba lệnh suite xanh; còn một phát hiện trong hợp đồng thuộc AC-1 (chiều đỏ của E1 không tất định trên Linux), kết quả chờ người quyết.

Round 2: chạy lại E1, E2 và ba lệnh suite, tất cả xanh; E3 đến E10 mang sang từ round 1; không ghi phát hiện mới. Sau đó có một lần re-pin tại 863c04c81cea0c8e72b646e912a7a47466a88400 do trộn main trước chữ ký, kết cục xanh.

Round 3: chạy lại E1, E2, E4 đến E8, E10 và ba lệnh suite, tất cả xanh; E3 và E9 mang sang từ round 1. Không có phát hiện mới trong hợp đồng; các phát hiện ngoài hợp đồng nằm trong review-findings.md. Giờ verified_at của phần chạy lại lấy từ mốc ghi trong run_id của round này, vì kết quả máy không kèm giờ chạy xong. Đuôi đầu ra của E1, E2, E4 đến E7 chỉ có dòng kết thúc, không in số ca đã chạy.
