---
schema_version: 2
feature_slug: khung-luoi-va-ngan-chi-tiet-3
verdict: REJECT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 46b53c06abfd2fc3e8a5ccf77a88faddc2a4b38f
human_signoff:
---

# Evidence Report: khung-luoi-va-ngan-chi-tiet-3

Round 6. Mọi eval của hợp đồng (E1 đến E13) đều xanh. Verdict là REJECT vì lệnh suite `make check` đỏ: 1 tệp test hỏng (2 test), và lệnh này không gắn eval nào nên `failed_evals` để trống.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-5 | script | PASS |
| E7 | AC-6 | script | PASS |
| E8 | AC-7 | script | PASS |
| E9 | AC-8 | script | PASS |
| E10 | AC-9 | script | PASS |
| E11 | AC-1 | ui-check | PASS |
| E12 | AC-1 | script | PASS |
| E13 | AC-3 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E1-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh
  verified_at: 2026-12-13T15:11:29Z
  output: |
    2 passed (1.5m)

- eval: E2
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E2-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh
  verified_at: 2026-12-13T15:11:29Z
  output: |
    chay.sh: E2 10 + 2 = 12 cases

- eval: E3
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E3-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh
  verified_at: 2026-12-13T15:11:29Z
  output: |
    2 passed (1.1m)

- eval: E4
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E4-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh
  verified_at: 2026-12-13T15:11:29Z
  output: |
    2 passed (33.4s)

- eval: E5
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E5-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh
  verified_at: 2026-12-13T15:11:29Z
  output: |
    2 passed (1.7m)

- eval: E6
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E6-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh
  verified_at: 2026-12-13T15:11:29Z
  output: |
    Duration  3.82s (transform 30%, import 30%, tests 23%, environment 18%)

- eval: E7
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E7-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh
  verified_at: 2026-12-13T15:11:29Z
  output: |
    3 passed (46.6s)

- eval: E8
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E8-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh
  verified_at: 2026-12-13T15:11:29Z
  output: |
    2 passed (1.0m)

- eval: E9
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E9-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh
  verified_at: 2026-12-13T15:11:29Z
  output: |
    2 passed (35.3s)

- eval: E10
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E10-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh
  verified_at: 2026-12-13T15:11:29Z
  output: |
    90 passed (6.9m)

- eval: E11
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E11-r6
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-13T15:11:29Z
  screenshot: evidence/E11-step1.png
  observed: |
    sau/bang-hang-1440-sang: mot lop khung, khong tieu de khung; hang tab loc; thanh cong cu trai "Nhom theo Toa" + "Cot", phai "Goc nhin" roi nut icon toan man hinh; bang co ranh cuon ngang rieng duoi dong cuoi, cot cuoi mo dan o mep phai; chan bang "60 dong". bang-hang-1440-toi: cung bo cuc, nen toi, chu doc duoc, chip trang thai tuong phan tot. bang-hang-1024-sang: cuon ngang o giua (cot Phong ngu/Noi that/Phap ly), Goc nhin chi con icon, ngan dong, ranh cuon o duoi. bang-hang-1440-ngan-ghim: ngan chi tiet ghim ben phai, thanh cong cu thu thanh icon, footer "60 dong" va "1 o da chon · Ctrl+C de chep". the-dien-thoai-320/360-sang va 414-toi: the khong o xam, dong 1 ma can + chip trang thai ngay canh, gia ben phai, dong 2 "S1.01 · Vinhomes Ocean Park 1" tron mot dong ke ca 320, dong 3 dien tich · phong ngu. goc-nhin-doi-360-sang: "Luu thay doi" va "Luu thanh moi" nam tren hang rieng duoi thanh cong cu. cac-lan-chao-414-sang: moi lan mot dong (Lan 3 · dang xem + chip + gia · ngay), ngay dang 01/10/26. cac-lan-chao-320-sang: moi lan hai dong, gia · ngay day du khong bi cat. cac-lan-chao-1440-toi: ngan ghim toi, moi lan mot dong. da-gui-1440-sang va lien-he-1440-toi: cung khuon Luoi (mot khung, nut Cot, icon toan man hinh, "14 dong"/"50 dong" o chan). Truoc: hai lop khung co tieu de "Hang", "60 dong" hien hai lan, nut Toan man hinh co chu o trai, o xam "S1.01" tren the dien thoai, thanh cuon doc de len cot cuoi, lan dang xem xuong hai dong o 414. design-pass khop bo cuc sau.
  network_observed: n-a (driver)

- eval: E12
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E12-r6
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-13T15:11:29Z
  output: |
    17 tệp giao diện ngoài bản đồ

- eval: E13
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E13-r6
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.floor
  verified_at: 2026-12-13T15:11:29Z
  output: |
    (không in dòng hex thô nào)

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-SUITE-make_check-r6
  exit_code: 2
  verified_at: 2026-12-13T15:11:29Z
  output: |
    Test Files  1 failed | 341 passed (342)
    Tests  2 failed | 4908 passed | 2 skipped (4912)
    Start at  22:19:29
    Duration  212.84s (tests 87%, import 9%, environment 3%, worker 1%, transform 1%)
    make: *** [test] Error 1

- cmd: npm run build
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-SUITE-build-r6
  exit_code: 0
  verified_at: 2026-12-13T15:11:29Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-SUITE-DATABASE_URL_make_e2e-r6
  exit_code: 0
  verified_at: 2026-12-13T15:11:29Z

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 5 — baseline khong do lai round nay

Eval không-phân-biệt (xanh cả trên HEAD lẫn baseline, chứng minh harness chứ không phải feature; nên viết lại để assert hành vi mới, hoặc xác nhận là regression-guard có chủ ý):

- E13 (config:executors.design.floor)

Baseline không đo: mọi eval ở bảng trên ghi n-a vì round này không đo lại baseline (evals.yaml không đổi từ lần đo cuối ở round 5).

Lệnh fail không gắn eval: `make check` (suite, 1 tệp test hỏng gồm 2 test). Đây là lý do của verdict REJECT.

Judge panels: hợp đồng round này không có panel judgment nào để đề xuất; mọi eval là máy (script hoặc ui-check).

## Variance

none — every multi-run eval is uniform

## Iterations

Round 5: S4 BLOCKED, rồi chạy lại và PASS (theo lịch sử commit).
Round 6: E1 đến E13 đều xanh nhưng lệnh suite `make check` đỏ (1 tệp test hỏng, 2 test) nên REJECT; chạy không dùng carry.
