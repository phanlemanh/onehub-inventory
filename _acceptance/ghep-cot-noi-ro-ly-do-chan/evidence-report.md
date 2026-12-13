---
schema_version: 2
feature_slug: ghep-cot-noi-ro-ly-do-chan
verdict: BLOCKED
failed_evals: []
reason: "Lệnh `DATABASE_URL= make e2e` (lệnh suite, không gắn eval) đã chạy quá 30 phút (ngưỡng long_running mặc định, không tìm thấy khai báo long_running trong evals/) mà chưa có dòng kết thúc. Lệnh được chuyển nền ở lần gọi đầu (ID bkh7q4xz4), tệp đầu ra vẫn rỗng vì khung bọc chỉ in khi xong. Tiến trình Playwright worker vẫn chạy (PID 2023, tuổi 06:23 ở lần kiểm cuối). Không có exit code thật nên không kết luận PASS hay FAIL. Không khởi động bản sao thứ hai, không dừng tiến trình. Cần khai long_running cho e2e hoặc người xem lại tiến trình bkh7q4xz4 khi nó kết thúc."
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: e9d2cca84a8a3d574df52f86cc0e7abdb74d6f61
human_signoff:
---

# Evidence Report: ghep-cot-noi-ro-ly-do-chan

Vòng 4. Mọi eval có lệnh chạy được đều xanh; riêng lệnh suite `DATABASE_URL= make e2e` chưa kết thúc nên báo cáo dừng ở BLOCKED.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-2 | test | PASS (mang từ vòng 1) |
| E2 | AC-3 | test | PASS |
| E3 | AC-1 | script | PASS (mang từ vòng 1) |
| E4 | AC-4 | script | PASS |
| E5 | AC-7 | test | PASS |
| E6 | AC-8 | test | PASS |
| E7 | AC-3 | ui-check | PASS |
| E8 | AC-3 | script | PASS |
| E9 | AC-3 | script | PASS |
| E10 | AC-2 | script | PASS (mang từ vòng 1) |
| E11 | AC-8 | script | PASS |
| E12 | AC-5 | script | PASS |
| E13 | AC-8 | script | PASS |

## Evidence

- eval: E2
  run_id: minted-ghep-cot-noi-ro-ly-do-chan-E2-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghep-cot-noi-ro-ly-do-chan/rang/chay.sh
  verified_at: 2026-12-13T13:26:07Z
  output: |
    (không có dòng kết quả ngoài dòng kết thúc của khung bọc)

- eval: E4
  run_id: minted-ghep-cot-noi-ro-ly-do-chan-E4-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghep-cot-noi-ro-ly-do-chan/rang/chay.sh
  verified_at: 2026-12-13T13:26:07Z
  output: |
    11 passed (37.4s)

- eval: E12
  run_id: minted-ghep-cot-noi-ro-ly-do-chan-E12-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghep-cot-noi-ro-ly-do-chan/rang/chay.sh
  verified_at: 2026-12-13T13:26:07Z
  output: |
    11 passed (37.4s)  (cùng lệnh với E4, chạy một lần)

- eval: E5
  run_id: minted-ghep-cot-noi-ro-ly-do-chan-E5-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghep-cot-noi-ro-ly-do-chan/rang/chay.sh
  verified_at: 2026-12-13T13:26:07Z
  output: |
    (không có dòng kết quả ngoài dòng kết thúc của khung bọc)

- eval: E6
  run_id: minted-ghep-cot-noi-ro-ly-do-chan-E6-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghep-cot-noi-ro-ly-do-chan/rang/chay.sh
  verified_at: 2026-12-13T13:26:07Z
  output: |
    (không có dòng kết quả ngoài dòng kết thúc của khung bọc)

- eval: E7
  run_id:
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-13T13:26:07Z
  screenshot: evidence/E7-step1.png
  observed: |
    E7-step1 (doi-cot 1440 light): The column step shows "Giá chào" taken from the "Giá gốc" column, with the example 2500 · 2507 · 2514. "Còn 1 câu" sits next to one yellow "Cần người" row ("Lưu ý": «Giữ làm trường riêng» / «Bỏ cột»). The kept group "3 cột giữ làm trường riêng của sàn" is open with three rows: "Giá chào — Chữ · lưu tên «Giá chào (tệp)»", "Lưu ý — Chữ" with no name note, and "Lưu ý — Chữ · lưu tên «Lưu ý (tệp)»". Text is clear, nothing overlaps, no horizontal scrollbar.
    E7-step2 (doi-cot 1024 dark): Same content on a dark background. "Còn 1 câu" is under the heading and matches the one "Cần người" row. The kept group is open with the same three rows, and "lưu tên" appears only on the two rows with a different name. Long examples wrap but stay whole, and the contrast is good.
    E7-step3 (du-20 1440 light): The row "Giá chào / Giá chào / 3000 · 3010 · 3020" has the red "Chặn" mark and the reason "Sàn đã đủ 20 trường riêng, tính cả cột mới của tệp này — bỏ cột này để đi tiếp." with a "Bỏ cột" button. "Còn 1 câu" matches the one coloured row. The line "0 cột giữ làm trường riêng của sàn" is collapsed. The row is fully readable.
    E7-step4 (du-20 1024 dark): The same Chặn row with the reason wrapped over three lines and the "Bỏ cột" button. "Còn 1 câu" is under the heading. No cut or overlapping text, and the red mark is readable on dark.
    E7-step5 (giữ-tên-khác 1440 light): The Chặn row shows «Giá chào (tệp)» đã có chỗ khác dùng — giữ cột với tên khác hay bỏ cột? The buttons are "Giữ với tên «Giá chào (tệp 2)»" and "Bỏ cột". "Còn 1 câu" matches. All text is readable.
    E7-step6 (áp-bị-chặn 1440 light): The preview step shows a red message "Cột «Giá chào» chưa giữ được làm trường riêng — bạn về bước Ghép cột xem lý do và sửa trước khi áp." The counters read Giữ nguyên 6 / Máy sửa 0 / Cần người 6 / Chặn 6, the table has a pink Giá chào column, and the buttons read "Quay lại", "Còn 6 chỗ chặn" and "Áp 0 dòng · 6 ô giữ chữ gốc". The message names the column.
  network_observed: n-a (driver)

- eval: E8
  run_id: minted-ghep-cot-noi-ro-ly-do-chan-E8-r4
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-13T13:26:07Z
  output: |
    2 tệp giao diện ngoài bản đồ

- eval: E9
  run_id: minted-ghep-cot-noi-ro-ly-do-chan-E9-r4
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.floor
  verified_at: 2026-12-13T13:26:07Z
  output: |
    (không có dòng in ra: sàn thiết kế không báo mã màu thô)

- eval: E11
  run_id: minted-ghep-cot-noi-ro-ly-do-chan-E11-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghep-cot-noi-ro-ly-do-chan/rang/chay.sh
  verified_at: 2026-12-13T13:26:07Z
  output: |
    (không có dòng kết quả ngoài dòng kết thúc của khung bọc)

- eval: E13
  run_id: minted-ghep-cot-noi-ro-ly-do-chan-E13-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghep-cot-noi-ro-ly-do-chan/rang/chay.sh
  verified_at: 2026-12-13T13:26:07Z
  output: |
    pha-thu: 9/9

### Eval mang từ vòng trước (carry-forward)

- eval: E1
  run_id: minted-ghep-cot-noi-ro-ly-do-chan-E1-r1
  exit_code: 0
  verifier: _acceptance/ghep-cot-noi-ro-ly-do-chan/rang/chay.sh
  verified_at: 2026-12-13T10:28:31Z
  carried_from_round: 1
  # carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E3
  run_id: minted-ghep-cot-noi-ro-ly-do-chan-E3-r1
  exit_code: 0
  verifier: _acceptance/ghep-cot-noi-ro-ly-do-chan/rang/chay.sh
  verified_at: 2026-12-13T10:28:31Z
  carried_from_round: 1
  # carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E10
  run_id: minted-ghep-cot-noi-ro-ly-do-chan-E10-r1
  exit_code: 0
  verifier: _acceptance/ghep-cot-noi-ro-ly-do-chan/rang/chay.sh
  verified_at: 2026-12-13T10:28:31Z
  carried_from_round: 1
  # carry-forward tu round 1 — delta khong cham paths cua eval

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-ghep-cot-noi-ro-ly-do-chan-SUITE-make_check-r4
  exit_code: 0
  verified_at: 2026-12-13T13:26:07Z

- cmd: npm run build
  run_id: minted-ghep-cot-noi-ro-ly-do-chan-SUITE-build-r4
  exit_code: 0
  verified_at: 2026-12-13T13:26:07Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-ghep-cot-noi-ro-ly-do-chan-SUITE-DATABASE_URL_make_e2e-r4
  trạng thái: chưa kết thúc, không có exit code thật (không kết luận PASS hay FAIL)
  ghi chú: đã chạy hơn 30 phút ở nền (ID bkh7q4xz4), tệp đầu ra rỗng, Playwright worker PID 2023 vẫn chạy; không khởi động bản sao, không dừng tiến trình.

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 1 — baseline khong do lai round nay. Mọi eval ghi baseline n-a vì vòng này không đo lại.

Eval không phân biệt (xanh cả trên mã mới lẫn mã cũ), cần viết lại để khẳng định hành vi mới hoặc xác nhận là lưới hồi quy có chủ ý:
- E8 (config:executors.design.khuon)
- E9 (config:executors.design.floor) — theo hợp đồng đây là lưới bắt buộc của kho cho mọi vòng chạm giao diện, không phải bằng chứng riêng cho AC-3.

Panel giám khảo: không có eval judgment nào trong vòng này, không có panel.

## Variance

none — every multi-run eval is uniform (mọi eval chạy một lần, không eval nào có runs lớn hơn 1).

## Iterations

Round 1: E1, E3, E10 được đo và mang tiếp sang các vòng sau.
Round 2: bị từ chối, hồ sơ báo cáo và phát hiện đã ghi (commit 64638367).
Round 3: đạt trên 7825b5c8.
Round 4: BLOCKED — các eval chạy được đều xanh trên e9d2cca8; lệnh suite `DATABASE_URL= make e2e` chưa kết thúc sau hơn 30 phút nên chưa có kết luận. Cách gỡ: khai long_running cho e2e rồi chạy lại với thời hạn dài hơn, hoặc người xem kết quả tiến trình bkh7q4xz4 khi nó xong.
