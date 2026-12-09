---
schema_version: 2
feature_slug: cot-thu-hai-chi-noi-chon
verdict: REJECT
failed_evals: [E12]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 603cc6b6269ef90880ac1673ee1374d5d6209603
human_signoff:
---

# Evidence Report: cot-thu-hai-chi-noi-chon

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | PASS |
| E8 | AC-8 | script | PASS |
| E9 | AC-9 | script | PASS |
| E10 | AC-9 | script | PASS |
| E11 | AC-1 | ui-check | PASS |
| E12 | AC-9 | script | FAIL |

## Evidence

- eval: E1
  run_id: minted-cot-thu-hai-chi-noi-chon-E1-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh
  verified_at: 2026-12-09T13:19:10Z
  output: |
    2 passed (1.0m)

- eval: E2
  run_id: minted-cot-thu-hai-chi-noi-chon-E2-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh
  verified_at: 2026-12-09T13:19:10Z
  output: |
    2 passed (28.6s)

- eval: E3
  run_id: minted-cot-thu-hai-chi-noi-chon-E3-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh
  verified_at: 2026-12-09T13:19:10Z
  output: |
    2 passed (27.9s)

- eval: E4
  run_id: minted-cot-thu-hai-chi-noi-chon-E4-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh
  verified_at: 2026-12-09T13:19:10Z
  output: |
    2 passed (25.2s)

- eval: E5
  run_id: minted-cot-thu-hai-chi-noi-chon-E5-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh
  verified_at: 2026-12-09T13:19:10Z
  output: |
    19 passed (1.6m)

- eval: E6
  run_id: minted-cot-thu-hai-chi-noi-chon-E6-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh
  verified_at: 2026-12-09T13:19:10Z
  output: |
    24 passed (46.3s)

- eval: E7
  run_id: minted-cot-thu-hai-chi-noi-chon-E7-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh
  verified_at: 2026-12-09T13:19:10Z
  output: |
    4 passed (32.6s)

- eval: E8
  run_id: minted-cot-thu-hai-chi-noi-chon-E8-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh
  verified_at: 2026-12-09T13:19:10Z
  output: |
    8 passed (33.1s)

- eval: E9
  run_id: minted-cot-thu-hai-chi-noi-chon-E9-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh
  verified_at: 2026-12-09T13:19:10Z
  output: |
    31 passed (1.1m)

- eval: E10
  run_id: minted-cot-thu-hai-chi-noi-chon-E10-r6
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-09T13:19:10Z
  output: |
    14 tệp giao diện ngoài bản đồ

- eval: E11
  run_id: minted-cot-thu-hai-chi-noi-chon-E11-r6
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-09T13:19:10Z
  screenshot: evidence/E11-step1.png
  observed: |
    1440 sang (sau): cot hai gom «Bang hang > Tat ca hang» (sang) va cac nhom Vinhomes Ocean Park 1/2/3 voi Tat ca, The Sapphire 1, S1.01...S1.05, [MAU] Toa E1/C1; khong co «Theo trang thai», khong «Goc nhin cua toi», khong so, khong thanh cuon. Tren bang co dai: «Tat ca hang» (the sang), Chua du de rao, Dang ban, Dang giao dich, Da ban, Tam ngung, Ngung han; kem nut Goc nhin / Them goc nhin. Mau trang thai doc ro. Toi 1440: cung bo cuc, the sang xanh tren nen toi, chu doc duoc. 1024: dai the tren bang, «Ngu» cat o mep phai (cuon ngang). 414: dai the tren danh sach the, Dang giao d cat o mep phai (cuon ngang), phan con lai day du. 360: ngan mo, chi Bang hang va du an/toa. Goc nhin: trinh don liet [MAU] Toa S1.01 dang ban (sang, nhan «da doi») va [MAU] Hai phong ngu, nut «Goc nhin: [MAU] Toa S1.01 dang ban»; menu thao tac chong len. Gap: nghi la vach doc manh; hover thanh dau ‹ uon hai net, giua cot, tooltip «Gap cot thu hai» ben canh. Dong: luoi rong het. Keo: cot rong hon. Truoc: cot co «Theo trang thai» 6 muc va «Goc nhin cua toi», thanh cuon, nut gap vuong nho khong chu nhac, khong dai the.
  network_observed: n-a (driver)

- eval: E12
  run_id: minted-cot-thu-hai-chi-noi-chon-E12-r6
  exit_code: 2
  baseline: n-a
  verifier: config:executors.script.e2e
  verified_at: 2026-12-09T13:19:10Z
  output: |
    Lệnh `DATABASE_URL= make e2e` không đạt (make báo lỗi ở đích e2e). Số ca ghi nhận: 2196 passed (25.8m), 2176 skipped.
    gac-hydration: 2 canh bao, bai: settle.spec.ts › cho ngan › ngan chua dung | may-giu-nut.spec.ts › may giu nut: lan khong phien › contacts × TeamLead | loc-loi-thuong.spec.ts › AC-7 · filters in the address
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai
    Lệnh fail này gắn với eval E12 (không phải lệnh mồ côi).

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-cot-thu-hai-chi-noi-chon-SUITE-make_check-r6
  exit_code: 0
  verified_at: 2026-12-09T13:19:10Z

- cmd: npm run build
  run_id: minted-cot-thu-hai-chi-noi-chon-SUITE-build-r6
  exit_code: 0
  verified_at: 2026-12-09T13:19:10Z

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 4 — baseline khong do lai round nay (evals.yaml khong doi tu lan baseline cuoi).

Eval không phân biệt (xanh trên cả HEAD lẫn baseline, chứng minh harness chứ không phải tính năng): E10 (`design-floor-khuon.mjs --kiem`). Nên viết lại để khẳng định hành vi mới hoặc xác nhận là regression-guard có chủ ý.

## Variance

none — every multi-run eval is uniform

## Iterations

Round 6: E12 failed — bộ `DATABASE_URL= make e2e` kết thúc lỗi ở đích e2e dù 2196 ca qua và 2176 ca bỏ qua; E1–E11 và hai lệnh suite (make check, npm run build) xanh. Returned to implementation. Các round 1–5: xem run-log.jsonl.
