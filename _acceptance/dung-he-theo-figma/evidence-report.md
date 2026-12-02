---
schema_version: 2
verdict: PASS
failed_evals: []
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 83fd6d3353a7ba91d989d4cff97bc87670f61d8b
human_signoff:
---

# Evidence Report: dung-he-theo-figma

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-1 | script | PASS |
| E3 | AC-2 | script | PASS |
| E4 | AC-2 | script | PASS |
| E5 | AC-3 | script | PASS |
| E6 | AC-3 | script | PASS |
| E7 | AC-4 | script | PASS |
| E8 | AC-4 | script | PASS |
| E9 | AC-5 | test | PASS |
| E10 | AC-5 | test | PASS |
| E11 | AC-6 | script | PASS |
| E12 | AC-6 | script | PASS |
| E13 | AC-7 | ui-check | PASS |
| E14 | AC-7 | script | PASS |
| E15 | AC-8 | script | PASS |
| E16 | AC-8 | script | PASS |
| E17 | AC-9 | script | PASS |
| E18 | AC-9 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-dung-he-theo-figma-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/screen-sizes.mjs
  verified_at: 2026-12-02T00:27:01Z
  output: |
    screen-sizes: 360, 414, 1024, 1440 = playwright projects

- eval: E2
  run_id: minted-dung-he-theo-figma-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/two-way.mjs
  verified_at: 2026-12-02T00:27:01Z
  output: |
    two-way: screen-sizes green on the whole copy, red on the broken one: screen-sizes: width 400 is not a playwright project

- eval: E3
  run_id: minted-dung-he-theo-figma-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/every-difference-asked.mjs
  verified_at: 2026-12-02T00:27:01Z
  output: |
    every-difference-asked: 64 differences, each with one question or named out of scope

- eval: E4
  run_id: minted-dung-he-theo-figma-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/two-way.mjs
  verified_at: 2026-12-02T00:27:01Z
  output: |
    two-way: every-difference-asked green on the whole copy, red on the broken one: every-difference-asked: chart-1 differs and has no question (dark)

- eval: E5
  run_id: minted-dung-he-theo-figma-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/tokens-follow-answers.mjs
  verified_at: 2026-12-02T00:27:01Z
  output: |
    tokens-follow-answers: font weights 450/550, corner radius 8px, type scale kept

- eval: E6
  run_id: minted-dung-he-theo-figma-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/two-way.mjs
  verified_at: 2026-12-02T00:27:01Z
  output: |
    two-way: tokens-follow-answers-flipped green on the whole copy, red on the broken one: tokens-follow-answers: figma-chart-colors answered refuse but --chart-2 light holds #823b00

- eval: E7
  run_id: minted-dung-he-theo-figma-E7-r2
  exit_code: 0
  baseline: green
  verifier: không có nguồn
  verified_at: 2026-12-02T00:27:01Z
  output: |
    design-assembly: 27 decisions held by 44 checks, each seen failing on a changed copy

- eval: E8
  run_id: minted-dung-he-theo-figma-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/two-way.mjs
  verified_at: 2026-12-02T00:27:01Z
  output: |
    two-way: contrast-holds green on the whole copy, red on the broken one: contrast-holds: light ring has no ledger row

- eval: E9
  run_id: minted-dung-he-theo-figma-E9-r2
  exit_code: 0
  baseline: green
  verifier: không có nguồn
  verified_at: 2026-12-02T00:27:01Z
  output: |
    tests/mau-trang-thai.test.ts: the runner printed no summary line; it finished with exit code zero.

- eval: E10
  run_id: r2-l10-1-20261202002701
  exit_code: 0
  baseline: red
  verifier: không có nguồn
  verified_at: 2026-12-02T00:27:01Z
  output: |
    gac-hydration: 0 canh bao

- eval: E11
  run_id: minted-dung-he-theo-figma-E11-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/contrast-holds.mjs
  verified_at: 2026-12-02T00:27:01Z
  output: |
    contrast-holds: dark primary, light ring, dark destructive equal 5f7fc488, each with one ledger row naming the Figma value and its ratio

- eval: E12
  run_id: minted-dung-he-theo-figma-E12-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/two-way.mjs
  verified_at: 2026-12-02T00:27:01Z
  output: |
    two-way: contrast-holds green on the whole copy, red on the broken one: contrast-holds: light ring has no ledger row

- eval: E13
  run_id: minted-dung-he-theo-figma-E13-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-02T00:27:01Z
  screenshot: evidence/E13-360-light.png
  observed: |
    E13-360-light.png: phone list on a white page. Breadcrumb "Bảng hàng > Tất cả hàng", "60 dòng", unit codes, prices in dark text. Status chips are legible: Đang giao dịch (magenta), Đang bán (green), Chưa đủ để rao (grey), Tạm ngưng (orange). E13-360-dark.png: same layout on a near-black page; text is white and chips are legible. E13-1440-light.png: sidebar with the 6 status entries (Chưa đủ để rao, Đang bán, Đang giao dịch, Đã bán, Tạm ngưng, Ngừng hẳn); data grid with visible borders and filter inputs; chips for all six statuses readable, including the blue Đã bán and red Ngừng hẳn. E13-1440-dark.png: same grid on a dark page, borders visible, chips and blue unit links readable. E13-360-light-thanh-ben.png: the sidebar sheet is open on a light ground. The "Bảng hàng" and "Theo trạng thái" labels and the six status entries are readable, and the page behind it is blurred. E13-360-dark-thanh-ben.png: dark sidebar sheet, white entries readable, "Tất cả hàng" highlighted. No clipped or illegible text in any frame. so-mau tables: 38 roles each (background, foreground, card, secondary, muted, accent, input, border, sidebar*, destructive, success, warning and the rest), all "khớp", none LỆCH.
  network_observed: n-a (driver)

- eval: E14
  run_id: minted-dung-he-theo-figma-E14-r2
  exit_code: 0
  baseline: red
  verifier: config:executors.script.e2e
  verified_at: 2026-12-02T00:27:01Z
  output: |
    gac-hydration: 0 canh bao

- eval: E15
  run_id: minted-dung-he-theo-figma-E15-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/logo-row.mjs
  verified_at: 2026-12-02T00:27:01Z
  output: |
    logo-row: two files pinned, the gate holds logo-pins

- eval: E16
  run_id: minted-dung-he-theo-figma-E16-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/two-way.mjs
  verified_at: 2026-12-02T00:27:01Z
  output: |
    two-way: logo-row green on the whole copy, red on the broken one: ledger-shapes: design/sources/logo.json: public/brand/logo-mark.svg is not the file it was pinned with: its sha256 differs from the pin

- eval: E17
  run_id: r2-l16-1-20261202002701
  exit_code: 0
  baseline: green
  verifier: config:executors.script.check
  verified_at: 2026-12-02T00:27:01Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- eval: E18
  run_id: minted-dung-he-theo-figma-E18-r2
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-02T00:27:01Z
  output: |
    design floor check finished with no output and exit code zero.

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-dung-he-theo-figma-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-02T00:27:01Z

## Known limits

## Ngoài hợp đồng

## Analyst

Non-discriminating evals (xanh ở cả bản chạy lẫn bản cũ; chứng minh bộ đo chứ không phải tính năng, cần xác nhận là lưới hồi quy có chủ ý hoặc viết lại để đo hành vi mới):

- E7 (`bash -c 'make design-assembly'`)
- E9 (`npx vitest run tests/mau-trang-thai.test.ts --coverage.enabled=false --reporter=verbose`)
- E17 (`make check`)
- E18 (`design-floor-s4.mjs`)

Baseline khong do:

- node _acceptance/dung-he-theo-figma/rang/screen-sizes.mjs: bo qua baseline: tep _acceptance/dung-he-theo-figma/rang/screen-sizes.mjs co o cay dang kiem nhung chua co o merge-base 8f71564f544c2d6272de18b08403678637c01fd9 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/dung-he-theo-figma/rang/two-way.mjs --only screen-sizes: bo qua baseline: tep _acceptance/dung-he-theo-figma/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 8f71564f544c2d6272de18b08403678637c01fd9 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/dung-he-theo-figma/rang/every-difference-asked.mjs: bo qua baseline: tep _acceptance/dung-he-theo-figma/rang/every-difference-asked.mjs co o cay dang kiem nhung chua co o merge-base 8f71564f544c2d6272de18b08403678637c01fd9 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/dung-he-theo-figma/rang/two-way.mjs --only every-difference-asked: bo qua baseline: tep _acceptance/dung-he-theo-figma/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 8f71564f544c2d6272de18b08403678637c01fd9 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/dung-he-theo-figma/rang/tokens-follow-answers.mjs: bo qua baseline: tep _acceptance/dung-he-theo-figma/rang/tokens-follow-answers.mjs co o cay dang kiem nhung chua co o merge-base 8f71564f544c2d6272de18b08403678637c01fd9 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/dung-he-theo-figma/rang/two-way.mjs --only tokens-follow-answers: bo qua baseline: tep _acceptance/dung-he-theo-figma/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 8f71564f544c2d6272de18b08403678637c01fd9 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/dung-he-theo-figma/rang/two-way.mjs --only contrast: bo qua baseline: tep _acceptance/dung-he-theo-figma/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 8f71564f544c2d6272de18b08403678637c01fd9 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/dung-he-theo-figma/rang/contrast-holds.mjs: bo qua baseline: tep _acceptance/dung-he-theo-figma/rang/contrast-holds.mjs co o cay dang kiem nhung chua co o merge-base 8f71564f544c2d6272de18b08403678637c01fd9 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/dung-he-theo-figma/rang/two-way.mjs --only contrast-holds: bo qua baseline: tep _acceptance/dung-he-theo-figma/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 8f71564f544c2d6272de18b08403678637c01fd9 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/dung-he-theo-figma/rang/logo-row.mjs: bo qua baseline: tep _acceptance/dung-he-theo-figma/rang/logo-row.mjs co o cay dang kiem nhung chua co o merge-base 8f71564f544c2d6272de18b08403678637c01fd9 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/dung-he-theo-figma/rang/two-way.mjs --only logo-row: bo qua baseline: tep _acceptance/dung-he-theo-figma/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 8f71564f544c2d6272de18b08403678637c01fd9 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E10 and E14 failed (browser suite at 1440 px and the dark axe test) on commit 527581d9. Returned to implementation.
Round 2: all 18 evals pass on commit 83fd6d33 (E10 and E14 now pass, each red on the old code).
