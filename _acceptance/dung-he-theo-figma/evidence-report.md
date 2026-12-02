---
schema_version: 2
feature_slug: dung-he-theo-figma
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 8f357b53e58e9181e6f360bb2d43ce10e0eb2fff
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
  run_id: minted-dung-he-theo-figma-E1-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/screen-sizes.mjs
  verified_at: 2026-12-02T01:30:12Z
  output: |
    screen-sizes: 360, 414, 1024, 1440 = playwright projects

- eval: E2
  run_id: minted-dung-he-theo-figma-E2-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/two-way.mjs
  verified_at: 2026-12-02T01:30:12Z
  output: |
    two-way: screen-sizes green on the whole copy, red on the broken one: screen-sizes: width 400 is not a playwright project

- eval: E3
  run_id: minted-dung-he-theo-figma-E3-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/every-difference-asked.mjs
  verified_at: 2026-12-02T01:30:12Z
  output: |
    every-difference-asked: 64 differences, each with one question or named out of scope

- eval: E4
  run_id: r4-l4-1-20261202013012
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/two-way.mjs
  verified_at: 2026-12-02T01:30:12Z
  output: |
    two-way: every-difference-asked green on the whole copy, red on the broken one: every-difference-asked: chart-1 differs and has no question (dark)

- eval: E5
  run_id: minted-dung-he-theo-figma-E5-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/tokens-follow-answers.mjs
  verified_at: 2026-12-02T01:30:12Z
  output: |
    tokens-follow-answers: font weights 450/550, corner radius 8px, type scale kept

- eval: E6
  run_id: minted-dung-he-theo-figma-E6-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/two-way.mjs
  verified_at: 2026-12-02T01:30:12Z
  output: |
    two-way: tokens-follow-answers-flipped green on the whole copy, red on the broken one: tokens-follow-answers: figma-chart-colors answered refuse but --chart-2 light holds #823b00

- eval: E7
  run_id: minted-dung-he-theo-figma-E7-r4
  exit_code: 0
  baseline: n-a
  verifier: không có nguồn
  verified_at: 2026-12-02T01:30:12Z
  output: |
    design-assembly: 27 decisions held by 44 checks, each seen failing on a changed copy

- eval: E8
  run_id: minted-dung-he-theo-figma-E8-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/two-way.mjs
  verified_at: 2026-12-02T01:30:12Z
  output: |
    two-way: contrast-holds-2-ratio green on the whole copy, red on the broken one: contrast-holds: the ledger row of dark secondary-foreground does not name 6.03:1

- eval: E9
  run_id: minted-dung-he-theo-figma-E9-r4
  exit_code: 0
  baseline: n-a
  verifier: không có nguồn
  verified_at: 2026-12-02T01:30:12Z
  output: |
    tests/mau-trang-thai.test.ts: lệnh vitest kết thúc thành công, không có dòng tóm tắt

- eval: E10
  run_id: minted-dung-he-theo-figma-E10-r4
  exit_code: 0
  baseline: n-a
  verifier: không có nguồn
  verified_at: 2026-12-02T01:30:12Z
  output: |
    gac-hydration: 0 canh bao

- eval: E11
  run_id: minted-dung-he-theo-figma-E11-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/contrast-holds.mjs
  verified_at: 2026-12-02T01:30:12Z
  output: |
    contrast-holds: dark primary, light ring, dark destructive equal 5f7fc488, each with one ledger row naming the Figma value and its ratio

- eval: E12
  run_id: minted-dung-he-theo-figma-E12-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/two-way.mjs
  verified_at: 2026-12-02T01:30:12Z
  output: |
    two-way: contrast-holds-2-ratio green on the whole copy, red on the broken one: contrast-holds: the ledger row of dark secondary-foreground does not name 6.03:1

- eval: E13
  run_id: minted-dung-he-theo-figma-E13-r4
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-02T01:30:12Z
  screenshot: evidence/E13-360-light.png
  observed: |
    I opened all six frames.
    - E13-360-light: card-list on a white page. A "Bảng hàng > Tất cả hàng" breadcrumb, a "60 dòng" count, and Lọc and column-picker buttons. Each row shows a unit code, a price, and a light-tinted status label (Đang giao dịch purple, Đang bán green, Chưa đủ để rao grey, Tạm ngừng orange). Grey borders between rows. Everything is readable.
    - E13-360-dark: same layout on a near-black page (#0d0f13). White text, thin low-contrast borders, status labels readable (purple, green, white-on-dark, orange).
    - E13-1440-light: sidebar (rail icons plus the "Bảng hàng" group with "Tất cả hàng" highlighted and six statuses) beside a data grid. Grid header, filter inputs and thin grid lines are visible. Blue unit-code links. Six status labels in different colours (including Đã bán in blue). The body text is dark and legible.
    - E13-1440-dark: same grid on dark. Sidebar on the same dark ground, grid lines visible, blue links lighter, status labels readable.
    - E13-360-light-thanh-ben and E13-360-dark-thanh-ben: the phone's sidebar sheet open over a dimmed page. Group titles, the highlighted item and the six statuses read clearly in both themes.
    - so-mau tables: 38 roles per table (background, foreground, card, secondary, muted, accent, input, border, sidebar-*, destructive, success, warning, info, chart-1..5, primary, ring). Every target hex matches the measured colour, with no LỆCH row. Examples: primary #0246ff in light, #6a9cff in dark; border #d9dbdf in light, #ffffff1a in dark.
    No frame contradicts the expected result.
  network_observed: n-a (driver)

- eval: E14
  run_id: minted-dung-he-theo-figma-E14-r4
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.e2e
  verified_at: 2026-12-02T01:30:12Z
  output: |
    gac-hydration: 0 canh bao

- eval: E15
  run_id: minted-dung-he-theo-figma-E15-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/logo-row.mjs
  verified_at: 2026-12-02T01:30:12Z
  output: |
    logo-row: two files pinned, the gate holds logo-pins

- eval: E16
  run_id: minted-dung-he-theo-figma-E16-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/two-way.mjs
  verified_at: 2026-12-02T01:30:12Z
  output: |
    two-way: logo-row green on the whole copy, red on the broken one: ledger-shapes: design/sources/logo.json: public/brand/logo-mark.svg is not the file it was pinned with: its sha256 differs from the pin

- eval: E17
  run_id: minted-dung-he-theo-figma-E17-r4
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-02T01:30:12Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- eval: E18
  run_id: minted-dung-he-theo-figma-E18-r4
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.floor
  verified_at: 2026-12-02T01:30:12Z
  output: |
    (không có dòng đầu ra; không hex thô trên tệp giao diện vòng chạm)

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-dung-he-theo-figma-SUITE-build-r4
  exit_code: 0
  verified_at: 2026-12-02T01:30:12Z

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 2 — baseline khong do lai round nay

Eval không phân biệt (xanh trên cả bản mới lẫn bản cũ, là regression-guard có chủ ý hoặc cần viết lại để khẳng định hành vi mới):
- E7 (bash -c 'make design-assembly')
- E9 (vitest tests/mau-trang-thai.test.ts)
- E17 (make check)
- E18 (design-floor-s4)

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: axe tìm ra lỗi tương phản ở các chỗ giữ màu Figma. Trả về triển khai.
Round 3: PASS; chủ kho trả hồ sơ để sửa AC-6 (mô tả các chỗ giữ và tỉ lệ tương phản).
Round 4: PASS trên 8f357b53 sau khi sửa AC-6; E1-E18 xanh, E4 đổi run_id r4-l4-1-20261202013012.
