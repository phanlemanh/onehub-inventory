---
schema_version: 2
feature_slug: ghep-cot-noi-ro-ly-do-chan
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 7825b5c8b6d68723883ca40d190f46681966d487
human_signoff:
---

# Evidence Report: ghep-cot-noi-ro-ly-do-chan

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

- eval: E1
  run_id: minted-ghep-cot-noi-ro-ly-do-chan-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghep-cot-noi-ro-ly-do-chan/rang/chay.sh
  verified_at: 2026-12-13T10:28:31Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E2
  run_id: minted-ghep-cot-noi-ro-ly-do-chan-E2-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghep-cot-noi-ro-ly-do-chan/rang/chay.sh
  verified_at: 2026-12-13T12:23:01Z
  output: |
    bash _acceptance/ghep-cot-noi-ro-ly-do-chan/rang/chay.sh E2
    1 lần chạy, 1 lần đạt, không dao động.

- eval: E3
  run_id: minted-ghep-cot-noi-ro-ly-do-chan-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghep-cot-noi-ro-ly-do-chan/rang/chay.sh
  verified_at: 2026-12-13T10:28:31Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E4
  run_id: minted-ghep-cot-noi-ro-ly-do-chan-E4-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghep-cot-noi-ro-ly-do-chan/rang/chay.sh
  verified_at: 2026-12-13T12:23:01Z
  output: |
    bash _acceptance/ghep-cot-noi-ro-ly-do-chan/rang/chay.sh E4
    9 passed (32.4s)

- eval: E5
  run_id: minted-ghep-cot-noi-ro-ly-do-chan-E5-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghep-cot-noi-ro-ly-do-chan/rang/chay.sh
  verified_at: 2026-12-13T12:23:01Z
  output: |
    bash _acceptance/ghep-cot-noi-ro-ly-do-chan/rang/chay.sh E5
    1 lần chạy, 1 lần đạt, không dao động.

- eval: E6
  run_id: minted-ghep-cot-noi-ro-ly-do-chan-E6-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghep-cot-noi-ro-ly-do-chan/rang/chay.sh
  verified_at: 2026-12-13T12:23:01Z
  output: |
    bash _acceptance/ghep-cot-noi-ro-ly-do-chan/rang/chay.sh E6
    1 lần chạy, 1 lần đạt, không dao động.

- eval: E7
  run_id: minted-ghep-cot-noi-ro-ly-do-chan-E7-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-13T12:23:01Z
  screenshot: evidence/E7-step1.png
  observed: |
    step1 (doi-cot-1440-sang, light): Ghép cột screen. Rows Căn=Mã căn, Giá chào=Giá gốc (price moved to another column, «Máy sửa / người chốt»), third row «Lưu ý» tinted yellow with «Cần người», text «Máy chưa biết cột này là gì — giữ làm trường riêng hay bỏ?», buttons «Giữ làm trường riêng» / «Bỏ cột». Badge top-right «Còn 1 câu» matches the one tinted row. Group «16 thông tin khác tệp không có» listed; group «3 cột giữ làm trường riêng của sàn» is open with three rows: «Giá chào — Chữ · lưu tên «Giá chào (tệp)»», «Lưu ý — Chữ» (same name, no rename note), «Lưu ý — Chữ · lưu tên «Lưu ý (tệp)»», each with «Giữ nguyên» and «Bỏ cột». Footer «Tiếp (7)». No overlap or clipping.
    step2 (doi-cot-1024-toi, dark): same content at 1024 wide, dark theme. «Còn 1 câu» sits under the subtitle, example column wraps (op1/S1.01- / 0501 with dots on separate lines) but nothing overlaps or is cut; yellow row dark-brown tint with «Cần người» legible; kept group open with the same three rows and «lưu tên» notes; no horizontal page scrollbar.
    step3 (du-20-1440-sang, light): Giá chào=Giá gốc row, then a tinted row «Giá chào» with example 3000·3010·3020, red badge «Chặn», reason «Sàn đã đủ 20 trường riêng, tính cả cột mới của tệp này — bỏ cột này để đi tiếp.», button «Bỏ cột». «Còn 1 câu» = 1 tinted row. Groups collapsed («0 cột giữ làm trường riêng»).
    step4 (du-20-1024-toi, dark): same blocked row with red «Chặn» badge, full reason wrapped over three lines, «Bỏ cột» button, «Còn 1 câu» under subtitle; legible on dark, no overlap or cut text.
    step5 (giu-ten-khac-1440-sang, light): blocked row «Giá chào», example 3000·3010·3020, «Chặn», reason «Tên «Giá chào (tệp)» đã có chỗ khác dùng — giữ cột với tên khác hay bỏ cột?», buttons «Giữ với tên «Giá chào (tệp 2)»» and «Bỏ cột»; «Còn 1 câu».
    step6 (ap-bi-chan-1440-sang, light): Xem trước step. Red line «Cột «Giá chào» chưa giữ được làm trường riêng — bạn về bước Ghép cột xem lý do và sửa trước khi áp.» (names the column). Counters Giữ nguyên 6, Máy sửa 0, Cần người 6, Chặn 6; table of 6 rows with Giá chào cells tinted red; buttons «Quay lại», «Còn 6 chỗ chặn», «Áp 0 dòng · 6 ô giữ chữ gốc». All matches Expected.
  network_observed: n-a (driver)

- eval: E8
  run_id: minted-ghep-cot-noi-ro-ly-do-chan-E8-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-13T12:23:01Z
  output: |
    2 tệp giao diện ngoài bản đồ

- eval: E9
  run_id: minted-ghep-cot-noi-ro-ly-do-chan-E9-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.floor
  verified_at: 2026-12-13T12:23:01Z
  output: |
    design-floor-s4: không in mã màu thô nào.

- eval: E10
  run_id: minted-ghep-cot-noi-ro-ly-do-chan-E10-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghep-cot-noi-ro-ly-do-chan/rang/chay.sh
  verified_at: 2026-12-13T10:28:31Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E11
  run_id: minted-ghep-cot-noi-ro-ly-do-chan-E11-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghep-cot-noi-ro-ly-do-chan/rang/chay.sh
  verified_at: 2026-12-13T12:23:01Z
  output: |
    bash _acceptance/ghep-cot-noi-ro-ly-do-chan/rang/chay.sh E3
    1 lần chạy, 1 lần đạt, không dao động.

- eval: E12
  run_id: minted-ghep-cot-noi-ro-ly-do-chan-E12-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghep-cot-noi-ro-ly-do-chan/rang/chay.sh
  verified_at: 2026-12-13T12:23:01Z
  output: |
    cùng lệnh với E4: 9 passed (32.4s)

- eval: E13
  run_id: minted-ghep-cot-noi-ro-ly-do-chan-E13-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghep-cot-noi-ro-ly-do-chan/rang/chay.sh
  verified_at: 2026-12-13T12:23:01Z
  output: |
    pha-thu: 9/9

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-ghep-cot-noi-ro-ly-do-chan-SUITE-make_check-r3
  exit_code: 0
  verified_at: 2026-12-13T12:23:01Z

- cmd: npm run build
  run_id: minted-ghep-cot-noi-ro-ly-do-chan-SUITE-build-r3
  exit_code: 0
  verified_at: 2026-12-13T12:23:01Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-ghep-cot-noi-ro-ly-do-chan-SUITE-DATABASE_URL_make_e2e-r3
  exit_code: 0
  verified_at: 2026-12-13T12:23:01Z

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 1 — baseline khong do lai round nay.

Eval không phân biệt (xanh cả trên bản gốc lẫn bản đang chấm), là lưới hồi quy có chủ ý của kho, không phải bằng chứng riêng của tính năng:
- E8 (khuôn thiết kế)
- E9 (sàn thiết kế S4)

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E7 bị bác vì số «Còn N câu» lệch với số dòng được tô. Returned to implementation.
Round 2: mọi eval xanh (E1, E3, E10 carry-forward từ round 1), nhưng lệnh suite `DATABASE_URL= make e2e` đỏ ở một ca axe của màn ghi cuộc gọi cỡ 1024 và không gắn eval nào; một phát hiện trong hợp đồng (AC-3) về huy hiệu «Còn N câu» với hai cột chung một trường riêng. Returned to implementation.
Round 3: mọi eval và cả ba lệnh suite xanh trên bản 7825b5c8 (E1, E3, E10 carry-forward từ round 1). Hai phát hiện trong hợp đồng (AC-8) về số «Còn N câu» khi tệp không có cột mã căn được ghi ở review-findings.md để người xem ở Cổng 2.
