---
schema_version: 2
feature_slug: dang-nhap-giu-du-bo-loc
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 2d99776f1acd6747369ff32f0fa9ee49cde0ac78
human_signoff: Phan Le Manh 2026-12-10
---

# Evidence Report: dang-nhap-giu-du-bo-loc

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-1 | script | PASS |
| E7 | AC-2 | script | PASS |
| E8 | AC-3 | script | PASS |
| E6 | AC-5 | script | PASS (mang từ vòng 1) |
| E3 | AC-1 | ui-check | PASS |
| E4 | AC-1 | script | PASS |
| E5 | AC-1 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-dang-nhap-giu-du-bo-loc-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dang-nhap-giu-du-bo-loc/rang/chay.sh
  verified_at: 2026-12-10T06:47:35Z
  output: |
    bash _acceptance/dang-nhap-giu-du-bo-loc/rang/chay.sh E1 finished with status 0; 1 run, 1 pass, no variance.

- eval: E2
  run_id: minted-dang-nhap-giu-du-bo-loc-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dang-nhap-giu-du-bo-loc/rang/chay.sh
  verified_at: 2026-12-10T06:47:35Z
  output: |
    8 passed (29.0s)

- eval: E7
  run_id: minted-dang-nhap-giu-du-bo-loc-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dang-nhap-giu-du-bo-loc/rang/chay.sh
  verified_at: 2026-12-10T06:47:35Z
  output: |
    4 passed (24.5s)

- eval: E8
  run_id: minted-dang-nhap-giu-du-bo-loc-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dang-nhap-giu-du-bo-loc/rang/chay.sh
  verified_at: 2026-12-10T06:47:35Z
  output: |
    4 passed (23.0s)

- eval: E6
  run_id: minted-dang-nhap-giu-du-bo-loc-E6-r1
  exit_code: 0
  verifier: _acceptance/dang-nhap-giu-du-bo-loc/rang/chay.sh
  verified_at: 2026-12-10T04:47:03Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E3
  run_id: minted-dang-nhap-giu-du-bo-loc-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-10T06:47:35Z
  screenshot: evidence/E3-step1.png
  observed: |
    E3-step1 (mot-bo-loc-1440): Bảng hàng, no login screen, no error box. Strip "Đang lọc:" shows exactly one chip "Giá chào: đến 50 tỷ" plus "Xoá tất cả"; Giá chào column header has the filter icon and input "<=50"; 59 / 60 rows. Matches the one line in bo-loc-mong-doi.txt (Giá chào: <=50). E3-step2 (nhieu-filter-1440): strip shows exactly two chips, "Toà: chứa “S1.03”" and "Giá chào: đến 50 tỷ"; Toà input "S1.03", Giá chào input "<=50"; 10 / 60 rows, all Toà S1.03; no login, no error. Matches the two lines (Giá chào: <=50, Toà: S1.03). E3-step3 (mot-bo-loc-360): mobile Bảng hàng, button "Lọc (1)", strip has one chip "Giá chào: đến 50 tỷ"; 59 / 60; no login, no error. E3-step4 (nhieu-filter-360): button "Lọc (2)", strip has two chips "Toà: chứa “S1.03”" and "Giá chào: đến 50 tỷ"; 10 / 60; no login, no error. All four match the expected text.
  network_observed: n-a (driver)

- eval: E4
  run_id: minted-dang-nhap-giu-du-bo-loc-E4-r2
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-10T06:47:35Z
  output: |
    design-floor-s4 finished with status 0; no raw hex reported on touched UI files.

- eval: E5
  run_id: minted-dang-nhap-giu-du-bo-loc-E5-r2
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-10T06:47:35Z
  output: |
    3 tệp giao diện ngoài bản đồ

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-dang-nhap-giu-du-bo-loc-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-10T06:47:35Z

- cmd: npm run build
  run_id: minted-dang-nhap-giu-du-bo-loc-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-10T06:47:35Z

- cmd: DATABASE_URL= make e2e
  run_id: br08ak0e1
  exit_code: 0
  verified_at: 2026-12-10T06:47:35Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không-phân-biệt (xanh cả trên HEAD lẫn baseline, là regression-guard có chủ ý của sàn thiết kế):
- E4: design-floor-s4 xanh trên cả hai phía.
- E5: design-floor-khuon xanh trên cả hai phía.

Baseline khong do
- bash _acceptance/dang-nhap-giu-du-bo-loc/rang/chay.sh E1: bo qua baseline: tep _acceptance/dang-nhap-giu-du-bo-loc/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f0223f5f175ed84c8bd9ccf8779b45bfbb831891 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/dang-nhap-giu-du-bo-loc/rang/chay.sh E2: bo qua baseline: tep _acceptance/dang-nhap-giu-du-bo-loc/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f0223f5f175ed84c8bd9ccf8779b45bfbb831891 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/dang-nhap-giu-du-bo-loc/rang/chay.sh E7: bo qua baseline: tep _acceptance/dang-nhap-giu-du-bo-loc/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f0223f5f175ed84c8bd9ccf8779b45bfbb831891 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/dang-nhap-giu-du-bo-loc/rang/chay.sh E8: bo qua baseline: tep _acceptance/dang-nhap-giu-du-bo-loc/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f0223f5f175ed84c8bd9ccf8779b45bfbb831891 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — mọi eval đều chạy một lần, xác định, và đều đạt.

## Judge panels

Không có eval dạng judgment trong vòng này; không có panel nào được đề xuất và không có mục nào cần human_override.

## Iterations

Round 1: cả 9 eval xanh (E1, E2, E3, E4, E5, E6 cùng ba lệnh suite) — PASS.
Round 2: E2 được tách theo tiêu chí thành E2 (AC-1), E7 (AC-2), E8 (AC-3) để mỗi tiêu chí có một eval phía máy riêng; E6 giữ nguyên từ round 1 vì delta không chạm đường dẫn của nó — PASS.
