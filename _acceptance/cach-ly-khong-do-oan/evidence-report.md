---
schema_version: 2
feature_slug: cach-ly-khong-do-oan
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 41379b73e07ff2acc70d1982f98f64fb58845191
human_signoff:
---

# Evidence Report: cach-ly-khong-do-oan

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | script | PASS (mang từ vòng 1) |
| E4 | AC-4 | test | PASS (mang từ vòng 1) |
| E5 | AC-5 | test | PASS (mang từ vòng 1) |
| E6 | AC-6 | test | PASS (mang từ vòng 1) |
| E7 | AC-7 | test | PASS (mang từ vòng 1) |
| E8 | AC-8 | script | PASS (mang từ vòng 1) |
| E9 | AC-9 | script | PASS (mang từ vòng 1) |
| E10 | AC-10 | script | PASS (mang từ vòng 1) |

## Evidence

- eval: E1
  run_id: minted-cach-ly-khong-do-oan-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: không có nguồn
  verified_at: 2026-12-24T14:03:38Z
  output: |
    __EXIT=0

- eval: E2
  run_id: minted-cach-ly-khong-do-oan-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: không có nguồn
  verified_at: 2026-12-24T14:03:38Z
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
  run_id: minted-cach-ly-khong-do-oan-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: không có nguồn
  verified_at: 2026-12-24T12:08:36Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E5
  run_id: minted-cach-ly-khong-do-oan-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: không có nguồn
  verified_at: 2026-12-24T12:08:36Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E6
  run_id: minted-cach-ly-khong-do-oan-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: không có nguồn
  verified_at: 2026-12-24T12:08:36Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E7
  run_id: minted-cach-ly-khong-do-oan-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: không có nguồn
  verified_at: 2026-12-24T12:08:36Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E8
  run_id: minted-cach-ly-khong-do-oan-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cach-ly-khong-do-oan/rang/chay.sh
  verified_at: 2026-12-24T12:08:36Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E9
  run_id: minted-cach-ly-khong-do-oan-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cach-ly-khong-do-oan/rang/chay.sh
  verified_at: 2026-12-24T12:08:36Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E10
  run_id: minted-cach-ly-khong-do-oan-E10-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cach-ly-khong-do-oan/rang/chay.sh
  verified_at: 2026-12-24T12:08:36Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-cach-ly-khong-do-oan-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-24T14:03:38Z

- cmd: npm run build
  run_id: minted-cach-ly-khong-do-oan-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-24T14:03:38Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-cach-ly-khong-do-oan-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-12-24T14:03:38Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — không eval nào được thấy xanh trên cả hai phía. Cũng không eval nào được thấy đỏ trên baseline: các eval chạy lại ở round này là n-a, các eval mang sang từ round 1 cũng là n-a ở round đó, nên không có bằng chứng A/B về khả năng phân biệt.

### Baseline khong do

- npx vitest run tests/cach-ly-so-ca.test.ts --coverage.enabled=false --reporter=verbose -t "a listed case is never called unlisted": bo qua baseline: tep tests/cach-ly-so-ca.test.ts co o cay dang kiem nhung chua co o merge-base 09a07a3783870584cd542b93b7b09c3844a9f64d — eval moi, chay tren code cu khong phan biet gi
- npx vitest run tests/cach-ly-so-ca.test.ts --coverage.enabled=false --reporter=verbose -t "an unlisted case is still named": bo qua baseline: tep tests/cach-ly-so-ca.test.ts co o cay dang kiem nhung chua co o merge-base 09a07a3783870584cd542b93b7b09c3844a9f64d — eval moi, chay tren code cu khong phan biet gi

## Variance

none — không eval nào chạy nhiều lần cho kết quả lẫn lộn.

## Iterations

Round 1: không eval nào đỏ, ba lệnh suite xanh; còn một phát hiện trong hợp đồng thuộc AC-1 (chiều đỏ của E1 không tất định trên Linux), kết quả chờ người quyết.

Round 2: chạy lại E1, E2 và ba lệnh suite (xuất xứ lượt suite: Mini M6-01 phu-2), tất cả xanh; E3 đến E10 mang sang từ round 1. Lượt review round này không ghi phát hiện mới. Giờ verified_at của phần chạy lại là mốc cây được checkout tại commit đã ghim (cận dưới, lấy từ reflog), vì kết quả máy không kèm giờ chạy. Phần đuôi đầu ra rất ngắn: không in số ca hay số đếm mà các eval mô tả.
