---
schema_version: 2
feature_slug: chuan-hoa-he-design-2
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 7871246786bbd20fab3c2ba715a90d946807105a
human_signoff: Manh Phan 2026-12-06
---

# Evidence Report: chuan-hoa-he-design-2

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-3 | script | PASS |
| E5 | AC-4 | script | PASS |
| E6 | AC-5 | script | PASS |
| E7 | AC-6 | script | PASS |
| E8 | AC-7 | script | PASS |
| E9 | AC-7 | ui-check | PASS |
| E10 | AC-8 | script | PASS (mang từ vòng 4) |
| E11 | AC-8 | test | PASS (mang từ vòng 3) |
| E12 | AC-9 | script | PASS (mang từ vòng 1) |
| E13 | AC-10 | script | PASS |
| E14 | AC-1 | ui-check | PASS |
| E15 | AC-1 | script | PASS (mang từ vòng 3) |
| E16 | AC-4 | script | PASS (mang từ vòng 3) |
| E17 | AC-9 | script | PASS (mang từ vòng 1) |
| E18 | AC-10 | script | PASS (mang từ vòng 3) |
| E19 | AC-10 | script | PASS (mang từ vòng 1) |

## Evidence

- eval: E1
  run_id: minted-chuan-hoa-he-design-2-E1-r8
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-06T12:04:42Z
  output: |
    5 passed (48.3s)

- eval: E2
  run_id: minted-chuan-hoa-he-design-2-E2-r8
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-06T12:04:42Z
  output: |
    1 passed (28.2s)

- eval: E3
  run_id: minted-chuan-hoa-he-design-2-E3-r8
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-06T12:04:42Z
  output: |
    8 passed (59.7s)

- eval: E4
  run_id: minted-chuan-hoa-he-design-2-E4-r8
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/may-giu-nut/rang/chay.sh
  verified_at: 2026-12-06T12:04:42Z
  output: |
    gac-bien-dich: 1 dong bien dich, 0 dong tai lai trong pha bai
    may-giu-nut.spec.ts: company-layer x khach, lan khong phien (dong WebServer Compiling /company-layer)

- eval: E5
  run_id: minted-chuan-hoa-he-design-2-E5-r8
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-06T12:04:42Z
  output: |
    6 passed (55.5s)

- eval: E6
  run_id: minted-chuan-hoa-he-design-2-E6-r8
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-06T12:04:42Z
  output: |
    4 passed (42.5s)

- eval: E7
  run_id: minted-chuan-hoa-he-design-2-E7-r8
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-06T12:04:42Z
  output: |
    6 passed (28.4s)

- eval: E8
  run_id: minted-chuan-hoa-he-design-2-E8-r8
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-06T12:04:42Z
  output: |
    6 passed (36.6s)

- eval: E9
  run_id: minted-chuan-hoa-he-design-2-E9-r8
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-06T12:04:42Z
  screenshot: evidence/E9-step1.png
  observed: |
    mo-0: bang hang, chua co ngan. mo-1 (~40ms): ngan 1101 mo mot phan, noi dung chong len luoi phia sau, tieu de ngan o x~940 so voi x~937 o khung cuoi (lech phai nhe). mo-2: ngan dac, o vi tri cuoi.
    sau-0 (0ms): ngan 1202 con khung (tieu de, nut, chan 'Hoi dau chu') dung yen, than trong; dong 3 (1202) da to. sau-1 (~25ms): khung dung yen, than hien mot phan, dong 1202 da to. sau-2: than day du 1202, 3/5.
    mo-360-0: danh sach dien thoai, chua co ngan. mo-360-1: ngan phu toan chieu rong, mo, tieu de o x=16, khong lech ngang. pha/mo-khong-chuyen-dong-1: ngan 1101 dac hoan toan o vi tri cuoi, giong het mo-2 (cmp identical), nen khong co ngan mo giua chung dung chieu do.
  network_observed: n-a (driver)

- eval: E10
  run_id: minted-chuan-hoa-he-design-2-E10-r4
  exit_code: 0
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-05T23:10:21Z
  carried_from_round: 4
  # carry-forward tu round 4 — delta khong cham paths cua eval

- eval: E11
  run_id: minted-chuan-hoa-he-design-2-E11-r3
  exit_code: 0
  verifier: config:executors.test.lop_rieng_unit
  verified_at: 2026-12-05T15:31:05Z
  carried_from_round: 3
  # carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E12
  run_id: minted-chuan-hoa-he-design-2-E12-r1
  exit_code: 0
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-05T03:01:08Z
  carried_from_round: 1
  # carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E13
  run_id: minted-chuan-hoa-he-design-2-E13-r8
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-06T12:04:42Z
  output: |
    2 passed (27.3s)

- eval: E14
  run_id: minted-chuan-hoa-he-design-2-E14-r8
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-06T12:04:42Z
  screenshot: evidence/E14-step1.png
  observed: |
    Mo ca 16 khung (8 sau, 8 truoc) bang Read. 1) Ro dong 1440: sau, re dong 1202 thi o so thu tu hien nut mo thay cho so 3; truoc, van hien so 3, khong co nut.
    2) Ngan theo dong: sau, bam 1101 thi ngan mo dung "1101 - S1.01", dung mot dong duoc to xanh; truoc, ngan van la 0905, lech dong. 3) Ghim: sau, ngan 1101 va nut ghim bat; truoc, ngan van 0905, khong dong nao duoc to. 4) Toi 1024: sau, dong 2 duoc to, o so thu tu co nut mo; truoc, khong nut, khong to dong.
    5) Tuy chinh: sau, khung sua "Huong ban cong" nam tren o, vien xanh dam; truoc, khong khung sua. 6-7) Thanh vien sang va toi: sau, nhan vai xam trung tinh; truoc, nhan xanh thuong hieu. 8) Goi y but chi: sau, re o gia chao 1101 thi hien chu "Bam Enter de doi o nay" canh but chi; truoc, chi co but chi. Tat ca khop Expected.
  network_observed: n-a (driver)

- eval: E15
  run_id: minted-chuan-hoa-he-design-2-E15-r3
  exit_code: 0
  verifier: config:executors.design.khuon
  verified_at: 2026-12-05T15:31:05Z
  carried_from_round: 3
  # carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E16
  run_id: minted-chuan-hoa-he-design-2-E16-r3
  exit_code: 0
  verifier: config:executors.design.khuon
  verified_at: 2026-12-05T15:31:05Z
  carried_from_round: 3
  # carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E17
  run_id: minted-chuan-hoa-he-design-2-E17-r1
  exit_code: 0
  verifier: config:executors.design.khuon
  verified_at: 2026-12-05T03:01:08Z
  carried_from_round: 1
  # carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E18
  run_id: minted-chuan-hoa-he-design-2-E18-r3
  exit_code: 0
  verifier: config:executors.design.khuon
  verified_at: 2026-12-05T15:31:05Z
  carried_from_round: 3
  # carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E19
  run_id: minted-chuan-hoa-he-design-2-E19-r1
  exit_code: 0
  verifier: config:executors.design.khuon
  verified_at: 2026-12-05T03:01:08Z
  carried_from_round: 1
  # carry-forward tu round 1 — delta khong cham paths cua eval

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-chuan-hoa-he-design-2-SUITE-make_check-r8
  exit_code: 0
  verified_at: 2026-12-06T12:04:42Z

- cmd: npm run build
  run_id: minted-chuan-hoa-he-design-2-SUITE-build-r8
  exit_code: 0
  verified_at: 2026-12-06T12:04:42Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-chuan-hoa-he-design-2-SUITE-DATABASE_URL_make_e2e-r8
  exit_code: 0
  verified_at: 2026-12-06T12:04:42Z

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 3 — baseline khong do lai round nay. Moi eval round nay ghi baseline n-a.

Eval khong-phan-biet (lenh khuon thiet ke, xanh o ca ban nay lan baseline round 3; la regression-guard co chu y, can xac nhan hoac viet lai de assert hanh vi moi): E15, E16, E18.

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E12, E17, E19 passed; later carried forward.
Round 3: E11, E15, E16, E18 passed; later carried forward.
Round 4: E10 passed; later carried forward.
Round 8: E1-E9, E13, E14 re-run and passed on the pinned commit; E10-E12, E15-E19 carried forward; suite commands passed.
