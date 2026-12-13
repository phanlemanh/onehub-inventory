---
schema_version: 2
feature_slug: khung-luoi-va-ngan-chi-tiet-3
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 06602bf255696f4266058c5b753820a041ecde12
human_signoff: Phan Le Manh 2026-12-13
---

# Evidence Report: khung-luoi-va-ngan-chi-tiet-3

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-5 | script | PASS |
| E7 | AC-6 | script | PASS |
| E8 | AC-7 | script | PASS (mang từ vòng 2) |
| E9 | AC-8 | script | PASS |
| E10 | AC-9 | script | PASS |
| E11 | AC-1 | ui-check | PASS |
| E12 | AC-1 | script | PASS (mang từ vòng 1) |
| E13 | AC-3 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E1-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh
  verified_at: 2026-12-13T09:35:19Z
  output: |
    2 passed (57.1s)

- eval: E2
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E2-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh
  verified_at: 2026-12-13T09:35:19Z
  output: |
    chay.sh: E2 10 + 2 = 12 cases

- eval: E3
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E3-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh
  verified_at: 2026-12-13T09:35:19Z
  output: |
    2 passed (1.1m)

- eval: E4
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E4-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh
  verified_at: 2026-12-13T09:35:19Z
  output: |
    2 passed (34.4s)

- eval: E5
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E5-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh
  verified_at: 2026-12-13T09:35:19Z
  output: |
    2 passed (1.7m)

- eval: E6
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E6-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh
  verified_at: 2026-12-13T09:35:19Z
  output: |
    Duration 3.61s (import 39%, transform 26%, tests 26%, environment 8%)

- eval: E7
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E7-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh
  verified_at: 2026-12-13T09:35:19Z
  output: |
    3 passed (1.4m)

- eval: E8
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E8-r2
  exit_code: 0
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh
  verified_at: 2026-12-13T03:29:13Z
  carried_from_round: 2
  # carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E9
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E9-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh
  verified_at: 2026-12-13T09:35:19Z
  output: |
    2 passed (35.5s)

- eval: E10
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E10-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh
  verified_at: 2026-12-13T09:35:19Z
  output: |
    90 passed (7.0m)

- eval: E11
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E11-r4
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-13T09:35:19Z
  screenshot: evidence/E11-step1-sau-bang-hang-1024-sang.png
  observed: |
    Frames of the 'sau' set that I opened one by one:
    - step1 bang-hang-1024-sang: one frame layer, no title. Left toolbar has 'Nhóm theo Toà' and 'Cột'. Right has a layers icon and the fullscreen icon (icon-only at 1024). The grid is scrolled to the middle (columns 'tích', 'Phòng ngủ', 'Nội thất'). A horizontal rail sits under the rows and '60 dòng' is at the foot. Right edge is clipped and faded.
    - step2 bang-hang-1440-ngan-ghim: the detail tray is open on 0905 · S1.01 and pinned. The tray shows the 'Lần chào đang mở' section. The grid is one layer, its toolbar is icon-only, with a rail below and '60 dòng' and '1 ô đã chọn · Ctrl+C để chép' at the foot.
    - step3 bang-hang-1440-sang: one layer, no 'Hàng' title, 'Nhóm theo Toà' and 'Cột' on the left, 'Góc nhìn' then the fullscreen icon on the right. The status tabs sit inside the frame. A separate rail is under row 16. '60 dòng' is at the foot once. The right column fades.
    - step4 bang-hang-1440-toi: the same layout in dark. Text, pills and the rail are readable and the contrast is fine.
    - step5 cac-lan-chao-1440-toi: tray at 1440 dark. 'Các lần chào của căn · 3' has one line per offer, with status pill and 'giá · ngày' in full (5,71 tỷ · 01/10/26).
    - step6 cac-lan-chao-320-sang: each offer takes two lines (label and status, then 'giá · ngày' in full). Nothing is cut.
    - step7 cac-lan-chao-414-sang: each offer is on one line, with the full 'giá · ngày' and no cut. Lần 3 · đang xem does not drop to two lines (in 'truoc' it did).
    - step8 da-gui-1440-sang: the same frame with the 'Cột' toolbar, the fullscreen icon, the rail and '14 dòng' at the foot, with no title.
    - step9 goc-nhin-doi-360-sang: the open view has changes, so 'Lưu thay đổi' (filled) and 'Lưu thành mới' are on their own row under the toolbar. A toast and a tooltip are visible, as the README says.
    - step10 lien-he-1440-toi: dark, the same frame with the 'Cột' toolbar, the fullscreen icon and '50 dòng' at the foot.
    - step11 the-dien-thoai-320-sang: cards without a grey cell. The status is beside the code, with the price on the right. Line 2 'S1.01 · Vinhomes Ocean Park 1' fits on one line. Nothing overflows at 320.
    - step12 the-dien-thoai-360-sang: the same, with more room.
    - step13 the-dien-thoai-414-toi: the same cards in dark.
    Compared against 'truoc' (bang-hang-1440-sang, the-dien-thoai-360-sang, cac-lan-chao-414-sang, goc-nhin-doi-360-sang): there it has two layers with the 'Hàng' title, the count twice, fullscreen with text on the left, a grey 'S1.01' cell on cards, the offer being viewed on two lines at 414, and the save buttons as icons. Compared against design-pass (sau-vong 1440 and 1024 light, hoi4-a 360, hoi-3-bang-ghim): the layout is the same (toolbar order, a frame with no title, count at the foot, 1-line line 2 on cards).
  network_observed: n-a (driver)

- eval: E12
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E12-r1
  exit_code: 0
  verifier: config:executors.design.khuon
  verified_at: 2026-12-13T00:08:51Z
  carried_from_round: 1
  # carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E13
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E13-r4
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-13T09:35:19Z
  output: |
    design floor: no raw hex line on the touched interface files

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-SUITE-make_check-r4
  exit_code: 0
  verified_at: 2026-12-13T09:35:19Z

- cmd: npm run build
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-SUITE-build-r4
  exit_code: 0
  verified_at: 2026-12-13T09:35:19Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-SUITE-DATABASE_URL_make_e2e-r4
  exit_code: 0
  verified_at: 2026-12-13T09:35:19Z

## Known limits

## Ngoài hợp đồng

## Analyst

Non-discriminating (green on both HEAD and baseline):
- E13: R="${CLAUDE_PLUGIN_ROOT:-$(node tools/kit-root.mjs)}" && node "$R/scripts/design-floor-s4.mjs" --root . — regression-guard on the design floor, kept on purpose.

Baseline khong do:
- bash _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh E1: bo qua baseline: tep _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d74769a0b292d26ff510b73f6862980fd7222487 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh E2: bo qua baseline: tep _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d74769a0b292d26ff510b73f6862980fd7222487 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh E3: bo qua baseline: tep _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d74769a0b292d26ff510b73f6862980fd7222487 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh E4: bo qua baseline: tep _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d74769a0b292d26ff510b73f6862980fd7222487 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh E5: bo qua baseline: tep _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d74769a0b292d26ff510b73f6862980fd7222487 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh E6: bo qua baseline: tep _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d74769a0b292d26ff510b73f6862980fd7222487 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh E7: bo qua baseline: tep _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d74769a0b292d26ff510b73f6862980fd7222487 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh E9: bo qua baseline: tep _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d74769a0b292d26ff510b73f6862980fd7222487 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh E10: bo qua baseline: tep _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d74769a0b292d26ff510b73f6862980fd7222487 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: first full run; E12 and the E1 to E11 set recorded.
Round 2: E8 recorded; E12 and E8 later carried forward unchanged.
Round 3: E11 was rejected on two frames and returned to implementation.
Round 4: frames recaptured, listings price and day fixes applied; all evals pass.
