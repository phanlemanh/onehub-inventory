---
schema_version: 2
feature_slug: bang-hang-ma-can-tron
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 56d2f06e17a9093e0f48b88e2bb537904869b965
human_signoff: Manh Phan 2026-12-19
---

# Evidence Report: bang-hang-ma-can-tron

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS (mang từ vòng 3) |
| E1b | AC-2 | script | PASS (mang từ vòng 3) |
| E1c | AC-3 | script | PASS (mang từ vòng 3) |
| E2 | AC-8 | script | PASS (mang từ vòng 3) |
| E3 | AC-4 | test | PASS (mang từ vòng 3) |
| E4 | AC-6 | test | PASS (mang từ vòng 3) |
| E5 | AC-5 | script | PASS |
| E6 | AC-7 | script | PASS |
| E7 | AC-9 | ui-check | PASS |
| E8 | AC-9 | script | PASS |
| E9 | AC-9 | script | PASS |
| E10 | AC-10 | script | PASS (mang từ vòng 3) |

## Evidence

- eval: E1
  run_id: minted-bang-hang-ma-can-tron-E1-r3
  exit_code: 0
  carried_from_round: 3
  baseline: n-a
  verifier: _acceptance/bang-hang-ma-can-tron/rang/chay.sh
  verified_at: 2026-12-18T17:09:37Z
  output: |
    carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E1b
  run_id: minted-bang-hang-ma-can-tron-E1b-r3
  exit_code: 0
  carried_from_round: 3
  baseline: n-a
  verifier: _acceptance/bang-hang-ma-can-tron/rang/chay.sh
  verified_at: 2026-12-18T17:09:37Z
  output: |
    carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E1c
  run_id: minted-bang-hang-ma-can-tron-E1c-r3
  exit_code: 0
  carried_from_round: 3
  baseline: n-a
  verifier: _acceptance/bang-hang-ma-can-tron/rang/chay.sh
  verified_at: 2026-12-18T17:09:37Z
  output: |
    carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E2
  run_id: minted-bang-hang-ma-can-tron-E2-r3
  exit_code: 0
  carried_from_round: 3
  baseline: n-a
  verifier: _acceptance/bang-hang-ma-can-tron/rang/chay.sh
  verified_at: 2026-12-18T17:09:37Z
  output: |
    carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E3
  run_id: minted-bang-hang-ma-can-tron-E3-r3
  exit_code: 0
  carried_from_round: 3
  baseline: n-a
  verifier: _acceptance/bang-hang-ma-can-tron/rang/chay.sh
  verified_at: 2026-12-18T17:09:37Z
  output: |
    carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E4
  run_id: minted-bang-hang-ma-can-tron-E4-r3
  exit_code: 0
  carried_from_round: 3
  baseline: n-a
  verifier: _acceptance/bang-hang-ma-can-tron/rang/chay.sh
  verified_at: 2026-12-18T17:09:37Z
  output: |
    carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E5
  run_id: minted-bang-hang-ma-can-tron-E5-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-ma-can-tron/rang/chay.sh
  verified_at: 2026-12-19T01:10:09Z
  output: |
    2 passed (22.8s)

- eval: E6
  run_id: minted-bang-hang-ma-can-tron-E6-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-ma-can-tron/rang/chay.sh
  verified_at: 2026-12-19T01:10:09Z
  output: |
    1 passed (15.8s)

- eval: E7
  run_id: 20261219011009
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-19T01:10:09Z
  screenshot: evidence/E7-step1.png
  observed: |
    step1 (1440 light grid): Căn column shows full codes LK01-01, LK01-02, S1.01-0501, S1.01-0905 ... S1.02-1204, none truncated with an ellipsis; low-rise LK01 codes whole. Only the Dự án column ellipsizes (not Căn). Text clear on light background. step2 (filter): the Căn filter cell holds LK01-01 whole, the chip reads Căn: chứa "LK01-01", 1/64 rows, no overlap. step3 (⌘K): searching LK01 shows three entries, each one code: Căn LK01-01 · [MAU] Khu thấp tầng, Căn LK01-02 · [MAU] Khu thấp tầng, Toà LK01; one entry per code. step4 (360 dark): cards show the full code (LK01-01, S1.01-0501, S1.01-1202) with a status badge, then project name line, no repeated code run; light text on dark readable, nothing overlapping. step5 (record panel 1440): title is only LK01-01; the Căn section lists Loại căn, Diện tích, Toà LK01 etc.; filter chips show Căn LK01-01 and Dự án; legible, no overlap.
  network_observed: n-a (driver)

- eval: E8
  run_id: minted-bang-hang-ma-can-tron-E8-r4
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-19T01:10:09Z
  output: |
    5 tệp giao diện ngoài bản đồ

- eval: E9
  run_id: minted-bang-hang-ma-can-tron-E9-r4
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.floor
  verified_at: 2026-12-19T01:10:09Z
  output: |
    sàn thiết kế không báo mã màu thô nào

- eval: E10
  run_id: minted-bang-hang-ma-can-tron-E10-r3
  exit_code: 0
  carried_from_round: 3
  baseline: n-a
  verifier: _acceptance/bang-hang-ma-can-tron/rang/chay.sh
  verified_at: 2026-12-18T17:09:37Z
  output: |
    carry-forward tu round 3 — delta khong cham paths cua eval

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-bang-hang-ma-can-tron-SUITE-make_check-r4
  exit_code: 0
  verified_at: 2026-12-19T01:10:09Z

- cmd: npm run build
  run_id: minted-bang-hang-ma-can-tron-SUITE-build-r4
  exit_code: 0
  verified_at: 2026-12-19T01:10:09Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-bang-hang-ma-can-tron-SUITE-DATABASE_URL_make_e2e-r4
  exit_code: 0
  verified_at: 2026-12-19T01:10:09Z

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 3 — baseline khong do lai round nay.

Baseline khong do: evals.yaml khong doi tu lan baseline cuoi (round 3), nen moi eval ghi baseline n-a o round nay.

Eval khong-phan-biet (xanh ca tren code moi lan baseline, carried tu round 3): E8 (khuon thiet ke), E9 (san thiet ke). Day la regression-guard co chu y cua tang thiet ke, khong chung minh hanh vi moi cua feature.

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1-3: cac eval hanh vi E1-E4, E10 da chay va duoc carry-forward tu round 3; cac phat hien o round truoc da duoc xu ly trong code.
Round 4, lan chay dau (wf_1672670f-060, sha 34e2ac8a): PASS nhung bi bo — E7 cham anh chup o b5086178 (round 3); anh chup lai o 56d2f06e.
Round 4: delta round 4 theo loi chu kho; chay lai E5, E6, E7, E8, E9 va ba lenh suite, tat ca xanh tren commit da ghim.
