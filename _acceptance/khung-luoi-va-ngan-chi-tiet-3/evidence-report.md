---
schema_version: 2
feature_slug: khung-luoi-va-ngan-chi-tiet-3
verdict: REJECT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 21b8016ad3769f6243eeb9063a7a7ad2c4411590
human_signoff:
---

# Evidence Report: khung-luoi-va-ngan-chi-tiet-3

Lý do REJECT: mọi eval của hợp đồng đều xanh, nhưng lệnh suite hồi quy `DATABASE_URL= make e2e` đỏ (không gắn eval nào). Một ca `ghi-cuoc-goi.spec.ts` ở khổ 1024 (`axe-goi`) không bấm được nút «Lưu cuộc gọi` vì lớp phủ nextjs-portal của dev overlay chặn con trỏ; 1 ca đỏ, 2307 ca xanh, 2456 ca bỏ qua.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-5 | script | PASS |
| E7 | AC-6 | script | PASS |
| E8 | AC-7 | script | PASS |
| E9 | AC-8 | script | PASS |
| E10 | AC-9 | script | PASS |
| E11 | AC-1 | ui-check | PASS |
| E12 | AC-1 | script | PASS |
| E13 | AC-3 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh
  verified_at: 2026-12-13T00:08:51Z
  output: |
    2 passed (1.7m)

- eval: E2
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh
  verified_at: 2026-12-13T00:08:51Z
  output: |
    chay.sh: E2 10 + 2 = 12 cases

- eval: E3
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh
  verified_at: 2026-12-13T00:08:51Z
  output: |
    2 passed (1.3m)

- eval: E4
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh
  verified_at: 2026-12-13T00:08:51Z
  output: |
    2 passed (40.3s)

- eval: E5
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh
  verified_at: 2026-12-13T00:08:51Z
  output: |
    2 passed (1.9m)

- eval: E6
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh
  verified_at: 2026-12-13T00:08:51Z
  output: |
    Duration  3.35s (tests 43%, import 27%, environment 16%, transform 14%)

- eval: E7
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh
  verified_at: 2026-12-13T00:08:51Z
  output: |
    3 passed (58.2s)

- eval: E8
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh
  verified_at: 2026-12-13T00:08:51Z
  output: |
    2 passed (1.2m)

- eval: E9
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh
  verified_at: 2026-12-13T00:08:51Z
  output: |
    2 passed (44.9s)

- eval: E10
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E10-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh
  verified_at: 2026-12-13T00:08:51Z
  output: |
    90 passed (7.2m)

- eval: E11
  run_id: 20261213000851
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-13T00:08:51Z
  screenshot: evidence/E11-step1-bang-hang-1440-sang.png
  observed: |
    I opened each saved frame with Read.
    step1 (inventory 1440, light): one frame layer. No visible frame title (the breadcrumb «Bảng hàng > Tất cả hàng» sits outside the frame). Toolbar left «Nhóm theo Toà», «Cột», right «Góc nhìn» then an icon-only fullscreen button. Own horizontal scroll track under the last visible row, and the right edge fades. «60 dòng» once, at the bottom-left of the frame. Matches Expected «Sau» and matches the approved design-pass target (sau-vong--1440--light) in frame, toolbar, track and footer.
    step2 (inventory 1440, dark): the same structure. Contrast is readable: text, status chips and the blue code column are legible, the borders are visible, and the footer reads «60 dòng».
    step3 (1024, light): panel closed, one frame, toolbar «Nhóm theo Toà», «Cột», then icon-only view and fullscreen buttons on the right. Scroll track under the rows (thumb at the left), footer «60 dòng».
    step4 (phone 320): no grey cell on the card. The status chip sits next to the code «0905», the price is on the right, line 2 «S1.01 · Vinhomes Ocean Park 1» is a single line, and line 3 shows area and bedrooms. Nothing overflows or is cut at 320. «60 dòng» in the toolbar row.
    step5 (360): same card layout, no overflow.
    step6 (414, dark): same layout, readable in dark; no grey cell.
    step7 (sent 1440, light): same Lưới mould as inventory: one frame, toolbar «Cột» left and fullscreen on the right, scroll track, footer «14 dòng», no visible frame title.
    step8 (contacts 1440, dark): the same, footer «50 dòng», a track under the rows, readable in dark.
    step9 (Các lần chào, 414): each listing on one line (Lần 3 · đang xem, status chip, price · date). Earlier listings are blue links with an arrow. Row 1's date is cut off by an ellipsis («01/10/…») and rows 2 and 3 are partly under the dev badge.
    step10 (320): each listing on two even lines (the label and chip on the first, price · date on the second).
    step11 (1440, dark, drawer floating over the grid): the drawer's listings are one line each; the grid behind it has an icon-only toolbar (Nhóm, Cột, view, fullscreen) and the footer «60 dòng». Readable in dark.
    step13 (drawer pinned, 1440): grid and pinned drawer side by side, the same one-frame grid with an icon-only toolbar and the footer «60 dòng» plus «1 ô đã chọn · Ctrl+C để chép».
    The «Trước» state of the Expected (two layers, title, count twice, fullscreen with text, scrollbar over rows, grey cell, line down to two at 414) was seen only in the design-pass frame hom-nay--1440--light.png, which draws main: «Hàng» title inside a second frame layer, «60 dòng» at top-left and bottom, «Toàn màn hình» with text at the left of the toolbar. The current build fixes all of those. The frame for a changed view (two save buttons) was not captured.
    Caveats from the checker: at 414 and 320 the first row's date shows an ellipsis in the picture although the text-box measure counts one line, the Next dev badge covers the last rows, button name is «Góc nhìn» in the sample, and the 1024 frame scrolled by script was checked by DOM figures only.
  network_observed: clean

- eval: E12
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E12-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-13T00:08:51Z
  output: |
    16 tệp giao diện ngoài bản đồ

- eval: E13
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E13-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-13T00:08:51Z
  output: |
    (không in dòng hex thô nào)

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-13T00:08:51Z

- cmd: npm run build
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-13T00:08:51Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 2
  verified_at: 2026-12-13T00:08:51Z
  output: |
    1 failed: [1024] tests/e2e/ghi-cuoc-goi.spec.ts:182:3 call mode of the unit record (row 14a) axe-goi
    ghi-cuoc-goi.spec.ts:200: page.locator('[data-slot="call-save"]').click() không bấm được:
    nextjs-portal (dev overlay) chặn sự kiện con trỏ, thử lại tới hết thời gian.
    2456 skipped, 2307 passed (28.1m)
    gac-hydration: 0 canh bao
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh cả ở HEAD lẫn baseline, chứng minh harness chứ không phải tính năng; xác nhận là regression-guard có chủ ý hoặc viết lại để assert hành vi mới):
- E12: baseline green
- E13: baseline green

Lệnh fail không gắn eval: `DATABASE_URL= make e2e` (suite hồi quy, không gắn eval nào) đỏ ở một ca của `tests/e2e/ghi-cuoc-goi.spec.ts` (khổ 1024, `axe-goi`, dòng 200): nút «Lưu cuộc gọi» bị lớp phủ nextjs-portal chặn con trỏ khi `context.setOffline(true)`. Cần điều tra: là lỗi bài (dev overlay bật khi mất mạng) hay hồi quy thật do vòng này. Các eval của hợp đồng không bị ảnh hưởng.

Baseline khong do
- bash _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh E1: bo qua baseline: tep _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh co o cay dang kiem nhung chua co o merge-base e2f0e3d4915922c2434ef8bcc18d4aedba868ea4 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh E2: bo qua baseline: tep _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh co o cay dang kiem nhung chua co o merge-base e2f0e3d4915922c2434ef8bcc18d4aedba868ea4 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh E3: bo qua baseline: tep _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh co o cay dang kiem nhung chua co o merge-base e2f0e3d4915922c2434ef8bcc18d4aedba868ea4 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh E4: bo qua baseline: tep _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh co o cay dang kiem nhung chua co o merge-base e2f0e3d4915922c2434ef8bcc18d4aedba868ea4 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh E5: bo qua baseline: tep _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh co o cay dang kiem nhung chua co o merge-base e2f0e3d4915922c2434ef8bcc18d4aedba868ea4 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh E6: bo qua baseline: tep _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh co o cay dang kiem nhung chua co o merge-base e2f0e3d4915922c2434ef8bcc18d4aedba868ea4 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh E7: bo qua baseline: tep _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh co o cay dang kiem nhung chua co o merge-base e2f0e3d4915922c2434ef8bcc18d4aedba868ea4 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh E8: bo qua baseline: tep _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh co o cay dang kiem nhung chua co o merge-base e2f0e3d4915922c2434ef8bcc18d4aedba868ea4 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh E9: bo qua baseline: tep _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh co o cay dang kiem nhung chua co o merge-base e2f0e3d4915922c2434ef8bcc18d4aedba868ea4 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh E10: bo qua baseline: tep _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh co o cay dang kiem nhung chua co o merge-base e2f0e3d4915922c2434ef8bcc18d4aedba868ea4 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — mọi eval nhiều lần chạy đều đồng nhất (mọi eval chạy một lần, không có phương sai)

## Iterations

Round 1: mọi eval của hợp đồng (E1-E13) xanh; lệnh suite `DATABASE_URL= make e2e` đỏ ở một ca ghi-cuoc-goi (khổ 1024, axe-goi) do lớp phủ dev overlay chặn bấm. Trả về cho khâu cài đặt để điều tra.
