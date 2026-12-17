---
schema_version: 2
feature_slug: thap-tang-danh-muc-bang-hang
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: c9059d7f5539a122c21c8b93cd5d3e2ccf88525e
human_signoff:
---

# Evidence Report: thap-tang-danh-muc-bang-hang

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-2 | test | PASS (mang từ vòng 2) |
| E2 | AC-4 | test | PASS (mang từ vòng 2) |
| E3 | AC-1 | script | PASS (mang từ vòng 2) |
| E4 | AC-3 | script | PASS (mang từ vòng 2) |
| E5 | AC-5 | test | PASS (mang từ vòng 2) |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | PASS (mang từ vòng 2) |
| E8 | AC-8 | script | PASS |
| E9 | AC-9 | script | PASS (mang từ vòng 2) |
| E10 | AC-5 | script | PASS (mang từ vòng 2) |
| E11 | AC-5 | ui-check | PASS (mang từ vòng 2) |
| E12 | AC-6 | ui-check | PASS |
| E13 | AC-5 | script | PASS (mang từ vòng 2) |
| E14 | AC-5 | script | PASS (mang từ vòng 2) |

## Evidence

Round 3 chạy lại E6, E8, E12 và ba lệnh suite. Các eval còn lại mang từ round 2 (delta không chạm paths của chúng).

- eval: E6
  run_id: buzjo8w3w
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh
  verified_at: 2026-12-17T10:12:44Z
  output: |
    bash _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh E6 — 1 lần chạy, 1 lần qua, không phương sai.

- eval: E8
  run_id: b3wucw2dm
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh
  verified_at: 2026-12-17T10:12:44Z
  output: |
    bash _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh E8 — 1 lần chạy, 1 lần qua, không phương sai.

- eval: E12
  run_id: minted-thap-tang-danh-muc-bang-hang-E12-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-17T10:12:44Z
  screenshot: evidence/E12-step1.png
  observed: |
    E12-step1.png (1440, light): a «Gán dự án» dialog sits over a blurred grid. Dialog text: "2 căn đã chọn sẽ thuộc dự án này. Máy khớp ngay những căn có đúng một mã trong dự án ấy." Label «Dự án». The picker lists 4 projects: [MAU] Khu thấp tầng (highlighted), Vinhomes Ocean Park 1, Vinhomes Ocean Park 2 – The Empire, Vinhomes Ocean Park 3 – The Crown. Behind the blur: a bar with "2 căn đã chọn", a blue button and "Bỏ chọn"; two selected rows, LK01-03 and LK01-04, "Chờ khớp". The bar and button text is blurred. E12-step1b.png (360, dark): the same dialog on a dark theme, text white on dark and readable. "2 căn đã chọn" is visible in the bar behind with a blue button, the same project list, and "Thôi" under it. The list overlays the confirm button row (popup), with no overlapping text. E12-step2.png (1440, light): page "Căn chờ khớp", grid columns Mã sàn gõ, Dự án, Tình trạng. Row 1 LK01-03, "[MAU] Khu thấp tầng", "Đã khớp". Row 2 LK01-04, "[MAU] Khu thấp tầng", "Đã khớp". "2 dòng" footer. Toast bottom right: "Đã khớp 2 căn, còn chờ 0". All of it matches Expected; the one limit is the blurred bar label in the first two frames.
  network_observed: n-a (driver)

### Eval mang từ round trước (carry-forward)

- eval: E1
  run_id: minted-thap-tang-danh-muc-bang-hang-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh
  verified_at: 2026-12-17T06:56:05Z
  carried_from_round: 2
  output: |
    carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E2
  run_id: minted-thap-tang-danh-muc-bang-hang-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh
  verified_at: 2026-12-17T06:56:05Z
  carried_from_round: 2
  output: |
    carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E3
  run_id: minted-thap-tang-danh-muc-bang-hang-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh
  verified_at: 2026-12-17T06:56:05Z
  carried_from_round: 2
  output: |
    carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E4
  run_id: r2-l4-1-20261217065605
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh
  verified_at: 2026-12-17T06:56:05Z
  carried_from_round: 2
  output: |
    carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E5
  run_id: minted-thap-tang-danh-muc-bang-hang-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh
  verified_at: 2026-12-17T06:56:05Z
  carried_from_round: 2
  output: |
    carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E7
  run_id: r2-l7-1-20261217065605
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh
  verified_at: 2026-12-17T06:56:05Z
  carried_from_round: 2
  output: |
    carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E9
  run_id: minted-thap-tang-danh-muc-bang-hang-E9-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh
  verified_at: 2026-12-17T06:56:05Z
  carried_from_round: 2
  output: |
    carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E10
  run_id: r2-l10-1-20261217065605
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh
  verified_at: 2026-12-17T06:56:05Z
  carried_from_round: 2
  output: |
    carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E11
  run_id: minted-thap-tang-danh-muc-bang-hang-E11-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-17T06:56:05Z
  carried_from_round: 2
  screenshot: evidence/E11-step1.png
  observed: |
    E11-step1 (1440, light): column heads Căn, Toà, Dự án, Phân khu, Trạng thái, Giá chào, Về tay, Diện tích. Phân khu comes after Dự án. Toà and Phân khu heads carry a filter icon. The cell under Toà holds "LK01" and the one under Phân khu holds "phân khu a". Chips "Toà: chứa “LK01”" and "Phân khu: chứa “phân khu a”" plus "Xoá tất cả". 4 rows, all LK01 and [MAU] Phân khu A; footer "4 / 7 dòng" matches. Text is crisp.
    E11-step1b (360, dark): "Lọc (2)" button, chips "Toà: chứa “LK01”" and "Phân khu: chứa “phân khu a”" stacked and fully readable, "Xoá tất cả". "4 / 7 dòng" at top, 4 rows listed (LK01-04, LK01-03, 01, 02), no text overlap, no clipped cell. The bottom nav label "Tài khoan" is partly under the dev badge (minor, not filter related).
    E11-step2 (1440, light, tree): sidebar tree shows [MAU] Khu thấp tầng, then [MAU] Phân khu A (LK01, SH01) and [MAU] Phân khu B (BT01, DL01): three levels project, subdivision, block. "Tất cả" is selected with chip "Dự án: [MAU] Khu thấp tầng" and Phân khu "phân khu a"; 5 rows (LK01 x4, SH01) all Phân khu A; footer "5 / 7 dòng" matches. All three frames agree with the expected text.
  network_observed: n-a (driver)
  ghi chú: carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E13
  run_id: r2-l11-1-20261217065605
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.e2e
  verified_at: 2026-12-17T06:56:05Z
  carried_from_round: 2
  output: |
    carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E14
  run_id: minted-thap-tang-danh-muc-bang-hang-E14-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-17T06:56:05Z
  carried_from_round: 2
  output: |
    carry-forward tu round 2 — delta khong cham paths cua eval

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-thap-tang-danh-muc-bang-hang-SUITE-make_check-r3
  exit_code: 0
  verified_at: 2026-12-17T10:12:44Z

- cmd: npm run build
  run_id: minted-thap-tang-danh-muc-bang-hang-SUITE-build-r3
  exit_code: 0
  verified_at: 2026-12-17T10:12:44Z

- cmd: DATABASE_URL= make e2e
  run_id: bpnqu2de7
  exit_code: 0
  verified_at: 2026-12-17T10:12:44Z

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 2 — baseline khong do lai round nay

Eval không-phân-biệt (xanh cả trên code cũ lẫn HEAD, chứng minh harness chứ không phải feature; cần viết lại để assert hành vi mới hoặc xác nhận là regression-guard có chủ ý):

- E14 — lệnh `design-floor-khuon.mjs --kiem --root .` (bước chấm khuôn).

Baseline không đo: mọi eval ghi `baseline: n-a` vì round này không đo lại baseline (evals.yaml không đổi từ lần baseline cuối, round 2).

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: chạy đủ bộ eval và lệnh suite, ghi vào run-log lúc 02:03Z.
Round 2: chạy lại bộ eval lúc 06:56Z; các eval E1-E5, E7, E9-E11, E13, E14 được mang sang round 3.
Round 3: chạy lại E6, E8, E12 và ba lệnh suite (make check, npm run build, DATABASE_URL= make e2e); tất cả qua, các eval còn lại mang từ round 2. Verdict PASS.
