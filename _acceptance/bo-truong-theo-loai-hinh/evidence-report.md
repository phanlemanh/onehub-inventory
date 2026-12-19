---
schema_version: 2
feature_slug: bo-truong-theo-loai-hinh
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: c88ff010399f67fac1440ff3126a24e5ee606067
human_signoff:
---

# Evidence Report: bo-truong-theo-loai-hinh

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-4 | test | PASS |
| E6 | AC-5 | test | PASS |
| E7 | AC-5 | test | PASS |
| E8 | AC-6 | test | PASS |
| E9 | AC-7 | test | PASS |
| E10 | AC-2 | ui-check | PASS |
| E11 | AC-6 | script | PASS |
| E12 | AC-8 | test | PASS |
| E13 | AC-8 | script | PASS |
| E14 | AC-8 | script | PASS |
| E15 | AC-8 | script | PASS |
| E16 | AC-8 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-bo-truong-theo-loai-hinh-E1-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-19T07:45:26Z
  output: |
    cmd: bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E1
       Duration  1.16s (import 42%, tests 25%, environment 20%, transform 12%)

- eval: E2
  run_id: minted-bo-truong-theo-loai-hinh-E2-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-19T07:45:26Z
  output: |
    cmd: bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E2
      4 passed (43.5s)

- eval: E3
  run_id: minted-bo-truong-theo-loai-hinh-E3-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-19T07:45:26Z
  output: |
    cmd: bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E3
      2 passed (31.1s)

- eval: E4
  run_id: minted-bo-truong-theo-loai-hinh-E4-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-19T07:45:26Z
  output: |
    cmd: bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E4
      2 passed (41.7s)

- eval: E5
  run_id: minted-bo-truong-theo-loai-hinh-E5-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-19T07:45:26Z
  output: |
    cmd: bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E5
       Duration  28.93s (tests 98%, transform 1%, import 1%)

- eval: E6
  run_id: minted-bo-truong-theo-loai-hinh-E6-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-19T07:45:26Z
  output: |
    cmd: bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E6
       Duration  3.39s (tests 39%, transform 28%, import 23%, environment 10%)

- eval: E7
  run_id: minted-bo-truong-theo-loai-hinh-E7-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-19T07:45:26Z
  output: |
    cmd: bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E7
       Duration  20.24s (tests 98%, transform 1%, import 1%)

- eval: E8
  run_id: minted-bo-truong-theo-loai-hinh-E8-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-19T07:45:26Z
  output: |
    cmd: bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E8
       Duration  20.77s (tests 99%, import 1%)

- eval: E9
  run_id: minted-bo-truong-theo-loai-hinh-E9-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-19T07:45:26Z
  output: |
    cmd: bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E9
       Duration  2.34s (transform 47%, import 34%, environment 12%, tests 8%)

- eval: E10
  run_id: minted-bo-truong-theo-loai-hinh-E10-r4
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-19T07:45:26Z
  screenshot: evidence/E10-step1-ho-so-can-ho-360-sang.png
  observed: |
    step1/2 (apartment 360, light/dark): header C1-1306, 3 of 5 chips. «CĂN» section: Loại căn 3PN, Toà [MAU] Toà C1, Loại hình Căn hộ, Diện tích 110,4 m², Hướng Bắc, Tầng 13, Trục 06, Phòng ngủ 3, Dự án (wraps on 2 lines). No Số tầng, Hoàn thiện, Vị trí lô or Loại thấp tầng. Sufficiency 5/9 with its missing list. Dark frame is equally clear.
    step3/4 (apartment 1440, light/dark): same field list in the right panel, labels left and values in one straight column. No cut text.
    step5/6 (townhouse 360): LK01-01. Loại căn —, Dãy LK01, Loại hình Nhà phố, Diện tích 96,5 m², Hướng —, Số tầng 4, Hoàn thiện Thô, Vị trí lô Lô góc, Loại thấp tầng Liền kề, Phòng ngủ —, Dự án [MAU] Khu thấp tầng. No Tầng. 3/9.
    step7/8 (townhouse 1440): the same values, aligned columns, readable on light and dark.
    step9 (villa 1440 light): BT01-01. Dãy BT01, Loại hình Biệt thự, 180 m², Số tầng 3, Hoàn thiện Hoàn thiện cơ bản, Vị trí lô Lô góc, Loại thấp tầng Song lập. No Tầng.
    step10 (Nhà phố draft 1440): «Căn mới · Bản nháp», subtitle [MAU] Khu thấp tầng · Nhà phố. Mã căn LK01-02, Dãy LK01, Loại hình select «Theo danh mục · Nhà phố», Số tầng 4, Hoàn thiện Hoàn thiện ngoài, Vị trí lô Lô giữa, Loại thấp tầng Liền kề. Labels and values are straight, nothing cut.
    step11 (unknown-type hand-made draft 1440): Mã căn ZZ-…-TAY, empty Toà and Căn, Loại hình select «Theo danh mục» (no type chosen), no low-rise fields. Layout straight.
    step12 (unknown-type record, 414): title shortened «ZZ-anh-414-…» (known limit). 1/6, missing list starts with «Loại hình». Loại căn —, Toà [Toà] ZZ, Loại hình —, Dự án —. No horizontal scroll.
    step13 (after pressing «Loại hình»): the record is in its edit state with a «Thôi / Lưu» bar. The dropdown opens in place with Căn hộ, Nhà phố, Biệt thự, Đất, Theo danh mục (ticked, i.e. empty). The type is chosen right there (AC-6).
    Everything matches Expected; no frame contradicts it.
  network_observed: n-a (driver)
  output: |
    - PASS no cut text in the unit section or drafts. At 360 the long Dự án value wraps, and in the townhouse frames the last row slides under the sticky footer (scroll, not a cut). The record title in the header is shortened to «ZZ-anh-414-…» at 414, a known limit per Hỏi-E10.
    - PASS columns: labels and values line up in a straight column in every frame, at 360, 414 and 1440.
    - PASS light and dark themes: both read clearly (progress bar, links, badge and CTA keep contrast in dark).

- eval: E11
  run_id: minted-bo-truong-theo-loai-hinh-E11-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-19T07:45:26Z
  output: |
    cmd: bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E11
      2 passed (40.9s)

- eval: E12
  run_id: minted-bo-truong-theo-loai-hinh-E12-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-19T07:45:26Z
  output: |
    cmd: bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E12
       Duration  8.96s (tests 30%, import 26%, transform 26%, environment 17%)

- eval: E13
  run_id: minted-bo-truong-theo-loai-hinh-E13-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-19T07:45:26Z
  output: |
    cmd: bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E13
      2 passed (17.3s)

- eval: E14
  run_id: minted-bo-truong-theo-loai-hinh-E14-r4
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-19T07:45:26Z
  output: |
    10 tệp giao diện ngoài bản đồ

- eval: E15
  run_id: minted-bo-truong-theo-loai-hinh-E15-r4
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-19T07:45:26Z
  output: |
    (không in dòng lệch nào)

- eval: E16
  run_id: minted-bo-truong-theo-loai-hinh-E16-r4
  exit_code: 0
  baseline: red
  verifier: config:executors.script.e2e
  verified_at: 2026-12-19T07:45:26Z
  output: |
    cmd: DATABASE_URL= make e2e
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-bo-truong-theo-loai-hinh-SUITE-make_check-r4
  exit_code: 0
  verified_at: 2026-12-19T07:45:26Z

- cmd: npm run build
  run_id: minted-bo-truong-theo-loai-hinh-SUITE-build-r4
  exit_code: 0
  verified_at: 2026-12-19T07:45:26Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh cả trên code mới lẫn baseline; chứng minh harness, không chứng minh feature; cần viết lại để assert hành vi mới hoặc xác nhận là regression-guard có chủ ý):

- E14 (R="${CLAUDE_PLUGIN_ROOT:-$(node tools/kit-root.mjs)}" && node "$R/scripts/design-floor-khuon.mjs" --kiem --root .)
- E15 (R="${CLAUDE_PLUGIN_ROOT:-$(node tools/kit-root.mjs)}" && node "$R/scripts/design-floor-s4.mjs" --root .)

Baseline không đo:

- bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E1: bo qua baseline: tep _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 535e52d6ef11242056202e176fef2f6d0ca42a8b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E2: bo qua baseline: tep _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 535e52d6ef11242056202e176fef2f6d0ca42a8b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E3: bo qua baseline: tep _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 535e52d6ef11242056202e176fef2f6d0ca42a8b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E4: bo qua baseline: tep _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 535e52d6ef11242056202e176fef2f6d0ca42a8b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E5: bo qua baseline: tep _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 535e52d6ef11242056202e176fef2f6d0ca42a8b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E6: bo qua baseline: tep _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 535e52d6ef11242056202e176fef2f6d0ca42a8b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E7: bo qua baseline: tep _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 535e52d6ef11242056202e176fef2f6d0ca42a8b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E8: bo qua baseline: tep _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 535e52d6ef11242056202e176fef2f6d0ca42a8b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E9: bo qua baseline: tep _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 535e52d6ef11242056202e176fef2f6d0ca42a8b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E11: bo qua baseline: tep _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 535e52d6ef11242056202e176fef2f6d0ca42a8b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E12: bo qua baseline: tep _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 535e52d6ef11242056202e176fef2f6d0ca42a8b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E13: bo qua baseline: tep _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 535e52d6ef11242056202e176fef2f6d0ca42a8b — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 4: tất cả 16 eval xanh, hai lệnh suite xanh; verdict PASS. Lịch sử các round trước không nằm trong dữ liệu của vòng này.
