---
schema_version: 2
feature_slug: nap-tep-doc-dung-gia-tri
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 89ae90ece28a0d74f79c2d2f3ef46077356958cc
human_signoff: Phan Le Manh 2026-12-18
---

# Evidence Report: nap-tep-doc-dung-gia-tri

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-6 | test | PASS |
| E3 | AC-6 | test | PASS |
| E5 | AC-6 | script | PASS |
| E6 | AC-7 | script | PASS |
| E7 | AC-6 | script | PASS |
| E8 | AC-6 | ui-check | PASS |
| E9 | AC-7 | test | PASS |
| E10 | AC-6 | script | PASS |
| E11 | AC-7 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-nap-tep-doc-dung-gia-tri-E1-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-doc-dung-gia-tri/rang/chay.sh
  verified_at: 2026-12-18T02:03:31Z
  output: |
    Duration  610ms (import 53%, transform 34%, tests 12%, worker 1%)
    __EXIT=0

- eval: E2
  run_id: minted-nap-tep-doc-dung-gia-tri-E2-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-doc-dung-gia-tri/rang/chay.sh
  verified_at: 2026-12-18T02:03:31Z
  output: |
    Duration  759ms (transform 60%, import 37%, tests 2%)
    __EXIT=0

- eval: E3
  run_id: minted-nap-tep-doc-dung-gia-tri-E3-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-doc-dung-gia-tri/rang/chay.sh
  verified_at: 2026-12-18T02:03:31Z
  output: |
    Duration  6.43s (tests 33%, transform 31%, import 26%, environment 10%)
    __EXIT=0

- eval: E5
  run_id: minted-nap-tep-doc-dung-gia-tri-E5-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-doc-dung-gia-tri/rang/chay.sh
  verified_at: 2026-12-18T02:03:31Z
  output: |
    Duration  17.05s (tests 94%, transform 3%, import 3%)
    __EXIT=0

- eval: E6
  run_id: minted-nap-tep-doc-dung-gia-tri-E6-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-doc-dung-gia-tri/rang/chay.sh
  verified_at: 2026-12-18T02:03:31Z
  output: |
    Duration  28.15s (tests 95%, transform 3%, import 1%)
    __EXIT=0

- eval: E7
  run_id: minted-nap-tep-doc-dung-gia-tri-E7-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-doc-dung-gia-tri/rang/chay.sh
  verified_at: 2026-12-18T02:03:31Z
  output: |
    2 passed (39.1s)
    __EXIT=0

- eval: E8
  run_id: minted-nap-tep-doc-dung-gia-tri-E8-r4
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-18T02:03:31Z
  screenshot: evidence/E8-step1.png
  observed: |
    I opened the four committed frames and compared them with expected and with dap-an.json. Frames: E8-step1.png = gia-tri-1440-sang (light), E8-step1b.png = gia-tri-1024-toi (dark), E8-step2.png = xem-truoc-1440-sang, E8-step2b.png = xem-truoc-1024-toi.

    Value step, both themes: 7 questions, each with a title line "«value» ở cột X · 1 ô" and a plain-text reason under it, all fully visible.
    - «2026-05-08», Giá chào: "Excel đã đổi chữ gốc thành ngày".
    - «45» and «500 triệu»: "Xa các giá khác trong cột (ở giữa là 4,65 tỷ)".
    - «450»: "Chưa đọc ra số tiền".
    - «1.250» and «75.125», Diện tích: "Đọc được hai cách".
    - «13/25», Ngày check: "Chưa đọc ra ngày".
    Then two notes about the Ghi chú column (2 cells with a phone number, 1 cell with an address). Then 3 repeated-code questions with two buttons each:
    - GT-003: Dòng 3 / Dòng 10.
    - op1/S1.01-0501: Dòng 5 / Dòng 250.
    - GT-007: Dòng 7 / Dòng 255.
    The chosen button (Dòng 3, 5, 7) has a tinted fill and bold text. The other button (Dòng 10, 250, 255) is plain, so the two are easy to tell apart in light and dark. The last line is "Giữ nguyên mã… 256 ô", and the "Tiếp (13)" button reads 7+3+2+1 = 13. Nothing overlaps or is cut. At 1024 the last line wraps onto two lines and is not cut.

    Preview step, both themes: chips Giữ nguyên 761, Máy sửa 530, Cần người 269, Chặn 0. The reason line lists:
    - 2 giá lệch xa (dòng 30, 40)
    - 1 Excel đổi thành ngày (dòng 20)
    - 2 số đọc được hai cách (dòng 48, 205)
    - 2 số điện thoại (dòng 60, 210)
    - 1 địa chỉ (dòng 70)
    - 3 dòng trùng mã (dòng 10, 250, 255)
    The text is legible on both light and dark backgrounds with no overlap. The apply button reads "Áp 257 dòng · 538 ô giữ chữ gốc".

    The table clips the Ghi chú column at the right edge at 1440. At 1024 it clips Phòng ngủ onward. This is a table that scrolls sideways inside its card, not a question or reason line, so I judged it outside the criterion. It is noted as a minor remark.
  network_observed: n-a (driver)

- eval: E9
  run_id: minted-nap-tep-doc-dung-gia-tri-E9-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-doc-dung-gia-tri/rang/chay.sh
  verified_at: 2026-12-18T02:03:31Z
  output: |
    Duration  23.08s (tests 70%, import 17%, transform 8%, environment 5%)
    __EXIT=0

- eval: E10
  run_id: minted-nap-tep-doc-dung-gia-tri-E10-r4
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-18T02:03:31Z
  output: |
    3 tệp giao diện ngoài bản đồ
    __EXIT=0

- eval: E11
  run_id: r4-l9-1-20261218020331
  exit_code: 0
  baseline: red
  verifier: config:executors.script.e2e
  verified_at: 2026-12-18T02:03:31Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai
    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-nap-tep-doc-dung-gia-tri-SUITE-make_check-r4
  exit_code: 0
  verified_at: 2026-12-18T02:03:31Z

- cmd: npm run build
  run_id: minted-nap-tep-doc-dung-gia-tri-SUITE-build-r4
  exit_code: 0
  verified_at: 2026-12-18T02:03:31Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh trên cả HEAD lẫn baseline, chứng minh khuôn chứ không phải tính năng; nên viết lại để assert hành vi mới hoặc xác nhận là regression-guard có chủ ý):
- E10 (R="${CLAUDE_PLUGIN_ROOT:-$(node tools/kit-root.mjs)}" && node "$R/scripts/design-floor-khuon.mjs" --kiem --root .)

Baseline khong do
- bash _acceptance/nap-tep-doc-dung-gia-tri/rang/chay.sh E1: bo qua baseline: tep _acceptance/nap-tep-doc-dung-gia-tri/rang/chay.sh co o cay dang kiem nhung chua co o merge-base b131ec88895de2fc7fa228f7ad22780aec0f23bd — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-doc-dung-gia-tri/rang/chay.sh E2: bo qua baseline: tep _acceptance/nap-tep-doc-dung-gia-tri/rang/chay.sh co o cay dang kiem nhung chua co o merge-base b131ec88895de2fc7fa228f7ad22780aec0f23bd — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-doc-dung-gia-tri/rang/chay.sh E3: bo qua baseline: tep _acceptance/nap-tep-doc-dung-gia-tri/rang/chay.sh co o cay dang kiem nhung chua co o merge-base b131ec88895de2fc7fa228f7ad22780aec0f23bd — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-doc-dung-gia-tri/rang/chay.sh E5: bo qua baseline: tep _acceptance/nap-tep-doc-dung-gia-tri/rang/chay.sh co o cay dang kiem nhung chua co o merge-base b131ec88895de2fc7fa228f7ad22780aec0f23bd — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-doc-dung-gia-tri/rang/chay.sh E6: bo qua baseline: tep _acceptance/nap-tep-doc-dung-gia-tri/rang/chay.sh co o cay dang kiem nhung chua co o merge-base b131ec88895de2fc7fa228f7ad22780aec0f23bd — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-doc-dung-gia-tri/rang/chay.sh E7: bo qua baseline: tep _acceptance/nap-tep-doc-dung-gia-tri/rang/chay.sh co o cay dang kiem nhung chua co o merge-base b131ec88895de2fc7fa228f7ad22780aec0f23bd — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-doc-dung-gia-tri/rang/chay.sh E9: bo qua baseline: tep _acceptance/nap-tep-doc-dung-gia-tri/rang/chay.sh co o cay dang kiem nhung chua co o merge-base b131ec88895de2fc7fa228f7ad22780aec0f23bd — eval moi, chay tren code cu khong phan biet gi

## Variance

none — mọi eval nhiều lần chạy đều đồng nhất (mọi eval của vòng này chạy một lần, xác định)

## Iterations

Round 4: mọi eval máy (E1-E3, E5-E11) và hai lệnh suite đều qua trên commit 89ae90ece28a0d74f79c2d2f3ef46077356958cc; không có eval judgment nào chờ người. Lịch sử các vòng trước xem run-log.jsonl.
