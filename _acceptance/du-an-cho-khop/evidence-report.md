---
schema_version: 2
feature_slug: du-an-cho-khop
verdict: REJECT
failed_evals: [E13]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: cdf352d0343cfb811e37558e37ef7700dc2eeba7
human_signoff:
---

# Evidence Report: du-an-cho-khop

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

Round 1. Verdict REJECT: eval E13 (ui-check, AC-4) failed. Command not tied to an eval that failed: ui-check:E13 (covers E13).

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-1 | script | PASS |
| E3 | AC-2 | test | PASS |
| E4 | AC-2 | test | PASS |
| E5 | AC-3 | test | PASS |
| E6 | AC-4 | script | PASS |
| E7 | AC-5 | script | PASS |
| E8 | AC-5 | test | PASS |
| E9 | AC-6 | test | PASS |
| E10 | AC-7 | test | PASS |
| E11 | AC-8 | test | PASS |
| E12 | AC-9 | script | PASS |
| E13 | AC-4 | ui-check | REJECT |
| E14 | AC-9 | script | PASS |
| E15 | AC-9 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-du-an-cho-khop-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-an-cho-khop/rang/chay.sh
  verified_at: 2026-12-20T13:59:29Z
  output: |
    Duration  101ms (import 34%, tests 32%, transform 30%, worker 4%)

- eval: E2
  run_id: minted-du-an-cho-khop-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-an-cho-khop/rang/chay.sh
  verified_at: 2026-12-20T13:59:29Z
  output: |
    2 passed (25.9s)

- eval: E3
  run_id: bh4irt790
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-an-cho-khop/rang/chay.sh
  verified_at: 2026-12-20T13:59:29Z
  output: |
    Duration  31.81s (tests 100%)

- eval: E4
  run_id: minted-du-an-cho-khop-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-an-cho-khop/rang/chay.sh
  verified_at: 2026-12-20T13:59:29Z
  output: |
    Duration  1.30s (import 41%, tests 26%, environment 18%, transform 16%)

- eval: E5
  run_id: r1-l5-1-20261220135929
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-an-cho-khop/rang/chay.sh
  verified_at: 2026-12-20T13:59:29Z
  output: |
    Duration  23.31s (tests 99%)

- eval: E6
  run_id: minted-du-an-cho-khop-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-an-cho-khop/rang/chay.sh
  verified_at: 2026-12-20T13:59:29Z
  output: |
    2 passed (28.9s)

- eval: E7
  run_id: r1-l7-1-20261220135929
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-an-cho-khop/rang/chay.sh
  verified_at: 2026-12-20T13:59:29Z
  output: |
    2 passed (25.0s)

- eval: E8
  run_id: r1-l8-1-20261220135929
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-an-cho-khop/rang/chay.sh
  verified_at: 2026-12-20T13:59:29Z
  output: |
    (runner printed no summary line besides the closing marker)

- eval: E9
  run_id: minted-du-an-cho-khop-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-an-cho-khop/rang/chay.sh
  verified_at: 2026-12-20T13:59:29Z
  output: |
    1 passed (15.9s)

- eval: E10
  run_id: minted-du-an-cho-khop-E10-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-an-cho-khop/rang/chay.sh
  verified_at: 2026-12-20T13:59:29Z
  output: |
    mot-luat-ten: 601 files, one rule, one door, the field in modules/company-config/ui/assign-project.tsx, modules/listings/ui/listing-record-edit.tsx, modules/listings/ui/record-parts/draft-unit.tsx

- eval: E11
  run_id: r1-l11-1-20261220135929
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-an-cho-khop/rang/chay.sh
  verified_at: 2026-12-20T13:59:29Z
  output: |
    Duration  17.24s (tests 100%)

- eval: E12
  run_id: r1-l12-1-20261220135929
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-an-cho-khop/rang/chay.sh
  verified_at: 2026-12-20T13:59:29Z
  output: |
    4 passed (33.1s)

- eval: E13
  run_id: 20261220135929
  exit_code: 1
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-20T13:59:29Z
  screenshot: evidence/E13-step1-o-du-an-chon-360-sang.png
  observed: |
    step1 chon 360 sáng: typing "khu rach" gives a list with "Khu Rạch Mẫu · Sàn tự tạo" on top and «Tạo dự án «khu rach»» last. The field looks like Mã căn above it. Text is not cut.
    step2/3 chon 1440 sáng/tối: same list in the side panel, readable in both themes; the grid behind shows 3 rows. The project tree shows "[MAU] Đồng Lúa Xa..." cut and "Khu Rạch Mẫu" whole.
    step4-6 gần giống (360 sáng, 1440 sáng, 360 tối): "Khu Rách Mẫi" gives the heading "Có phải dự án này?", then "Khu Rạch Mẫu · Sàn tự tạo", then "Không phải — tạo dự án «Khu Rách Mẫi»", which wraps at 360. Readable in both themes.
    step7-9 tạo (360 sáng, 1440 sáng, 360 tối): "Chưa có dự án «Phố Biển Mới»" as a muted line, then «Tạo dự án «Phố Biển Mới»» last. It wraps at 360 and nothing is cut.
    step10-13 hồ sơ xem (360 sáng, 1440 sáng, 360 tối, 1440 tối): the Dự án row shows "Khu Rạch Mẫu" with "Sàn tự tạo" as a smaller sub-line. The project name also shows under the price. Readable in both themes; 1440 shows the selected row 3 in the grid.
    step14-17 hồ sơ sửa (360 and 1440, sáng and tối): the Dự án field is an input with "Không bắt buộc", in the same style as Loại hình and Diện tích. At 360 the "9 tỷ" input touches the top of the sticky header.
    step18-19 bảng hàng 1440 sáng/tối: the tree has "[MAU] Đồng Lúa Xa..." (cut) and "Khu Rạch Mẫu"; the grid row LK05-12 shows Dự án = "Khu Rạch Mẫu". The code column is wide enough here, so no «…» on the codes.
    step20-23 gán nhiều căn (360 and 1440, sáng and tối): the dialog "Gán dự án" says "3 căn đã chọn sẽ thuộc dự án này." The label sits above the input. The list is "Khu Rạch Mẫu · Sàn tự tạo" then «Tạo dự án «khu»». The sketch has the label on the left. The open list covers the footer buttons at 1440. Readable in both themes.
    Two assertions did not hold. AC-4 "không chữ nào bị cắt": in bang-hang-1440-sang/toi the project tree shows "[MAU] Đồng Lúa Xa..." cut with an ellipsis, right next to the new project, in the view step 5 asks to check; step 2 declares only the cut grid codes, not this one. "Bố cục như hình đã duyệt": the assign dialog stacks the label "Dự án" above a full-width input, while phac/gan-nhieu-can.jpg puts the label on the left and the input on the right like Mã căn; at 1440 the open list also hides the Thôi / Lưu buttons completely.
    Minor, not counted: in ho-so-sua-360 the top edge of the "9 tỷ" input is flush against the sticky header; horizontal scroll on the phone cannot be proven from still images, none visible in the 360 frames.
  network_observed: n-a (driver)

- eval: E14
  run_id: minted-du-an-cho-khop-E14-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-20T13:59:29Z
  output: |
    34 tệp giao diện ngoài bản đồ

- eval: E15
  run_id: minted-du-an-cho-khop-E15-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-20T13:59:29Z
  output: |
    (no raw hex reported in the files this row touches)

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-du-an-cho-khop-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-20T13:59:29Z

- cmd: npm run build
  run_id: minted-du-an-cho-khop-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-20T13:59:29Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-du-an-cho-khop-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-20T13:59:29Z

## Known limits

## Ngoài hợp đồng

## Analyst

Non-discriminating evals (green on both the branch and the baseline):
- E14: bước chấm khuôn xanh cả trên nhánh lẫn trên baseline, là regression-guard có chủ ý (chưa viết lại để assert hành vi mới).
- E15: bước chấm hex thô xanh cả hai phía, là regression-guard có chủ ý.

Baseline không đo:
- bash _acceptance/du-an-cho-khop/rang/chay.sh E1: bo qua baseline: tep _acceptance/du-an-cho-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f8bfc740881c8dbdda4443b5e9b636ee10a14623 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-an-cho-khop/rang/chay.sh E2: bo qua baseline: tep _acceptance/du-an-cho-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f8bfc740881c8dbdda4443b5e9b636ee10a14623 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-an-cho-khop/rang/chay.sh E3: bo qua baseline: tep _acceptance/du-an-cho-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f8bfc740881c8dbdda4443b5e9b636ee10a14623 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-an-cho-khop/rang/chay.sh E4: bo qua baseline: tep _acceptance/du-an-cho-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f8bfc740881c8dbdda4443b5e9b636ee10a14623 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-an-cho-khop/rang/chay.sh E5: bo qua baseline: tep _acceptance/du-an-cho-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f8bfc740881c8dbdda4443b5e9b636ee10a14623 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-an-cho-khop/rang/chay.sh E6: bo qua baseline: tep _acceptance/du-an-cho-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f8bfc740881c8dbdda4443b5e9b636ee10a14623 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-an-cho-khop/rang/chay.sh E7: bo qua baseline: tep _acceptance/du-an-cho-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f8bfc740881c8dbdda4443b5e9b636ee10a14623 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-an-cho-khop/rang/chay.sh E8: bo qua baseline: tep _acceptance/du-an-cho-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f8bfc740881c8dbdda4443b5e9b636ee10a14623 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-an-cho-khop/rang/chay.sh E9: bo qua baseline: tep _acceptance/du-an-cho-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f8bfc740881c8dbdda4443b5e9b636ee10a14623 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-an-cho-khop/rang/chay.sh E10: bo qua baseline: tep _acceptance/du-an-cho-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f8bfc740881c8dbdda4443b5e9b636ee10a14623 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-an-cho-khop/rang/chay.sh E11: bo qua baseline: tep _acceptance/du-an-cho-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f8bfc740881c8dbdda4443b5e9b636ee10a14623 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-an-cho-khop/rang/chay.sh E12: bo qua baseline: tep _acceptance/du-an-cho-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f8bfc740881c8dbdda4443b5e9b636ee10a14623 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E13 failed — màn nhìn thấy: cây dự án ở Bảng hàng còn chữ bị cắt («[MAU] Đồng Lúa Xa...») và hộp gán đặt nhãn «Dự án» phía trên ô thay vì bên trái như hình đã duyệt, danh sách mở che nút Thôi / Lưu ở 1440. Returned to implementation.
