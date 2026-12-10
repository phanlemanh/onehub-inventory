---
schema_version: 2
feature_slug: dang-nhap-giu-du-bo-loc
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 65322499c18b99b6476388f912538bb180e18f3e
human_signoff:
---

# Evidence Report: dang-nhap-giu-du-bo-loc

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-1 | script | PASS |
| E6 | AC-5 | script | PASS |
| E3 | AC-1 | ui-check | PASS |
| E4 | AC-1 | script | PASS |
| E5 | AC-1 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-dang-nhap-giu-du-bo-loc-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dang-nhap-giu-du-bo-loc/rang/chay.sh
  verified_at: 2026-12-10T04:47:03Z
  output: |
    chay.sh E1 chạy tests/dang-nhap-giu-du-bo-loc.test.ts (ma trận inventoryAddress) và bài cũ old-query-words, lệnh kết thúc sạch.

- eval: E2
  run_id: minted-dang-nhap-giu-du-bo-loc-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dang-nhap-giu-du-bo-loc/rang/chay.sh
  verified_at: 2026-12-10T04:47:03Z
  output: |
    16 passed (38.1s)

- eval: E6
  run_id: minted-dang-nhap-giu-du-bo-loc-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dang-nhap-giu-du-bo-loc/rang/chay.sh
  verified_at: 2026-12-10T04:47:03Z
  output: |
    8 passed (35.4s)

- eval: E3
  run_id: minted-dang-nhap-giu-du-bo-loc-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-10T04:47:03Z
  screenshot: evidence/E3-step1.png
  observed: |
    E3-step1 (mot-bo-loc-1440): Bảng hàng grid, no sign-in screen, no error. "Đang lọc:" strip shows one chip "Giá chào: đến 50 tỷ". Counter is 59 / 60 rows. The Giá chào column filter box shows "<=50". Matches the single line of the txt file.
    E3-step2 (nhieu-filter-1440): the strip shows two chips, "Toà: chứa “S1.03”" and "Giá chào: đến 50 tỷ". Counter is 10 / 60. Every row has Toà S1.03. The Toà and Giá chào column filters are active. Matches the two lines of the txt file.
    E3-step3 (mot-bo-loc-360): mobile list, breadcrumb "Bảng hàng > Tất cả hàng", button "Lọc (1)", strip with one chip "Giá chào: đến 50 tỷ", 59 / 60. No sign-in screen, no error.
    E3-step4 (nhieu-filter-360): button "Lọc (2)", strip with two chips "Toà: chứa “S1.03”" and "Giá chào: đến 50 tỷ", 10 / 60. All rows are S1.03. No sign-in screen, no error. All four match Expected.
  network_observed: n-a (driver)

- eval: E4
  run_id: minted-dang-nhap-giu-du-bo-loc-E4-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-10T04:47:03Z
  output: |
    design-floor-s4 chạy trên cây hiện tại, không báo hex thô nào.

- eval: E5
  run_id: minted-dang-nhap-giu-du-bo-loc-E5-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-10T04:47:03Z
  output: |
    3 tệp giao diện ngoài bản đồ

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-dang-nhap-giu-du-bo-loc-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-10T04:47:03Z

- cmd: npm run build
  run_id: minted-dang-nhap-giu-du-bo-loc-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-10T04:47:03Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-dang-nhap-giu-du-bo-loc-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-10T04:47:03Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh cả trên HEAD lẫn baseline), chứng minh harness chứ không phải tính năng; đây là regression-guard có chủ ý của sàn thiết kế:
- E4 (design-floor-s4)
- E5 (design-floor-khuon)

Baseline không đo:
- bash _acceptance/dang-nhap-giu-du-bo-loc/rang/chay.sh E1: bo qua baseline: tep _acceptance/dang-nhap-giu-du-bo-loc/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f0223f5f175ed84c8bd9ccf8779b45bfbb831891 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/dang-nhap-giu-du-bo-loc/rang/chay.sh E2: bo qua baseline: tep _acceptance/dang-nhap-giu-du-bo-loc/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f0223f5f175ed84c8bd9ccf8779b45bfbb831891 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/dang-nhap-giu-du-bo-loc/rang/chay.sh E6: bo qua baseline: tep _acceptance/dang-nhap-giu-du-bo-loc/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f0223f5f175ed84c8bd9ccf8779b45bfbb831891 — eval moi, chay tren code cu khong phan biet gi

## Judge

Không có eval dạng judgment trong hợp đồng này; không có panel nào được đề xuất và không có mục nào chờ human_override.

## Variance

none — every multi-run eval is uniform (mọi eval chạy một lần, xác định, không có phương sai)

## Iterations

Round 1: tất cả eval và lệnh suite đều xanh; không trả về triển khai.
