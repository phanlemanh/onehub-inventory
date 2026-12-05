---
schema_version: 2
feature_slug: chuan-hoa-he-design-2
verdict: REJECT
failed_evals: [E2, E10]
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: d8f4686d1697320d6160dd2c2f25f36b29847f2c
human_signoff:
---

# Evidence Report: chuan-hoa-he-design-2

Round 3. Hai eval chạy lại ở round này (E2, E10) đỏ vì cùng một lỗi dọn cảnh của bộ e2e-db, không phải vì một ca hành vi đỏ. Các eval E1, E3-E9, E12, E17, E19 mang từ round trước (carry-forward). Không có lệnh fail nào không gắn eval.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS (mang từ vòng 2) |
| E2 | AC-2 | script | FAIL |
| E3 | AC-3 | script | PASS (mang từ vòng 2) |
| E4 | AC-3 | script | PASS (mang từ vòng 2) |
| E5 | AC-4 | script | PASS (mang từ vòng 2) |
| E6 | AC-5 | script | PASS (mang từ vòng 2) |
| E7 | AC-6 | script | PASS (mang từ vòng 2) |
| E8 | AC-7 | script | PASS (mang từ vòng 2) |
| E9 | AC-7 | ui-check | PASS (mang từ vòng 2) |
| E10 | AC-8 | script | FAIL |
| E11 | AC-8 | test | PASS |
| E12 | AC-9 | script | PASS (mang từ vòng 1) |
| E13 | AC-10 | script | PASS |
| E14 | AC-1 | ui-check | PASS |
| E15 | AC-1 | script | PASS |
| E16 | AC-4 | script | PASS |
| E17 | AC-9 | script | PASS (mang từ vòng 1) |
| E18 | AC-10 | script | PASS |
| E19 | AC-10 | script | PASS (mang từ vòng 1) |

## Evidence

- eval: E2
  run_id: minted-chuan-hoa-he-design-2-E2-r3
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-05T15:31:05Z
  output: |
    tests/e2e/chuan-hoa-mo-can.spec.ts: 5 passed ở 1440 (mã căn là liên kết thật; phép kiểm đỏ trên luật hỏng), 3 skipped ở 360/414/1024.
    tests/e2e-db/chuan-hoa-mo-can.spec.ts: 1 passed ở 1440 (lối tắt trạng thái rồi nơi chốn của cột thứ hai), 3 skipped.
    Lỗi ngoài ca kiểm, ở bước dọn cảnh: "the signed-in suite wrote into _acceptance/ (1 files): _acceptance/chuan-hoa-he-design-2/evidence/E14-step2.png — write run artefacts under .acceptance-runs/ or test-results/".
    Nguồn: tests/e2e-db/canh-ho-so.ts:75 (ketThucCanh, gọi từ teardown.ts:20). 1 error was not a part of any test.

- eval: E10
  run_id: minted-chuan-hoa-he-design-2-E10-r3
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-05T15:31:05Z
  output: |
    tests/e2e-db/chuan-hoa-tuy-chinh.spec.ts «AC-8 · company layer edits in the cell»: 6 passed ở 1440 (bốn ô lưu bằng Enter và còn sau tải lại; Esc; bấm ra ngoài; trùng tên; vai Đầu khách; «…» → «Sửa»), 18 skipped ở 360/414/1024.
    Lỗi ngoài ca kiểm, cùng chỗ với E2: "the signed-in suite wrote into _acceptance/ (1 files): _acceptance/chuan-hoa-he-design-2/evidence/E14-step2.png".
    Nguồn: tests/e2e-db/canh-ho-so.ts:75 (ketThucCanh, gọi từ teardown.ts:20). 1 error was not a part of any test.

- eval: E11
  run_id: minted-chuan-hoa-he-design-2-E11-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.test.lop_rieng_unit
  verified_at: 2026-12-05T15:31:05Z
  output: |
    npx vitest run src/modules/company-config/ui/layer-cell-edit.test.tsx (verbose) hoàn tất, không ca nào đỏ.

- eval: E13
  run_id: minted-chuan-hoa-he-design-2-E13-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-05T15:31:05Z
  output: |
    2 passed (13.9s)

- eval: E14
  run_id: minted-chuan-hoa-he-design-2-E14-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-05T15:31:05Z
  screenshot: evidence/E14-step1.png
  observed: |
    Sau frames. ro-dong 1440: hovering row 3 (1202) shows an open icon in the # cell of that row. ngan-theo-dong 1440: panel is 1101 · S1.01 and row 2 is the only highlighted row. ghim 1440: pinned panel is 1101 with one highlighted row. toi 1024 (dark): panel 1101, open icon in the # cell of row 2. tuy-chinh-sua-o 1440: edit frame sits over the first cell, text "Hướng ban công". thanh-vien 1440 light and dark: role badges (Đầu chủ, Đầu khách, Quản trị sàn, Trưởng nhóm) are neutral grey, no brand blue. goi-y-but-chi 1440: tooltip "Bấm Enter để đổi ô này" beside the pencil on the 2,71 tỷ cell.
    Truoc frames. ro-dong: no icon in the # cell on hover. ngan-theo-dong: click on 1101 but panel shows 0905 (mismatch with the row clicked). ghim: pinned panel is 0905 while the 1101 cell is selected. toi 1024: no open icon. tuy-chinh-sua-o: no edit frame, selection border only on another cell (Loại số). thanh-vien light and dark: blue-tinted role badges. goi-y-but-chi: pencil with no text.
    All of this matches Expected.
  network_observed: n-a (driver)
  # Ghi chú: khung lấy từ ảnh bằng chứng đã có (E14-step1 = sau ro-dong, E14-step2 = trước ro-dong), không chụp mới trên trình duyệt. E14-step2.png là tệp bị bộ e2e-db báo là bị ghi trong _acceptance/ (xem E2, E10).

- eval: E15
  run_id: minted-chuan-hoa-he-design-2-E15-r3
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-05T15:31:05Z
  output: |
    design-floor-khuon --kiem: không có dòng «lệch:» cho nhóm luoi; 10 tệp giao diện ngoài bản đồ.

- eval: E16
  run_id: minted-chuan-hoa-he-design-2-E16-r3
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-05T15:31:05Z
  output: |
    design-floor-khuon --kiem: không có dòng «lệch:» cho nhóm ho-so-can; 10 tệp giao diện ngoài bản đồ.

- eval: E18
  run_id: minted-chuan-hoa-he-design-2-E18-r3
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-05T15:31:05Z
  output: |
    design-floor-khuon --kiem: không có dòng «lệch:» cho nhóm luong-nhieu-buoc; 10 tệp giao diện ngoài bản đồ.

### Eval mang từ round trước (carry-forward)

- eval: E1
  run_id: minted-chuan-hoa-he-design-2-E1-r2
  exit_code: 0
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-05T03:47:43Z
  carried_from_round: 2
  # carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E3
  run_id: minted-chuan-hoa-he-design-2-E3-r2
  exit_code: 0
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-05T03:47:43Z
  carried_from_round: 2
  # carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E4
  run_id: minted-chuan-hoa-he-design-2-E4-r2
  exit_code: 0
  verifier: _acceptance/may-giu-nut/rang/chay.sh
  verified_at: 2026-12-05T03:47:43Z
  carried_from_round: 2
  # carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E5
  run_id: minted-chuan-hoa-he-design-2-E5-r2
  exit_code: 0
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-05T03:47:43Z
  carried_from_round: 2
  # carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E6
  run_id: minted-chuan-hoa-he-design-2-E6-r2
  exit_code: 0
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-05T03:47:43Z
  carried_from_round: 2
  # carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E7
  run_id: minted-chuan-hoa-he-design-2-E7-r2
  exit_code: 0
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-05T03:47:43Z
  carried_from_round: 2
  # carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E8
  run_id: minted-chuan-hoa-he-design-2-E8-r2
  exit_code: 0
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-05T03:47:43Z
  carried_from_round: 2
  # carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E9
  run_id: minted-chuan-hoa-he-design-2-E9-r2
  exit_code: 0
  verifier: config:executors.ui-check
  verified_at: 2026-12-05T03:47:43Z
  carried_from_round: 2
  screenshot: evidence/E9-step1.png
  observed: |
    mo-0: table only, no panel, row 1101 selected. mo-1: panel is semi-transparent, the table rows show through its text, and its left edge sits a few px right of the final position; this is clearly an in-between frame. mo-2: panel fully opaque and settled. sau-0: panel frame already shows 1202 · S1.01 with an empty body, row 1202 highlighted. sau-1: same frame position, body content partly faded, row 1202 highlighted. sau-2: body fully opaque with 4,32 tỷ. mo-360-0: phone list with no panel. mo-360-1: full-width panel with the list faintly visible through it, no horizontal offset. pha/mo-khong-chuyen-dong-1: fully opaque settled panel for 1101, identical to mo-2, no partial fade, so it is graded as NO mid-panel and the red direction holds. All of this matches Expected.
  network_observed: n-a (driver)
  # carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E12
  run_id: minted-chuan-hoa-he-design-2-E12-r1
  exit_code: 0
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-05T03:01:08Z
  carried_from_round: 1
  # carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E17
  run_id: minted-chuan-hoa-he-design-2-E17-r1
  exit_code: 0
  verifier: config:executors.design.khuon
  verified_at: 2026-12-05T03:01:08Z
  carried_from_round: 1
  # carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E19
  run_id: minted-chuan-hoa-he-design-2-E19-r1
  exit_code: 0
  verifier: config:executors.design.khuon
  verified_at: 2026-12-05T03:01:08Z
  carried_from_round: 1
  # carry-forward tu round 1 — delta khong cham paths cua eval

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-chuan-hoa-he-design-2-SUITE-make_check-r3
  exit_code: 0
  verified_at: 2026-12-05T15:31:05Z

- cmd: npm run build
  run_id: minted-chuan-hoa-he-design-2-SUITE-build-r3
  exit_code: 0
  verified_at: 2026-12-05T15:31:05Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-chuan-hoa-he-design-2-SUITE-DATABASE_URL_make_e2e-r3
  exit_code: 0
  verified_at: 2026-12-05T15:31:05Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh ở cả bản hiện tại lẫn baseline), cần viết lại để khẳng định hành vi mới hoặc xác nhận là phép giữ chủ ý:
- E15, E16, E18 (cùng một lệnh design-floor-khuon --kiem): baseline green, tức lệnh chấm khuôn qua cả trên code cũ. Đây là phép giữ hồi quy, không chứng minh hành vi mới của hàng này.

Baseline không đo:
- bash _acceptance/chuan-hoa-he-design-2/rang/chay.sh E2: bo qua baseline: tep _acceptance/chuan-hoa-he-design-2/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d641be3da2858e386189da4a9679421e4ca9a51 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/chuan-hoa-he-design-2/rang/chay.sh E10: bo qua baseline: tep _acceptance/chuan-hoa-he-design-2/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d641be3da2858e386189da4a9679421e4ca9a51 — eval moi, chay tren code cu khong phan biet gi
- npx vitest run src/modules/company-config/ui/layer-cell-edit.test.tsx --coverage.enabled=false --reporter=verbose: bo qua baseline: tep src/modules/company-config/ui/layer-cell-edit.test.tsx co o cay dang kiem nhung chua co o merge-base 6d641be3da2858e386189da4a9679421e4ca9a51 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/chuan-hoa-he-design-2/rang/chay.sh E13: bo qua baseline: tep _acceptance/chuan-hoa-he-design-2/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d641be3da2858e386189da4a9679421e4ca9a51 — eval moi, chay tren code cu khong phan biet gi

Nguyên nhân hai eval đỏ: các ca kiểm hành vi của E2 và E10 ở 1440 đều xanh; lỗi đến từ bước dọn cảnh của bộ e2e-db (tests/e2e-db/canh-ho-so.ts:75), vốn đòi bộ kiểm có đăng nhập không được ghi vào _acceptance/. Nó thấy tệp _acceptance/chuan-hoa-he-design-2/evidence/E14-step2.png bị đổi (cây làm việc cũng cho thấy tệp này ở trạng thái đã sửa). Tệp này là khung ảnh bằng chứng của E14, được chép từ ảnh có sẵn, nên cần chốt tệp đó ở trạng thái đã commit hoặc dời cách chụp ra ngoài _acceptance/ rồi chạy lại E2 và E10.

## Judge

Không có panel chấm nào được đề xuất ở round này, nên không có mục judgment và không có human_override cần điền.

## Variance

none — mọi eval nhiều lần chạy đều đồng nhất (mọi eval round này chạy một lần, không ngẫu nhiên).

## Iterations

Round 1: chạy E12, E17, E19 (đạt, mang sang các round sau).
Round 2: chạy E1, E3, E4, E5, E6, E7, E8, E9 (đạt, mang sang round 3).
Round 3: E2, E10 failed — bộ e2e-db báo tệp E14-step2.png trong _acceptance/ bị ghi trong lúc chạy (lỗi dọn cảnh, các ca hành vi ở 1440 đều xanh). Round thứ ba, báo người quyết, verdict REJECT.
