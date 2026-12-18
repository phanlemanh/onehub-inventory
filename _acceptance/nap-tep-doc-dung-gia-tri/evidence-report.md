---
schema_version: 2
feature_slug: nap-tep-doc-dung-gia-tri
verdict: REJECT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: ed83b8c1c1fd281db694fe73f6d76fa0a1ab7065
human_signoff:
---

# Evidence Report: nap-tep-doc-dung-gia-tri

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

Vòng 3. Mọi eval khai báo (E1 đến E12) đều xanh, nhưng lệnh suite `make check` đỏ ở một bài không gắn eval nào (tests/tin-rao-gia-tri-rieng.test.ts), nên verdict tổng là REJECT.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-5 | test | PASS |
| E12 | AC-5 | test | PASS |
| E3 | AC-6 | test | PASS |
| E4 | AC-5 | script | PASS |
| E5 | AC-6 | script | PASS |
| E6 | AC-7 | script | PASS |
| E7 | AC-6 | script | PASS |
| E8 | AC-6 | ui-check | PASS |
| E9 | AC-7 | test | PASS |
| E10 | AC-6 | script | PASS |
| E11 | AC-7 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-nap-tep-doc-dung-gia-tri-E1-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-doc-dung-gia-tri/rang/chay.sh
  verified_at: 2026-12-18T00:14:04Z
  output: |
    Duration  728ms (transform 47%, import 32%, tests 20%)

- eval: E2
  run_id: minted-nap-tep-doc-dung-gia-tri-E2-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-doc-dung-gia-tri/rang/chay.sh
  verified_at: 2026-12-18T00:14:04Z
  output: |
    Duration  182.02s (tests 100%)

- eval: E12
  run_id: minted-nap-tep-doc-dung-gia-tri-E12-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-doc-dung-gia-tri/rang/chay.sh
  verified_at: 2026-12-18T00:14:04Z
  output: |
    Duration  2.68s (import 96%, transform 3%)

- eval: E3
  run_id: minted-nap-tep-doc-dung-gia-tri-E3-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-doc-dung-gia-tri/rang/chay.sh
  verified_at: 2026-12-18T00:14:04Z
  output: |
    Duration  6.77s (tests 40%, transform 25%, import 25%, environment 10%)

- eval: E4
  run_id: minted-nap-tep-doc-dung-gia-tri-E4-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-doc-dung-gia-tri/rang/chay.sh
  verified_at: 2026-12-18T00:14:04Z
  output: |
    Duration  20.01s (tests 98%, import 1%, transform 1%)

- eval: E5
  run_id: minted-nap-tep-doc-dung-gia-tri-E5-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-doc-dung-gia-tri/rang/chay.sh
  verified_at: 2026-12-18T00:14:04Z
  output: |
    Duration  25.72s (tests 96%, transform 3%, import 1%)

- eval: E6
  run_id: minted-nap-tep-doc-dung-gia-tri-E6-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-doc-dung-gia-tri/rang/chay.sh
  verified_at: 2026-12-18T00:14:04Z
  output: |
    Duration  34.26s (tests 96%, transform 2%, import 1%)

- eval: E7
  run_id: minted-nap-tep-doc-dung-gia-tri-E7-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-doc-dung-gia-tri/rang/chay.sh
  verified_at: 2026-12-18T00:14:04Z
  output: |
    4 passed (50.8s)

- eval: E9
  run_id: minted-nap-tep-doc-dung-gia-tri-E9-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-doc-dung-gia-tri/rang/chay.sh
  verified_at: 2026-12-18T00:14:04Z
  output: |
    Duration  25.70s (tests 77%, import 13%, transform 6%, environment 4%)

- eval: E10
  run_id: minted-nap-tep-doc-dung-gia-tri-E10-r3
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-18T00:14:04Z
  output: |
    3 tệp giao diện ngoài bản đồ

- eval: E11
  run_id: minted-nap-tep-doc-dung-gia-tri-E11-r3
  exit_code: 0
  baseline: red
  verifier: config:executors.script.e2e
  verified_at: 2026-12-18T00:14:04Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

- eval: E8
  run_id: minted-nap-tep-doc-dung-gia-tri-E8-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-18T00:14:04Z
  screenshot: evidence/E8-step1-gia-tri-1440-sang.png
  observed: |
    gia-tri-1440-sang: light theme, step 3 "Giá trị và mã", nhieu-lo.xlsx 260 dòng. Seven questions, each with a legend (value, column, 1 ô) and a grey reason line, e.g. «2026-05-08» Giá chào "Excel đã đổi chữ gốc thành ngày", «45»/«500 triệu» "Xa các giá khác trong cột (ở giữa là 4,65 tỷ)", «450» "Chưa đọc ra số tiền", «1.250» and «75.125» Diện tích "Đọc được hai cách", «13/25» Ngày check "Chưa đọc ra ngày". Two lines for the Ghi chú column: 2 ô có số điện thoại, 1 ô có địa chỉ, both "không vào tin, bản ghi che phần này". Three repeated codes: GT-003 dòng 3 và 10, op1/S1.01-0501 dòng 5 và 250, GT-007 dòng 7 và 255, each with buttons Dòng X / Dòng Y; the first (3, 5, 7) is shaded pale blue, the other plain. Final line: "Giữ nguyên mã ... 256 ô"; button "Tiếp (13)". No overlap, nothing clipped. gia-tri-1024-toi: same content in dark theme; selected Dòng buttons are dark navy vs unselected dark grey, text white and legible; the last line wraps to two lines without clipping. xem-truoc-1440-sang / 1024-toi: step 4 "Xem trước", chips Giữ nguyên 761, Máy sửa 530, Cần người 269, Chặn 0; "Cần người:" bullets: 2 ô giá lệch xa (dòng 30, 40), 1 ô Excel đổi thành ngày (dòng 20), 2 ô số đọc được hai cách (dòng 48, 205), 2 ô có số điện thoại (dòng 60, 210), 1 ô có địa chỉ (dòng 70), 3 dòng trùng mã (dòng 10, 250, 255) - matches dap-an.json. Table with "Bỏ dòng" per row, doubt cells shaded (GT-020 2026-05-08, GT-030 45, GT-040 500 triệu, GT-045 450, GT-048 1.250); button "Áp 257 dòng · 538 ô giữ chữ gốc". At 1024 the table is cut at the right edge; text is readable in both themes. khong-chac-1440-sang / 1024-toi: file khong-chac.csv 3 dòng; two questions «Cọc 750.500.500» and «Cọc 320.500.500 khi ký» in Ghi chú, each with reason "Có thể là số điện thoại, máy không chắc. Không chọn gì thì ô không vào tin." and buttons «Không đưa vào tin» / «Đưa vào tin»; first has «Đưa vào tin» selected (filled with a ring), second has «Không đưa vào tin» selected; line "Giữ nguyên mã ... KC-001, KC-002, KC-003 · 3 ô"; "Tiếp (3)". Legible on light and dark, no overlap, nothing cut.
  network_observed: n-a (driver)

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-nap-tep-doc-dung-gia-tri-SUITE-make_check-r3
  exit_code: 2
  verified_at: 2026-12-18T00:14:04Z
  output: |
    Test Files  1 failed | 388 passed (389)
    Tests  1 failed | 8082 passed | 2 skipped (8085)
    FAIL tests/tin-rao-gia-tri-rieng.test.ts > xem-truoc-bang-ghi (G-2811-91) > at every edge of the five attributes, what the preview shows is what the write takes
    AssertionError: bedroomsTotal «2147483647»: expected 'ask' not to be 'ask'
    tests/tin-rao-gia-tri-rieng.test.ts:581

- cmd: npm run build
  run_id: minted-nap-tep-doc-dung-gia-tri-SUITE-build-r3
  exit_code: 0
  verified_at: 2026-12-18T00:14:04Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh trên cả HEAD lẫn baseline):
- E10 (`config:executors.design.khuon`): bước chấm khuôn xanh cả trên code cũ, nên chỉ là regression-guard có chủ ý, không chứng minh tính năng mới.

Lệnh fail không gắn eval: `make check` (tests/tin-rao-gia-tri-rieng.test.ts, ca «at every edge of the five attributes, what the preview shows is what the write takes»: ô bedroomsTotal «2147483647» được xem trước là `ask` trong khi bài đòi không phải `ask`). Đây là nguyên nhân REJECT; không eval nào khai báo bao phủ bài này.

Baseline khong do
- bash _acceptance/nap-tep-doc-dung-gia-tri/rang/chay.sh E1: bo qua baseline: tep _acceptance/nap-tep-doc-dung-gia-tri/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 3b016c4a11dc6aa474f6fe7ce9ec6eff36d85524 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-doc-dung-gia-tri/rang/chay.sh E2: bo qua baseline: tep _acceptance/nap-tep-doc-dung-gia-tri/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 3b016c4a11dc6aa474f6fe7ce9ec6eff36d85524 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-doc-dung-gia-tri/rang/chay.sh E12: bo qua baseline: tep _acceptance/nap-tep-doc-dung-gia-tri/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 3b016c4a11dc6aa474f6fe7ce9ec6eff36d85524 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-doc-dung-gia-tri/rang/chay.sh E3: bo qua baseline: tep _acceptance/nap-tep-doc-dung-gia-tri/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 3b016c4a11dc6aa474f6fe7ce9ec6eff36d85524 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-doc-dung-gia-tri/rang/chay.sh E4: bo qua baseline: tep _acceptance/nap-tep-doc-dung-gia-tri/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 3b016c4a11dc6aa474f6fe7ce9ec6eff36d85524 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-doc-dung-gia-tri/rang/chay.sh E5: bo qua baseline: tep _acceptance/nap-tep-doc-dung-gia-tri/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 3b016c4a11dc6aa474f6fe7ce9ec6eff36d85524 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-doc-dung-gia-tri/rang/chay.sh E6: bo qua baseline: tep _acceptance/nap-tep-doc-dung-gia-tri/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 3b016c4a11dc6aa474f6fe7ce9ec6eff36d85524 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-doc-dung-gia-tri/rang/chay.sh E7: bo qua baseline: tep _acceptance/nap-tep-doc-dung-gia-tri/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 3b016c4a11dc6aa474f6fe7ce9ec6eff36d85524 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-doc-dung-gia-tri/rang/chay.sh E9: bo qua baseline: tep _acceptance/nap-tep-doc-dung-gia-tri/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 3b016c4a11dc6aa474f6fe7ce9ec6eff36d85524 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1-2: lịch sử nằm trong run-log và các review-findings của các vòng trước (vòng 2 chấm ở d4d849932).
Round 3: mọi eval E1 đến E12 xanh; `make check` đỏ ở tests/tin-rao-gia-tri-rieng.test.ts (bedroomsTotal «2147483647» bị hỏi mà bài đòi không hỏi), lệnh này không gắn eval nào. Verdict REJECT, chuyển người quyết (sau vòng 3 leo thang).
