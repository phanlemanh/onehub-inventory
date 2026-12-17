---
schema_version: 2
feature_slug: thap-tang-danh-muc-bang-hang
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 468e2cc08b051edee61934dd46c0c03c19d4b06c
human_signoff:
---

# Evidence Report: thap-tang-danh-muc-bang-hang

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

Round 2. Mọi eval máy và ui-check đều qua. Hai lệnh suite (make check, npm run build) xanh. Không có mục judgment nào chờ người.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-2 | test | PASS |
| E2 | AC-4 | test | PASS |
| E3 | AC-1 | script | PASS |
| E4 | AC-3 | script | PASS |
| E5 | AC-5 | test | PASS |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | PASS |
| E8 | AC-8 | script | PASS |
| E9 | AC-9 | script | PASS |
| E10 | AC-5 | script | PASS |
| E11 | AC-5 | ui-check | PASS |
| E12 | AC-6 | ui-check | PASS |
| E13 | AC-5 | script | PASS |
| E14 | AC-5 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-thap-tang-danh-muc-bang-hang-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh
  verified_at: 2026-12-17T06:56:05Z
  output: |
    bash _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh E1
    (chạy xanh, runner không in dòng tóm tắt)

- eval: E2
  run_id: minted-thap-tang-danh-muc-bang-hang-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh
  verified_at: 2026-12-17T06:56:05Z
  output: |
    bash _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh E2
    (chạy xanh, runner không in dòng tóm tắt)

- eval: E3
  run_id: minted-thap-tang-danh-muc-bang-hang-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh
  verified_at: 2026-12-17T06:56:05Z
  output: |
    bash _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh E3
    (chạy xanh, runner không in dòng tóm tắt)

- eval: E4
  run_id: r2-l4-1-20261217065605
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh
  verified_at: 2026-12-17T06:56:05Z
  output: |
    bash _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh E4
    (chạy xanh, runner không in dòng tóm tắt)

- eval: E5
  run_id: minted-thap-tang-danh-muc-bang-hang-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh
  verified_at: 2026-12-17T06:56:05Z
  output: |
    bash _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh E5
    (chạy xanh, runner không in dòng tóm tắt)

- eval: E6
  run_id: r2-l6-1-20261217065605
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh
  verified_at: 2026-12-17T06:56:05Z
  output: |
    bash _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh E6
    (chạy xanh, runner không in dòng tóm tắt)

- eval: E7
  run_id: r2-l7-1-20261217065605
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh
  verified_at: 2026-12-17T06:56:05Z
  output: |
    bash _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh E7
    (chạy xanh, runner không in dòng tóm tắt)

- eval: E8
  run_id: minted-thap-tang-danh-muc-bang-hang-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh
  verified_at: 2026-12-17T06:56:05Z
  output: |
    bash _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh E8
    (chạy xanh, runner không in dòng tóm tắt)

- eval: E9
  run_id: minted-thap-tang-danh-muc-bang-hang-E9-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh
  verified_at: 2026-12-17T06:56:05Z
  output: |
    ontology content: ok

- eval: E10
  run_id: r2-l10-1-20261217065605
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh
  verified_at: 2026-12-17T06:56:05Z
  output: |
    gac-hydration: 0 canh bao

- eval: E11
  run_id: minted-thap-tang-danh-muc-bang-hang-E11-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-17T06:56:05Z
  screenshot: evidence/E11-step1.png
  observed: |
    E11-step1 (1440, light): column heads Căn, Toà, Dự án, Phân khu, Trạng thái, Giá chào, Về tay, Diện tích. Phân khu comes after Dự án. Toà and Phân khu heads carry a filter icon. The cell under Toà holds "LK01" and the one under Phân khu holds "phân khu a". Chips "Toà: chứa “LK01”" and "Phân khu: chứa “phân khu a”" plus "Xoá tất cả". 4 rows, all LK01 and [MAU] Phân khu A; footer "4 / 7 dòng" matches. Text is crisp.
    E11-step1b (360, dark): "Lọc (2)" button, chips "Toà: chứa “LK01”" and "Phân khu: chứa “phân khu a”" stacked and fully readable, "Xoá tất cả". "4 / 7 dòng" at top, 4 rows listed (LK01-04, LK01-03, 01, 02), no text overlap, no clipped cell. The bottom nav label "Tài khoan" is partly under the dev badge (minor, not filter related).
    E11-step2 (1440, light, tree): sidebar tree shows [MAU] Khu thấp tầng, then [MAU] Phân khu A (LK01, SH01) and [MAU] Phân khu B (BT01, DL01): three levels project, subdivision, block. "Tất cả" is selected with chip "Dự án: [MAU] Khu thấp tầng" and Phân khu "phân khu a"; 5 rows (LK01 x4, SH01) all Phân khu A; footer "5 / 7 dòng" matches. All three frames agree with the expected text.
  network_observed: n-a (driver)

- eval: E12
  run_id: minted-thap-tang-danh-muc-bang-hang-E12-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-17T06:56:05Z
  screenshot: evidence/E12-step1.png
  observed: |
    E12-step1 (1440 light): the company layer screen "Căn chờ khớp" with a dimmed, blurred background. The selection bar shows "2 căn đã chọn", a blue "Gán dự án" button and "Bỏ chọn". Two rows (LK01-03 and LK01-04) are ticked, with status "Chờ khớp". In front is the "Gán dự án" dialog with a helper sentence about 2 selected units. The project picker is open and lists 4 items: [MAU] Khu thấp tầng, Vinhomes Ocean Park 1, Vinhomes Ocean Park 2 – The Empire, Vinhomes Ocean Park 3 – The Crown. Text is crisp and legible, nothing overlaps. The dropdown covers the dialog's footer buttons as a popup.
    E12-step1b (360 dark): dark theme, narrow layout, dialog "Gán dự án" with helper text wrapped over 3 lines, the project picker open with the same 4 items, and "Thôi" visible under the dropdown. Text is light on dark and readable, and no text overlaps another. The selection bar is blurred behind the modal but "2 căn đã chọn" and "Gán dự án" are faintly legible.
    E12-step2 (1440 light, after assigning): grid with 2 rows. LK01-03 and LK01-04 stay in the grid. The "Dự án" column shows "[MAU] Khu thấp tầng" and the "Tình trạng" column shows "Đã khớp". The footer reads "2 dòng", and a toast at bottom right reads "Đã khớp 2 căn, còn chờ 0". Contrast is good. This matches Expected.
  network_observed: n-a (driver)

- eval: E13
  run_id: r2-l11-1-20261217065605
  exit_code: 0
  baseline: red
  verifier: config:executors.script.e2e
  verified_at: 2026-12-17T06:56:05Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

- eval: E14
  run_id: minted-thap-tang-danh-muc-bang-hang-E14-r2
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-17T06:56:05Z
  output: |
    10 tệp giao diện ngoài bản đồ

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-thap-tang-danh-muc-bang-hang-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-17T06:56:05Z

- cmd: npm run build
  run_id: minted-thap-tang-danh-muc-bang-hang-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-17T06:56:05Z

## Known limits

## Ngoài hợp đồng

## Analyst

Non-discriminating (xanh ở cả HEAD lẫn baseline):
- E14 (`design-floor-khuon.mjs --kiem`): bước chấm khuôn xanh cả trên code cũ, là regression-guard có chủ ý, không chứng minh hành vi mới.

Baseline khong do:
- bash _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh E1: bo qua baseline: tep _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 89a903b2f909046ea81bbd3023e97a9917dd0d55 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh E2: bo qua baseline: tep _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 89a903b2f909046ea81bbd3023e97a9917dd0d55 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh E3: bo qua baseline: tep _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 89a903b2f909046ea81bbd3023e97a9917dd0d55 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh E4: bo qua baseline: tep _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 89a903b2f909046ea81bbd3023e97a9917dd0d55 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh E5: bo qua baseline: tep _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 89a903b2f909046ea81bbd3023e97a9917dd0d55 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh E6: bo qua baseline: tep _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 89a903b2f909046ea81bbd3023e97a9917dd0d55 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh E7: bo qua baseline: tep _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 89a903b2f909046ea81bbd3023e97a9917dd0d55 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh E8: bo qua baseline: tep _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 89a903b2f909046ea81bbd3023e97a9917dd0d55 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh E9: bo qua baseline: tep _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 89a903b2f909046ea81bbd3023e97a9917dd0d55 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh E10: bo qua baseline: tep _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 89a903b2f909046ea81bbd3023e97a9917dd0d55 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — mọi eval nhiều lần chạy đều đồng nhất (mọi eval chạy một lần, xác định).

## Iterations

Round 1: lịch sử round 1 không nằm trong dữ liệu round này; xem run-log.jsonl và review-findings.md (lỗi hộp thoại «Gán dự án» đã được ghi ở round 1 là ngoài hợp đồng).
Round 2: E1 đến E14 đều qua, make check và npm run build xanh. Verdict PASS.
