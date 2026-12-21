---
schema_version: 2
feature_slug: hom-nay-nhac-coc-va-tam-ngung
verdict: REJECT
failed_evals: ["E7","E8"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 3fb5ebc5829da01ce28a2702cf8d0585c5fda204
human_signoff:
---

# Evidence Report: hom-nay-nhac-coc-va-tam-ngung

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-3 | test | PASS |
| E3 | AC-4 | test | PASS |
| E4 | AC-5 | test | PASS |
| E5 | AC-6 | test | PASS |
| E6 | AC-7 | test | PASS |
| E7 | AC-8 | script | FAIL |
| E8 | AC-8 | ui-check | FAIL |
| E9 | AC-9 | script | PASS |
| E10 | AC-1 | test | PASS |

Lệnh fail không gắn eval: không có. Hai lệnh fail đều gắn eval (E7 và E8, xem dưới).

## Evidence

- eval: E1
  run_id: minted-hom-nay-nhac-coc-va-tam-ngung-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay-nhac-coc-va-tam-ngung/rang/chay.sh
  verified_at: 2026-12-21T00:46:58Z
  output: |
    cmd: bash _acceptance/hom-nay-nhac-coc-va-tam-ngung/rang/chay.sh luat
    runs: 1, passes: 1

- eval: E2
  run_id: minted-hom-nay-nhac-coc-va-tam-ngung-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay-nhac-coc-va-tam-ngung/rang/chay.sh
  verified_at: 2026-12-21T00:46:58Z
  output: |
    cmd: bash _acceptance/hom-nay-nhac-coc-va-tam-ngung/rang/chay.sh db
    runs: 1, passes: 1 (lệnh này cũng phủ E6)

- eval: E3
  run_id: minted-hom-nay-nhac-coc-va-tam-ngung-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay-nhac-coc-va-tam-ngung/rang/chay.sh
  verified_at: 2026-12-21T00:46:58Z
  output: |
    cmd: bash _acceptance/hom-nay-nhac-coc-va-tam-ngung/rang/chay.sh e2e-db
      4 passed (52.2s)

- eval: E4
  run_id: minted-hom-nay-nhac-coc-va-tam-ngung-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay-nhac-coc-va-tam-ngung/rang/chay.sh
  verified_at: 2026-12-21T00:46:58Z
  output: |
    cmd: bash _acceptance/hom-nay-nhac-coc-va-tam-ngung/rang/chay.sh man
    runs: 1, passes: 1

- eval: E5
  run_id: minted-hom-nay-nhac-coc-va-tam-ngung-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay-nhac-coc-va-tam-ngung/rang/chay.sh
  verified_at: 2026-12-21T00:46:58Z
  output: |
    cmd: bash _acceptance/hom-nay-nhac-coc-va-tam-ngung/rang/chay.sh hang-14
      26 passed (1.1m)

- eval: E6
  run_id: minted-hom-nay-nhac-coc-va-tam-ngung-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay-nhac-coc-va-tam-ngung/rang/chay.sh
  verified_at: 2026-12-21T00:46:58Z
  output: |
    cmd: bash _acceptance/hom-nay-nhac-coc-va-tam-ngung/rang/chay.sh db
    runs: 1, passes: 1 (cùng lệnh với E2)

- eval: E7
  run_id: minted-hom-nay-nhac-coc-va-tam-ngung-E7-r1
  exit_code: 2
  baseline: red
  verifier: config:executors.script.e2e
  verified_at: 2026-12-21T00:46:58Z
  output: |
    cmd: DATABASE_URL= make e2e (runs: 1, passes: 0)
    1 failed: [1440] tests/e2e/sua-tren-o.spec.ts:278:3 sua-tren-o phim-giu-nguyen
    expect(locator('[data-slot="record-panel"]')).toBeVisible() at line 291: element(s) not found
    2799 skipped, 2468 passed (29.5m)
    gac-hydration: 0 canh bao
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai
    may-phu-xuat-xu: Mini M6 phu

- eval: E8
  run_id: 20261221004658
  exit_code: 1
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-21T00:46:58Z
  screenshot: evidence/E8-step1.png
  observed: |
    I opened the frames with Read. The spec writes its own file names (nhac-coc-tam-ngung-hai-khung-<width>-sang|toi.png and -bang-tam-ngung-...), not hom-nay-<width>-...png as the step names them; there are 16 files, each in both light and dark.
    - hai-khung-360-sang (E8-step1.png): 2 frames, "Gọi chỉnh giá 0 căn" (empty state "Hôm nay không còn việc") and "Hỏi lại hàng chờ 6 căn". The 6 items carry the reasons «Tạm ngừng 81 ngày», «Đang giao dịch 81/71/66/40 ngày», «Tạm ngừng 40 ngày», each with a "Gọi" button. Text is not cut and nothing scrolls sideways. In the fullPage shot the fixed bottom tab bar covers one item. There is NO «Giá giữ … ngày» item and no result line with measures.
    - hai-khung-1024-sang and hai-khung-1440-toi: same data. The «Gọi chỉnh giá» frame is empty, the «Hỏi lại hàng chờ» frame has 6 items, all with Tạm ngừng or Đang giao dịch badges and a "Ghi cuộc gọi" button. No «Giá giữ» anywhere. Nothing is cut and there is no horizontal scroll.
    - bang-tam-ngung-414-toi (E8-step2.png) and bang-tam-ngung-1440-sang: the result panel "Kết quả cuộc gọi · S1.02 · S1.02-1406" opened from a Hold item, offering 5 outcomes (Chủ bán lại, Chủ đổi ý, Đã nói chuyện, Không nghe máy, Vẫn ngừng). There is no «Hạ giá» option, which matches Expected.
    Result against Expected: two of the three reasons are shown (Đang giao dịch, Tạm ngừng). The third, «Giá giữ …», is missing from every frame because the «Gọi chỉnh giá» frame is empty. The Hold panel check passes. The no-cut-text and no-horizontal-scroll checks pass. The "one item of each of the three reasons" requirement fails.
  network_observed: n-a (driver)
  output: |
    cmd: SHOTS_DIR=<tmp> bash _acceptance/hom-nay-nhac-coc-va-tam-ngung/rang/chay.sh anh -> "4 passed (26.5s)", widths 360/414/1024/1440.
    Assertions: no horizontal scroll at 4 widths PASS; Hold panel has no PriceLowered PASS; reason «Giá giữ … ngày» visible FAIL (frame «Gọi chỉnh giá» has 0 căn; the spec seeds only Pending and Hold items); «Đang giao dịch … ngày» PASS; «Tạm ngừng … ngày» PASS; two separate frames PASS; every item has a call button PASS; result line with measures visible FAIL.
    Frames: E8-step1.png, E8-step2.png, plus 16 spec files nhac-coc-tam-ngung-{hai-khung,bang-tam-ngung}-{360,414,1024,1440}-{sang,toi}.png in _acceptance/hom-nay-nhac-coc-va-tam-ngung/evidence/.

- eval: E9
  run_id: minted-hom-nay-nhac-coc-va-tam-ngung-E9-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-21T00:46:58Z
  output: |
    cmd: node "$R/scripts/design-floor-khuon.mjs" --kiem --root .
    31 tệp giao diện ngoài bản đồ

- eval: E10
  run_id: minted-hom-nay-nhac-coc-va-tam-ngung-E10-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay-nhac-coc-va-tam-ngung/rang/chay.sh
  verified_at: 2026-12-21T00:46:58Z
  output: |
    cmd: bash _acceptance/hom-nay-nhac-coc-va-tam-ngung/rang/chay.sh gia
    runs: 1, passes: 1

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-hom-nay-nhac-coc-va-tam-ngung-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-21T00:46:58Z

- cmd: npm run build
  run_id: minted-hom-nay-nhac-coc-va-tam-ngung-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-21T00:46:58Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không-phân-biệt (xanh cả trên HEAD lẫn baseline):
- E9: lệnh `R="${CLAUDE_PLUGIN_ROOT:-$(node tools/kit-root.mjs)}" && node "$R/scripts/design-floor-khuon.mjs" --kiem --root .` xanh trên cả hai cây. Nó chứng minh khung chấm khuôn, chưa chứng minh hành vi mới. Cần viết lại để assert dòng của khung lời nhắc, hoặc xác nhận đây là regression-guard có chủ ý.

Baseline khong do:
- bash _acceptance/hom-nay-nhac-coc-va-tam-ngung/rang/chay.sh luat: bo qua baseline: tep _acceptance/hom-nay-nhac-coc-va-tam-ngung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 500f6222a3a0a2f2c43d257a987567a22fd50a00 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/hom-nay-nhac-coc-va-tam-ngung/rang/chay.sh db: bo qua baseline: tep _acceptance/hom-nay-nhac-coc-va-tam-ngung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 500f6222a3a0a2f2c43d257a987567a22fd50a00 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/hom-nay-nhac-coc-va-tam-ngung/rang/chay.sh e2e-db: bo qua baseline: tep _acceptance/hom-nay-nhac-coc-va-tam-ngung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 500f6222a3a0a2f2c43d257a987567a22fd50a00 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/hom-nay-nhac-coc-va-tam-ngung/rang/chay.sh man: bo qua baseline: tep _acceptance/hom-nay-nhac-coc-va-tam-ngung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 500f6222a3a0a2f2c43d257a987567a22fd50a00 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/hom-nay-nhac-coc-va-tam-ngung/rang/chay.sh hang-14: bo qua baseline: tep _acceptance/hom-nay-nhac-coc-va-tam-ngung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 500f6222a3a0a2f2c43d257a987567a22fd50a00 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/hom-nay-nhac-coc-va-tam-ngung/rang/chay.sh gia: bo qua baseline: tep _acceptance/hom-nay-nhac-coc-va-tam-ngung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 500f6222a3a0a2f2c43d257a987567a22fd50a00 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E7, E8 failed. E7: bộ trình duyệt đầy đủ đỏ ở một ca (sua-tren-o phim-giu-nguyen ở 1440, không thấy record-panel sau khi bấm phím cách). E8: khung «Gọi chỉnh giá» trống trong mọi khung ảnh nên lý do «Giá giữ … ngày» không hiện, và không thấy dòng kết quả có số đo. Returned to implementation.
