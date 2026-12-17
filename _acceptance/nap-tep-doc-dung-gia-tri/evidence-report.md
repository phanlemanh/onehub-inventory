---
schema_version: 2
verdict: REJECT
failed_evals: [E8]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: d4d849932f4397e7114eebabd69db8e71a2b9f02
human_signoff:
---

# Evidence Report: nap-tep-doc-dung-gia-tri

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

Lệnh fail không gắn eval nào: không có. Lệnh duy nhất fail là `ui-check:E8`, đã gắn eval E8.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-5 | test | PASS |
| E3 | AC-6 | test | PASS |
| E4 | AC-5 | script | PASS |
| E5 | AC-6 | script | PASS |
| E6 | AC-7 | script | PASS |
| E7 | AC-6 | script | PASS |
| E8 | AC-6 | ui-check | FAIL |
| E9 | AC-7 | test | PASS |
| E10 | AC-6 | script | PASS |
| E11 | AC-7 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-nap-tep-doc-dung-gia-tri-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-doc-dung-gia-tri/rang/chay.sh
  verified_at: 2026-12-17T11:57:58Z
  output: |
    Duration  494ms (transform 38%, import 32%, tests 29%, worker 1%)

- eval: E2
  run_id: minted-nap-tep-doc-dung-gia-tri-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-doc-dung-gia-tri/rang/chay.sh
  verified_at: 2026-12-17T11:57:58Z
  output: |
    Duration  11.72s (tests 92%, transform 4%, import 3%)

- eval: E3
  run_id: minted-nap-tep-doc-dung-gia-tri-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-doc-dung-gia-tri/rang/chay.sh
  verified_at: 2026-12-17T11:57:58Z
  output: |
    Duration  7.09s (tests 35%, transform 29%, import 23%, environment 13%)

- eval: E4
  run_id: minted-nap-tep-doc-dung-gia-tri-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-doc-dung-gia-tri/rang/chay.sh
  verified_at: 2026-12-17T11:57:58Z
  output: |
    Duration  17.91s (tests 92%, transform 5%, import 3%)

- eval: E5
  run_id: minted-nap-tep-doc-dung-gia-tri-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-doc-dung-gia-tri/rang/chay.sh
  verified_at: 2026-12-17T11:57:58Z
  output: |
    Duration  25.25s (tests 96%, import 2%, transform 2%)

- eval: E6
  run_id: minted-nap-tep-doc-dung-gia-tri-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-doc-dung-gia-tri/rang/chay.sh
  verified_at: 2026-12-17T11:57:58Z
  output: |
    Duration  35.49s (tests 97%, import 1%, transform 1%)

- eval: E7
  run_id: minted-nap-tep-doc-dung-gia-tri-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-doc-dung-gia-tri/rang/chay.sh
  verified_at: 2026-12-17T11:57:58Z
  output: |
    2 passed (42.4s)

- eval: E8
  run_id: 20261217115758
  exit_code: 1
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-17T11:57:58Z
  screenshot: /Users/manh-macmini/dev/onehub-inventory/.claude/worktrees/nt-c-doc-dung-gia-tri-f19383/.acceptance-runs/nap-tep-doc-dung-gia-tri/s4-ui/20261217115758/E8-step1.png
  observed: |
    Frames read (copied from evidence): E8-step1.png = gia-tri-1440-sang (light), E8-step1-toi.png = gia-tri-1024-toi (dark), E8-step2.png = xem-truoc-1440-sang, E8-step2-toi.png = xem-truoc-1024-toi.

    Value step (both themes): 7 questions each with a fieldset legend «value» ở cột X · 1 ô plus a plain-text reason: 2026-05-08 (Excel đã đổi chữ gốc thành ngày), 45 and 500 triệu (Xa các giá khác trong cột, ở giữa là 4,65 tỷ), 450 (Chưa đọc ra số tiền), 1.250 and 75.125 (Đọc được hai cách), 13/25 (Chưa đọc ra ngày). No overlapping text, no question clipped. Phone line: "Cột Ghi chú: 2 ô có số điện thoại — không vào tin, bản ghi che phần này"; address line: 1 ô. Repeated codes: GT-003 (dòng 3 và 10), op1/S1.01-0501 (5 và 250), GT-007 (7 và 255), each with two buttons. Selected button is distinguishable: GT-003 shows Dòng 10 selected with a ring (Dòng 3 plain), Dòng 5 and Dòng 7 tinted (light blue on light, navy with blue text on dark) against plain Dòng 250/255. Next button reads Tiếp (13). At 1024 dark the last line "Giữ nguyên mã … · 256 ô" wraps with a lone "ô" on the second line (not cut). Text readable on both backgrounds.

    Preview step: counters Giữ nguyên 761, Máy sửa 530, Cần người 269, Chặn 0. Reason list: 2 ô giá lệch xa (dòng 30, 40); 1 ô Excel đổi thành ngày (dòng 20); 2 ô số đọc được hai cách (dòng 48, 205); 2 ô có số điện thoại (dòng 60, 210); 1 ô có địa chỉ (dòng 70); 3 dòng trùng mã (dòng 3, 250, 255). Table of 50 rows, tinted cells for doubtful values. Table is clipped at the right edge: at 1440 the Ghi chú column text is cut («view đường nội», «căn góc 2 mặt c»); at 1024 the table stops at Diện tích and a digit of Phòng ngủ is half cut. Apply button: «Áp 257 dòng · 539 ô giữ chữ gốc».

    Compare with dap-an.json (nhieu-lo.xlsx, 260 rows): price-far 2 cells rows 30,40 OK; excel-date 1 row 20 OK; number-two-ways 2 rows 48,205 OK; phone 2 rows 60,210 OK; address 1 row 70 OK; ask cells total 7 + 2 + 1 + 3 = 13 = Tiếp (13) OK; repeated pairs [3,10],[5,250],[7,255] OK. MISMATCH: dap-an duplicate-unit rows [10,250,255] and left [10,250,255], but the picture and preview line say rows 3,250,255 (the run presses Dòng 10, so row 3 is left). Explainable by the interaction in the spec but not equal to dap-an. Also the pictures are dated 13:18, while src commits 9a1ebb9e1 (17:14) and 9a2901365 (17:24) changed phone/sum reading afterwards, so they do not come from the graded commit as the step requires.
  network_observed: n-a (driver)
  output: |
    PASS: opened all 4 frames; every question has a plain-text reason (7 of 7); selected repeated-code button distinguishable in light and dark; counts 13 / rows 30,40 / 20 / 48,205 / 60,210 / 70 / pairs 3-10, 5-250, 7-255 match dap-an.json.
    FAIL: duplicate rows shown 3,250,255 vs dap-an duplicate-unit/left 10,250,255 (row 3 vs 10; chosen by the keyboard step in the spec).
    FAIL: pictures (mtime 13:18) predate src commits at 17:14 and 17:24, so not from the graded commit HEAD d4d849932.
    NOTE: preview table clipped at right edge (Ghi chú / Phòng ngủ columns).

- eval: E9
  run_id: minted-nap-tep-doc-dung-gia-tri-E9-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-doc-dung-gia-tri/rang/chay.sh
  verified_at: 2026-12-17T11:57:58Z
  output: |
    Duration  26.50s (tests 77%, import 14%, environment 5%, transform 5%)

- eval: E10
  run_id: minted-nap-tep-doc-dung-gia-tri-E10-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-17T11:57:58Z
  output: |
    3 tệp giao diện ngoài bản đồ

- eval: E11
  run_id: minted-nap-tep-doc-dung-gia-tri-E11-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.e2e
  verified_at: 2026-12-17T11:57:58Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-nap-tep-doc-dung-gia-tri-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-17T11:57:58Z

- cmd: npm run build
  run_id: minted-nap-tep-doc-dung-gia-tri-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-17T11:57:58Z

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 1 — baseline khong do lai round nay

Eval không phân biệt (xanh trên cả HEAD lẫn baseline, chứng minh harness chứ không phải feature; nên viết lại để assert hành vi mới hoặc xác nhận là regression-guard có chủ ý):
- E10 (`design-floor-khuon.mjs --kiem`): bước chấm khuôn không in dòng «lệch:» nào.

Baseline không đo: mọi eval ghi `baseline: n-a` vì round này không đo lại (evals.yaml không đổi từ lần đo baseline cuối ở round 1).

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: lịch sử round 1 xem các section Iterations cũ và review-findings; baseline được đo ở round này trở về trước. Returned to implementation.
Round 2: E8 failed — khung ảnh ui-check không phải từ commit được chấm (ảnh có trước hai commit src sau đó) và dòng trùng mã hiện 3,250,255 thay vì 10,250,255 của dap-an.json; bảng xem trước bị cắt ở mép phải. Returned to implementation.
