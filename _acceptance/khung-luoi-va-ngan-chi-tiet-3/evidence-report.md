---
schema_version: 2
feature_slug: khung-luoi-va-ngan-chi-tiet-3
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 27c21ed2fe5be3bd0d29c8b43c7439a94addf38c
human_signoff:
---

# Evidence Report: khung-luoi-va-ngan-chi-tiet-3

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS (mang từ vòng 4) |
| E2 | AC-2 | script | PASS (mang từ vòng 4) |
| E3 | AC-3 | script | PASS (mang từ vòng 4) |
| E4 | AC-4 | script | PASS (mang từ vòng 4) |
| E5 | AC-5 | script | PASS (mang từ vòng 4) |
| E6 | AC-5 | script | PASS (mang từ vòng 4) |
| E7 | AC-6 | script | PASS (mang từ vòng 4) |
| E8 | AC-7 | script | PASS |
| E9 | AC-8 | script | PASS (mang từ vòng 4) |
| E10 | AC-9 | script | PASS (mang từ vòng 4) |
| E11 | AC-1 | ui-check | PASS (mang từ vòng 4) |
| E12 | AC-1 | script | PASS (mang từ vòng 1) |
| E13 | AC-3 | script | PASS (mang từ vòng 4) |

## Evidence

Round 5 chạy lại E8. Các eval còn lại giữ từ round trước, vì delta không chạm paths của chúng.

- eval: E8
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E8-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh
  verified_at: 2026-12-13T14:28:26Z
  output: |
    2 passed (28.9s)

- eval: E1
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E1-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh
  verified_at: 2026-12-13T09:35:19Z
  carried_from_round: 4
  output: |
    carry-forward tu round 4 — delta khong cham paths cua eval

- eval: E2
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E2-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh
  verified_at: 2026-12-13T09:35:19Z
  carried_from_round: 4
  output: |
    carry-forward tu round 4 — delta khong cham paths cua eval

- eval: E3
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E3-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh
  verified_at: 2026-12-13T09:35:19Z
  carried_from_round: 4
  output: |
    carry-forward tu round 4 — delta khong cham paths cua eval

- eval: E4
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E4-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh
  verified_at: 2026-12-13T09:35:19Z
  carried_from_round: 4
  output: |
    carry-forward tu round 4 — delta khong cham paths cua eval

- eval: E5
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E5-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh
  verified_at: 2026-12-13T09:35:19Z
  carried_from_round: 4
  output: |
    carry-forward tu round 4 — delta khong cham paths cua eval

- eval: E6
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E6-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh
  verified_at: 2026-12-13T09:35:19Z
  carried_from_round: 4
  output: |
    carry-forward tu round 4 — delta khong cham paths cua eval

- eval: E7
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E7-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh
  verified_at: 2026-12-13T09:35:19Z
  carried_from_round: 4
  output: |
    carry-forward tu round 4 — delta khong cham paths cua eval

- eval: E9
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E9-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh
  verified_at: 2026-12-13T09:35:19Z
  carried_from_round: 4
  output: |
    carry-forward tu round 4 — delta khong cham paths cua eval

- eval: E10
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E10-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh
  verified_at: 2026-12-13T09:35:19Z
  carried_from_round: 4
  output: |
    carry-forward tu round 4 — delta khong cham paths cua eval

- eval: E11
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E11-r4
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-13T09:35:19Z
  carried_from_round: 4
  output: |
    carry-forward tu round 4 — delta khong cham paths cua eval

- eval: E12
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E12-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-13T00:08:51Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E13
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E13-r4
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.floor
  verified_at: 2026-12-13T09:35:19Z
  carried_from_round: 4
  output: |
    carry-forward tu round 4 — delta khong cham paths cua eval

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-SUITE-make_check-r5
  exit_code: 0
  verified_at: 2026-12-13T14:28:26Z

- cmd: npm run build
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-SUITE-build-r5
  exit_code: 0
  verified_at: 2026-12-13T14:28:26Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-SUITE-DATABASE_URL_make_e2e-r5
  exit_code: 0
  verified_at: 2026-12-13T14:28:26Z

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 5 — baseline khong do lai round nay

Eval không phân biệt (xanh cả trên HEAD lẫn mốc), cần viết lại để assert hành vi mới hoặc xác nhận là regression-guard có chủ ý:
- E13 (lệnh: node design-floor-s4.mjs --root .)

Baseline khong do: mọi eval round này ghi baseline n-a (round này không đo lại).

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E12 chạy lần đầu và xanh.
Round 4: E1 đến E11 và E13 xanh.
Round 5: E8 chạy lại và xanh; các eval còn lại giữ từ round trước. make check, npm run build và DATABASE_URL= make e2e xanh.
