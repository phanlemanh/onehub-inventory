---
schema_version: 2
feature_slug: du-an-cho-khop
verdict: REJECT
failed_evals: [E12]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 341cd5bbb4d1529a4b1b7e8bb401327ad1af8a1c
human_signoff:
---

# Evidence Report: du-an-cho-khop

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

Bo test khong chay: eval do E12 (make check, npm run build, DATABASE_URL= make e2e).

Lenh fail khong gan eval: `bash _acceptance/du-an-cho-khop/rang/chay.sh E12` (gan voi E12, da liet ke o tren).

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
| E12 | AC-9 | script | FAIL |
| E13 | AC-4 | ui-check | PASS |
| E14 | AC-9 | script | PASS |
| E15 | AC-9 | script | PASS |
| E16 | AC-1 | test | PASS |

## Evidence

- eval: E1
  run_id: minted-du-an-cho-khop-E1-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-an-cho-khop/rang/chay.sh
  verified_at: 2026-12-21T12:12:26Z
  output: |
    Duration  102ms (import 33%, tests 32%, transform 30%, worker 5%)

- eval: E2
  run_id: minted-du-an-cho-khop-E2-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-an-cho-khop/rang/chay.sh
  verified_at: 2026-12-21T12:12:26Z
  output: |
    2 passed (27.9s)

- eval: E3
  run_id: r3-l3-1-20261221121226
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-an-cho-khop/rang/chay.sh
  verified_at: 2026-12-21T12:12:26Z
  output: |
    Duration  40.60s (tests 100%)

- eval: E16
  run_id: r3-l3-1-20261221121226
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-an-cho-khop/rang/chay.sh
  verified_at: 2026-12-21T12:12:26Z
  output: |
    Duration  40.60s (tests 100%)

- eval: E4
  run_id: minted-du-an-cho-khop-E4-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-an-cho-khop/rang/chay.sh
  verified_at: 2026-12-21T12:12:26Z
  output: |
    Duration  3.52s (transform 37%, import 29%, tests 22%, environment 12%)

- eval: E5
  run_id: minted-du-an-cho-khop-E5-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-an-cho-khop/rang/chay.sh
  verified_at: 2026-12-21T12:12:26Z
  output: |
    Duration  24.66s (tests 99%)

- eval: E6
  run_id: minted-du-an-cho-khop-E6-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-an-cho-khop/rang/chay.sh
  verified_at: 2026-12-21T12:12:26Z
  output: |
    2 passed (50.2s)

- eval: E7
  run_id: minted-du-an-cho-khop-E7-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-an-cho-khop/rang/chay.sh
  verified_at: 2026-12-21T12:12:26Z
  output: |
    2 passed (45.0s)

- eval: E8
  run_id: minted-du-an-cho-khop-E8-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-an-cho-khop/rang/chay.sh
  verified_at: 2026-12-21T12:12:26Z
  output: |
    Duration  27.86s (tests 99%)

- eval: E9
  run_id: r3-l9-1-20261221121226
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-an-cho-khop/rang/chay.sh
  verified_at: 2026-12-21T12:12:26Z
  output: |
    1 passed (17.8s)

- eval: E10
  run_id: minted-du-an-cho-khop-E10-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-an-cho-khop/rang/chay.sh
  verified_at: 2026-12-21T12:12:26Z
  output: |
    mot-luat-ten: 609 files, one rule, one door, the field in modules/company-config/ui/assign-project.tsx, modules/listings/ui/listing-record-edit.tsx, modules/listings/ui/record-parts/draft-unit.tsx

- eval: E11
  run_id: minted-du-an-cho-khop-E11-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-an-cho-khop/rang/chay.sh
  verified_at: 2026-12-21T12:12:26Z
  output: |
    Duration  17.74s (tests 100%)

- eval: E12
  run_id: minted-du-an-cho-khop-E12-r3
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/du-an-cho-khop/rang/chay.sh
  verified_at: 2026-12-21T12:12:26Z
  output: |
    old test line changed outside the table: tests/db/bang-quyen-api.db.test.ts:92
    old test line changed outside the table: tests/db/bang-quyen.db.test.ts:74

- eval: E13
  run_id: minted-du-an-cho-khop-E13-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-21T12:12:26Z
  screenshot: evidence/E13-step1-o-du-an-chon-360-sang.png
  observed: |
    Opened each frame with Read; each line below is what I saw.
    step1 chon 360 sáng: the Dự án input holds "khu rach"; the dropdown lists "Khu Rạch Mẫu · Sàn tự tạo" first and "Tạo dự án «khu rach»" second. Light theme, 360 wide, no cut text.
    step2 chon 1440 sáng: the same field inside the Căn mới panel next to the grid, the same two rows in the same order. The tree "[MAU] Đồng Lúa Xa…" is cut (declared).
    step3 chon 1440 tối: same content, readable on the dark background.
    step4 chon 360 tối: same, readable.
    step5 gần giống 360 sáng: the input holds "Khu Rách Mẫi". The popup shows the heading "Có phải dự án này?", then "Khu Rạch Mẫu · Sàn tự tạo", then "Không phải — tạo dự án «Khu Rách Mẫi»", wrapped onto 2 lines with nothing cut.
    step6 gần giống 1440 sáng: the same, with each row on a single line.
    step7 and step8 gần giống tối: the same, readable.
    step9 tạo 360 sáng: the input holds "Phố Biển Mới". The popup shows "Chưa có dự án «Phố Biển Mới»" (wrapped) and the create row "Tạo dự án «Phố Biển Mới»" below it.
    step10 tạo 1440 sáng: the same, on 2 lines.
    step11 and step12 tạo tối: readable.
    step13 hồ sơ xem 360 sáng: the LK05-12 record shows "Dự án: Khu Rạch Mẫu" with "Sàn tự tạo" as a small muted line under it; "Khu Rạch Mẫu" is also under the status; no cut text.
    step14 hồ sơ xem 1440 sáng: the same, the panel sits next to the grid with row LK05-12 selected, and the project cell in the grid reads "Khu Rạch Mẫu".
    step15 and step16 hồ sơ xem tối: readable, the same content.
    step17 hồ sơ sửa 360 sáng: the Dự án input holds "Khu Rạch Mẫu", with a Thôi/Lưu bar at the bottom; no horizontal scroll.
    step18 hồ sơ sửa 1440 sáng: the same input, placed after Hướng.
    step19 and step20 hồ sơ sửa tối: readable.
    step21 bảng hàng 1440 sáng: the grid has a Dự án column with "[MAU] Đồng Lúa Xanh" and "Khu Rạch Mẫu"; the tree has the two projects, and the longer name is cut with "…" (declared). The header "Diệ" at the right edge is the grid's own horizontal scroll area.
    step22 bảng hàng tối: the same, readable.
    step23 gán nhiều căn 360 sáng: the "Gán dự án" dialog shows "3 căn đã chọn sẽ thuộc dự án này." and a Dự án input holding "khu"; the dropdown lists "Khu Rạch Mẫu · Sàn tự tạo" (wrapped onto 2 lines) and "Tạo dự án «khu»". The buttons behind the popup are covered by it.
    step24 gán nhiều căn 1440 sáng: the same field and rows on a single line each.
    step25 and step26 gán nhiều căn tối: readable.
    step28 main-vs-DT5 tree cut: side by side, the same "[MAU] Đồng Lúa Xa…" cut at the same letter in both, as declared.
    The references (phac/o-du-an.jpg and phac/so-voi-o-dang-co.jpg) match what I saw: the existing project is on top, the create row is last, the heading "Có phải dự án này?" shows, and the field has the same style as Mã căn.
  network_observed: n-a (driver)

- eval: E14
  run_id: minted-du-an-cho-khop-E14-r3
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-21T12:12:26Z
  output: |
    25 tệp giao diện ngoài bản đồ

- eval: E15
  run_id: minted-du-an-cho-khop-E15-r3
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-21T12:12:26Z
  output: |
    (không in dòng nào — không hex thô)

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh cả trên HEAD lẫn baseline):
- E14: `design-floor-khuon.mjs --kiem` — xanh cả hai phía, là regression-guard có chủ ý của hàng này (không thêm tệp lệch khuôn).
- E15: `design-floor-s4.mjs` — xanh cả hai phía, là regression-guard có chủ ý (không hex thô ở tệp giao diện chạm tới).

Baseline không đo:
- bash _acceptance/du-an-cho-khop/rang/chay.sh E1: bo qua baseline: tep _acceptance/du-an-cho-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 43a4881d504069bf67adf281aa6f6e36ae75ad5c — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-an-cho-khop/rang/chay.sh E2: bo qua baseline: tep _acceptance/du-an-cho-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 43a4881d504069bf67adf281aa6f6e36ae75ad5c — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-an-cho-khop/rang/chay.sh E3: bo qua baseline: tep _acceptance/du-an-cho-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 43a4881d504069bf67adf281aa6f6e36ae75ad5c — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-an-cho-khop/rang/chay.sh E4: bo qua baseline: tep _acceptance/du-an-cho-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 43a4881d504069bf67adf281aa6f6e36ae75ad5c — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-an-cho-khop/rang/chay.sh E5: bo qua baseline: tep _acceptance/du-an-cho-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 43a4881d504069bf67adf281aa6f6e36ae75ad5c — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-an-cho-khop/rang/chay.sh E6: bo qua baseline: tep _acceptance/du-an-cho-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 43a4881d504069bf67adf281aa6f6e36ae75ad5c — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-an-cho-khop/rang/chay.sh E7: bo qua baseline: tep _acceptance/du-an-cho-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 43a4881d504069bf67adf281aa6f6e36ae75ad5c — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-an-cho-khop/rang/chay.sh E8: bo qua baseline: tep _acceptance/du-an-cho-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 43a4881d504069bf67adf281aa6f6e36ae75ad5c — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-an-cho-khop/rang/chay.sh E9: bo qua baseline: tep _acceptance/du-an-cho-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 43a4881d504069bf67adf281aa6f6e36ae75ad5c — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-an-cho-khop/rang/chay.sh E10: bo qua baseline: tep _acceptance/du-an-cho-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 43a4881d504069bf67adf281aa6f6e36ae75ad5c — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-an-cho-khop/rang/chay.sh E11: bo qua baseline: tep _acceptance/du-an-cho-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 43a4881d504069bf67adf281aa6f6e36ae75ad5c — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-an-cho-khop/rang/chay.sh E12: bo qua baseline: tep _acceptance/du-an-cho-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 43a4881d504069bf67adf281aa6f6e36ae75ad5c — eval moi, chay tren code cu khong phan biet gi

Judge panels: không có panel nào được đề xuất ở vòng này.

## Variance

none — every multi-run eval is uniform

## Iterations

Round 3: E12 failed — hai dòng bài cũ (tests/db/bang-quyen-api.db.test.ts:92 và tests/db/bang-quyen.db.test.ts:74) bị đổi ngoài bảng khai ở Notes. Bộ test không chạy vòng này vì E12 đỏ. Hồ sơ vòng 1 và 2 không có trong dữ liệu của lần chạy này. Sau vòng 3: chuyển người quyết, verdict REJECT.
