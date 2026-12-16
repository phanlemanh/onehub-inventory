---
schema_version: 2
feature_slug: sua-go-xoa-du-lieu
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 457b76bc752ee66e39657c15e832c463fe1b0921
human_signoff:
---

# Evidence Report: sua-go-xoa-du-lieu

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | PASS |
| E8 | AC-8 | script | PASS |
| E9 | AC-9 | script | PASS |
| E10 | AC-10 | script | PASS |
| E10U | AC-10 | ui-check | PASS |
| E11 | AC-10 | script | PASS |
| E14 | AC-10 | script | PASS |
| E12 | AC-4 | script | PASS |
| E13 | AC-9 | script | PASS |
| E15 | AC-10 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-sua-go-xoa-du-lieu-E1-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T01:41:48Z
  output: |
    gac-hydration: 0 canh bao
    __EXIT=0

- eval: E2
  run_id: minted-sua-go-xoa-du-lieu-E2-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T01:41:48Z
  output: |
    gac-hydration: 0 canh bao
    __EXIT=0

- eval: E3
  run_id: minted-sua-go-xoa-du-lieu-E3-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T01:41:48Z
  output: |
    __EXIT=0

- eval: E4
  run_id: minted-sua-go-xoa-du-lieu-E4-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T01:41:48Z
  output: |
    __EXIT=0

- eval: E5
  run_id: minted-sua-go-xoa-du-lieu-E5-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T01:41:48Z
  output: |
    gac-hydration: 0 canh bao
    __EXIT=0

- eval: E6
  run_id: minted-sua-go-xoa-du-lieu-E6-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T01:41:48Z
  output: |
    gac-hydration: 0 canh bao
    __EXIT=0

- eval: E7
  run_id: minted-sua-go-xoa-du-lieu-E7-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T01:41:48Z
  output: |
    gac-hydration: 0 canh bao
    __EXIT=0

- eval: E8
  run_id: minted-sua-go-xoa-du-lieu-E8-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T01:41:48Z
  output: |
    gac-hydration: 0 canh bao
    __EXIT=0

- eval: E9
  run_id: minted-sua-go-xoa-du-lieu-E9-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T01:41:48Z
  output: |
    __EXIT=0

- eval: E10
  run_id: minted-sua-go-xoa-du-lieu-E10-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T01:41:48Z
  output: |
    proof-gate: mọi màn đang mở đã chứng minh đúng lối
    __EXIT=0

- eval: E10U
  run_id: minted-sua-go-xoa-du-lieu-E10U-r6
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-16T01:41:48Z
  screenshot: evidence/E10U-hop-xoa-ten-so-360.png
  observed: |
    I opened all 26 frames.
    - hop-xoa-ten-so, 360 and 1440, light and dark (-toi): the dialog is titled "Xoá tên và số theo yêu cầu?". The body names "[Tên] Người mua 02 · MAU (•••• ••• 042)", says "Việc này không hoàn tác được.", and has the reminder to check call notes. It also has the field "Ngày nhận yêu cầu" with the date 16/12/2026 and the buttons "Xoá tên và số" and "Thôi". At 360 the buttons are stacked full width; at 1440 they sit on the right of the footer. In dark the text is white or grey on a dark surface and the blue button is legible.
    - loi-ngay, 360 and 1440, light and dark: the date field shows 17/12/2026 with a focus ring. The red message "Ngày nhận yêu cầu không được sau hôm nay." sits directly under the field. In dark the message is coral and readable.
    - menu-ho-so-mo, 360 and 1440, light and dark: the "…" menu is open in the record head. Its items are "Gắn sang căn khác", "Thêm căn khác", a divider, then red "Xoá căn" as the last item. The head has only the "…", link, prev, next and close buttons (plus pin at 1440). The dark frames show "Xoá căn" in coral and readable.
    - hop-xoa-can, 360 and 1440, light and dark: the box "Bạn chắc muốn xoá căn?" says "0503 rời Bảng hàng; sàn vẫn ghi ai xoá và lúc nào." It has the buttons "Xoá căn" and "Thôi". At 360 it is an inline card over the panel; at 1440 it is a modal over blurred content. In dark the buttons and text are readable.
    - chu-nha-da-xoa, 360 and 1440, light and dark: listing 1301 has a Chủ nhà của căn section with a masked owner "[Tên] Chủ bán 16 · MAU •••• ••• 016" plus a "…" menu, and below it a row "Xoá theo yêu cầu Chủ bán". The deleted row has no number and no "Hiện số" button anywhere.
    - hop-sua-chu-nha, 360 and 1440, light and dark: inside Chủ nhà của căn of listing 0902, below the two owner rows, there is "Tên chủ nhà" with "[Tên] Chủ bán 13 · MAU" (focused) and "Số chủ nhà" with "0900 000 013". Directly under them are "Thêm số", "Thôi" and "Lưu". The seed name "[Tên] [Tên] [Tên] [Tên] [Tên] Chủ bán 40 …" is shortened with an ellipsis at 360.
    - hop-sua-lien-he, 360 and 1440 (comparison only): the Contacts edit panel for "[Tên] Chủ bán 01 · MAU" with the fields and "Thôi" and "Lưu liên hệ".
    No text spills out of its box. The only cuts are deliberate ellipses (title "0503 · …" and the long seed name) and word-boundary wraps. Nothing is chopped mid-word. All frames match the expected result.
  network_observed: n-a (driver)

- eval: E11
  run_id: minted-sua-go-xoa-du-lieu-E11-r6
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-16T01:41:48Z
  output: |
    26 tệp giao diện ngoài bản đồ
    __EXIT=0

- eval: E14
  run_id: minted-sua-go-xoa-du-lieu-E14-r6
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-16T01:41:48Z
  output: |
    26 tệp giao diện ngoài bản đồ
    __EXIT=0

- eval: E12
  run_id: minted-sua-go-xoa-du-lieu-E12-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T01:41:48Z
  output: |
    __EXIT=0

- eval: E13
  run_id: minted-sua-go-xoa-du-lieu-E13-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T01:41:48Z
  output: |
    __EXIT=0

- eval: E15
  run_id: minted-sua-go-xoa-du-lieu-E15-r6
  exit_code: 0
  baseline: red
  verifier: config:executors.script.e2e
  verified_at: 2026-12-16T01:41:48Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai
    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-sua-go-xoa-du-lieu-SUITE-make_check-r6
  exit_code: 0
  verified_at: 2026-12-16T01:41:48Z

- cmd: npm run build
  run_id: minted-sua-go-xoa-du-lieu-SUITE-build-r6
  exit_code: 0
  verified_at: 2026-12-16T01:41:48Z

## Known limits

## Ngoài hợp đồng

## Analyst

Non-discriminating (green on both HEAD and baseline): E11, E14 (lệnh `design-floor-khuon.mjs --kiem`; regression-guard có chủ ý cho khuôn thiết kế, không phân biệt tính năng mới).

Baseline khong do
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E1: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base a5544c927c6dc18c39a7583e0cdbe8b0b07ce16b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E2: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base a5544c927c6dc18c39a7583e0cdbe8b0b07ce16b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E3: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base a5544c927c6dc18c39a7583e0cdbe8b0b07ce16b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E4: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base a5544c927c6dc18c39a7583e0cdbe8b0b07ce16b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E5: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base a5544c927c6dc18c39a7583e0cdbe8b0b07ce16b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E6: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base a5544c927c6dc18c39a7583e0cdbe8b0b07ce16b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E7: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base a5544c927c6dc18c39a7583e0cdbe8b0b07ce16b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E8: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base a5544c927c6dc18c39a7583e0cdbe8b0b07ce16b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E9: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base a5544c927c6dc18c39a7583e0cdbe8b0b07ce16b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E10: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base a5544c927c6dc18c39a7583e0cdbe8b0b07ce16b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E12: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base a5544c927c6dc18c39a7583e0cdbe8b0b07ce16b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E13: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base a5544c927c6dc18c39a7583e0cdbe8b0b07ce16b — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 6: toàn bộ eval đạt; không eval nào hỏng. Các vòng trước xem lịch sử trong git của hồ sơ.
