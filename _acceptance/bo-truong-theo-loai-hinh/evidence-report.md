---
schema_version: 2
feature_slug: bo-truong-theo-loai-hinh
verdict: REJECT
failed_evals: [E13]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 9e31797e842b73291adf35e061015bf86f0054f7
human_signoff:
---

# Evidence Report: bo-truong-theo-loai-hinh

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-4 | test | PASS |
| E6 | AC-5 | test | PASS |
| E7 | AC-5 | test | PASS |
| E8 | AC-6 | test | PASS |
| E9 | AC-7 | test | PASS |
| E10 | AC-2 | ui-check | PASS |
| E11 | AC-6 | script | PASS |
| E12 | AC-8 | test | PASS |
| E13 | AC-8 | script | FAIL |
| E14 | AC-8 | script | PASS |
| E15 | AC-8 | script | PASS |
| E16 | AC-8 | script | PASS |

bo test khong chay: eval do E13 (make check, npm run build).

Lenh fail khong gan eval: khong co. Lenh fail duy nhat la `bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E13`, da gan cho eval E13.

## Evidence

- eval: E1
  run_id: minted-bo-truong-theo-loai-hinh-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-18T20:14:56Z
  output: |
    Duration  1.22s (import 43%, environment 29%, transform 15%, tests 14%)

- eval: E2
  run_id: minted-bo-truong-theo-loai-hinh-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-18T20:14:56Z
  output: |
    4 passed (48.6s)

- eval: E3
  run_id: minted-bo-truong-theo-loai-hinh-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-18T20:14:56Z
  output: |
    1 passed (24.4s)

- eval: E4
  run_id: minted-bo-truong-theo-loai-hinh-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-18T20:14:56Z
  output: |
    2 passed (38.3s)

- eval: E5
  run_id: minted-bo-truong-theo-loai-hinh-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-18T20:14:56Z
  output: |
    Duration  25.72s (tests 99%, transform 1%, import 1%)

- eval: E6
  run_id: minted-bo-truong-theo-loai-hinh-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-18T20:14:56Z
  output: |
    Duration  2.98s (tests 41%, import 25%, transform 23%, environment 11%)

- eval: E7
  run_id: minted-bo-truong-theo-loai-hinh-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-18T20:14:56Z
  output: |
    Duration  19.40s (tests 99%, import 1%, transform 1%)

- eval: E8
  run_id: minted-bo-truong-theo-loai-hinh-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-18T20:14:56Z
  output: |
    Duration  19.80s (tests 99%, transform 1%, import 1%)

- eval: E9
  run_id: minted-bo-truong-theo-loai-hinh-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-18T20:14:56Z
  output: |
    Duration  246ms (import 49%, transform 46%, tests 3%, worker 1%)

- eval: E10
  run_id: minted-bo-truong-theo-loai-hinh-E10-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-18T20:14:56Z
  screenshot: evidence/E10-step1-ho-so-can-ho-360-sang.png
  observed: |
    12 anh da duyet (E10-step1..step12). Can ho: phan can co Tang 13, Truc 06, Phong ngu 3, khong co So tang, Hoan thien, Vi tri lo, Loai thap tang. Nha pho va biet thu: co bon truong thap tang co gia tri, khong co Tang, nhan "Day" thay "Toa". Ban nhap nha pho: Loai hinh da dien kem dong nguon "Theo danh muc". Can chua ro: Loai hinh co o chon trong, Muc du 1/6 neu "Con thieu: Loai hinh...". Nhan thang cot, nen sang va toi doc ro, khong chu bi cat, 360 va 414 khong cuon ngang.
  network_observed: n-a (driver)

- eval: E11
  run_id: minted-bo-truong-theo-loai-hinh-E11-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-18T20:14:56Z
  output: |
    2 passed (36.0s)

- eval: E12
  run_id: minted-bo-truong-theo-loai-hinh-E12-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-18T20:14:56Z
  output: |
    Duration  10.52s (transform 33%, import 30%, tests 25%, environment 11%)

- eval: E13
  run_id: minted-bo-truong-theo-loai-hinh-E13-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-18T20:14:56Z
  output: |
    10 failed, 84 skipped, 34 passed (6.7m)
    Cac ca do: tests/e2e-db/them-can.spec.ts, 1 ca o 360 (chup them can) va 9 ca o 1440 (them can tren man, da co tin tren man, ma tran gia tri, nut theo vai, loi va mat mang, ban phim, lan truoc, con thieu sau khi luu, chup them can).
    Loi dai dien (them-can.spec.ts:1324): expect(locator).toBeVisible() timeout 20000ms, element(s) not found
    Locator: [data-slot="draft-unit"] [data-field="Unit.floor"][data-read-only] [data-slot="record-field-text"]

- eval: E14
  run_id: minted-bo-truong-theo-loai-hinh-E14-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-18T20:14:56Z
  output: |
    9 tệp giao diện ngoài bản đồ

- eval: E15
  run_id: minted-bo-truong-theo-loai-hinh-E15-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-18T20:14:56Z
  output: |
    (khong in dong loi nao)

- eval: E16
  run_id: minted-bo-truong-theo-loai-hinh-E16-r1
  exit_code: 0
  baseline: red
  verifier: config:executors.script.e2e
  verified_at: 2026-12-18T20:14:56Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

## Known limits

## Ngoài hợp đồng

## Analyst

Eval khong phan biet (xanh tren ca HEAD lan baseline):
- E14: xanh tren code cu; xac nhan la regression-guard co chu y (khuon thiet ke), khong chung minh tinh nang.
- E15: xanh tren code cu; xac nhan la regression-guard co chu y (san thiet ke S4), khong chung minh tinh nang.

Baseline khong do
- bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E1: bo qua baseline: tep _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9e3f87bca3fd6f4dcf4dd1086d717da1fd842070 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E2: bo qua baseline: tep _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9e3f87bca3fd6f4dcf4dd1086d717da1fd842070 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E3: bo qua baseline: tep _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9e3f87bca3fd6f4dcf4dd1086d717da1fd842070 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E4: bo qua baseline: tep _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9e3f87bca3fd6f4dcf4dd1086d717da1fd842070 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E5: bo qua baseline: tep _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9e3f87bca3fd6f4dcf4dd1086d717da1fd842070 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E6: bo qua baseline: tep _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9e3f87bca3fd6f4dcf4dd1086d717da1fd842070 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E7: bo qua baseline: tep _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9e3f87bca3fd6f4dcf4dd1086d717da1fd842070 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E8: bo qua baseline: tep _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9e3f87bca3fd6f4dcf4dd1086d717da1fd842070 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E9: bo qua baseline: tep _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9e3f87bca3fd6f4dcf4dd1086d717da1fd842070 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E11: bo qua baseline: tep _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9e3f87bca3fd6f4dcf4dd1086d717da1fd842070 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E12: bo qua baseline: tep _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9e3f87bca3fd6f4dcf4dd1086d717da1fd842070 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E13: bo qua baseline: tep _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9e3f87bca3fd6f4dcf4dd1086d717da1fd842070 — eval moi, chay tren code cu khong phan biet gi

## Judge

Khong co judgment eval nao trong round nay; khong co panel de xuat, khong co human_override can dien.

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E13 failed — 10 ca e2e-db trong tests/e2e-db/them-can.spec.ts (1 o 360, 9 o 1440) khong tim thay dong Unit.floor chi-doc trong draft-unit (them-can.spec.ts:1324), tuc ban nhap «Them can» khong con hien Tang nhu bai cu mong doi sau khi doi bo truong theo loai hinh. Returned to implementation.
