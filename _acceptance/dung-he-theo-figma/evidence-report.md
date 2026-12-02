---
schema_version: 2
feature_slug: dung-he-theo-figma
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 11b5e83bf4be1588d3a91f3ec9403bd9f10a41de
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
| E9 | AC-5 | test | PASS (mang từ vòng 2) |
| E10 | AC-5 | test | PASS (mang từ vòng 2) |
| E11 | AC-6 | script | PASS |
| E12 | AC-6 | script | PASS |
| E13 | AC-7 | ui-check | PASS |
| E14 | AC-7 | script | PASS (mang từ vòng 2) |
| E15 | AC-8 | script | PASS |
| E16 | AC-8 | script | PASS |
| E17 | AC-9 | script | PASS |
| E18 | AC-9 | script | PASS (mang từ vòng 2) |

## Evidence

- eval: E1
  run_id: minted-dung-he-theo-figma-E1-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/screen-sizes.mjs
  verified_at: 2026-12-02T01:06:20Z
  output: |
    screen-sizes: 360, 414, 1024, 1440 = playwright projects

- eval: E2
  run_id: minted-dung-he-theo-figma-E2-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/two-way.mjs
  verified_at: 2026-12-02T01:06:20Z
  output: |
    two-way: screen-sizes green on the whole copy, red on the broken one: screen-sizes: width 400 is not a playwright project

- eval: E3
  run_id: minted-dung-he-theo-figma-E3-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/every-difference-asked.mjs
  verified_at: 2026-12-02T01:06:20Z
  output: |
    every-difference-asked: 64 differences, each with one question or named out of scope

- eval: E4
  run_id: r3-l4-1-20261202010620
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/two-way.mjs
  verified_at: 2026-12-02T01:06:20Z
  output: |
    two-way: every-difference-asked green on the whole copy, red on the broken one: every-difference-asked: chart-1 differs and has no question (dark)

- eval: E5
  run_id: minted-dung-he-theo-figma-E5-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/tokens-follow-answers.mjs
  verified_at: 2026-12-02T01:06:20Z
  output: |
    tokens-follow-answers: font weights 450/550, corner radius 8px, type scale kept

- eval: E6
  run_id: minted-dung-he-theo-figma-E6-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/two-way.mjs
  verified_at: 2026-12-02T01:06:20Z
  output: |
    two-way: tokens-follow-answers-flipped green on the whole copy, red on the broken one: tokens-follow-answers: figma-chart-colors answered refuse but --chart-2 light holds #823b00

- eval: E7
  run_id: minted-dung-he-theo-figma-E7-r3
  exit_code: 0
  baseline: n-a
  verifier: không có nguồn
  verified_at: 2026-12-02T01:06:20Z
  output: |
    design-assembly: 27 decisions held by 44 checks, each seen failing on a changed copy

- eval: E8
  run_id: minted-dung-he-theo-figma-E8-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/two-way.mjs
  verified_at: 2026-12-02T01:06:20Z
  output: |
    two-way: contrast-holds-2-value green on the whole copy, red on the broken one: contrast-holds: the ledger row of dark card does not name #292b30 and a ratio

- eval: E9
  run_id: minted-dung-he-theo-figma-E9-r2
  exit_code: 0
  baseline: n-a
  verifier: không có nguồn
  verified_at: 2026-12-02T00:27:01Z
  carried_from_round: 2
  output: |
    carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E10
  run_id: r2-l10-1-20261202002701
  exit_code: 0
  baseline: n-a
  verifier: không có nguồn
  verified_at: 2026-12-02T00:27:01Z
  carried_from_round: 2
  output: |
    carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E11
  run_id: minted-dung-he-theo-figma-E11-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/contrast-holds.mjs
  verified_at: 2026-12-02T01:06:20Z
  output: |
    contrast-holds: dark primary, light ring, dark destructive equal 5f7fc488, each with one ledger row naming the Figma value and its ratio

- eval: E12
  run_id: minted-dung-he-theo-figma-E12-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/two-way.mjs
  verified_at: 2026-12-02T01:06:20Z
  output: |
    two-way: contrast-holds-2-value green on the whole copy, red on the broken one: contrast-holds: the ledger row of dark card does not name #292b30 and a ratio

- eval: E13
  run_id: minted-dung-he-theo-figma-E13-r3
  exit_code: 0
  baseline: n-a
  verifier: ui-check:E13
  verified_at: 2026-12-02T01:06:20Z
  screenshot: evidence/E13-360-light.png
  observed: |
    E13-360-light.png: phone list on a white ground. Breadcrumb "Bảng hàng > Tất cả hàng", "60 dòng", "Lọc", unit codes with prices (5,71 tỷ and so on), and status badges all read clearly: "Đang giao dịch" is magenta, "Đang bán" green, "Chưa đủ để rao" grey, "Tạm ngừng" orange. Row dividers are visible. The only extra element is the Next.js dev button at the bottom right.
    E13-360-dark.png: same layout on a near-black ground. White text is crisp, borders are faint but visible, and the badges keep their colours (magenta, green, grey, orange). Readable.
    E13-1440-light.png: sidebar on the left with "Bảng hàng" and "Tất cả hàng" selected in light blue, plus "Theo trạng thái" listing the six statuses. The grid shows column headers, filter inputs, cell borders, and all six status labels (Đang giao dịch, Đang bán, Chưa đủ để rao, Đã bán, Tạm ngừng, Ngừng hẳn) in distinct colours. Unit codes are blue links, and the table text and borders are legible.
    E13-1440-dark.png: same as light but dark. Sidebar, grid lines, white text and status badges are all legible, and the unit-code links are light blue.
    E13-360-light-thanh-ben.png: the phone sidebar sheet is open on a light background. It shows "Bảng hàng / Tất cả hàng" and the six statuses, with a blurred overlay over the page behind it. Text is clear.
    E13-360-dark-thanh-ben.png: same sheet in dark. Text is white on near-black and clear.
    So-mau tables: all 38 roles (background, foreground, card, popover, secondary, muted, accent, input, border, sidebar*, destructive, success, warning, info, chart-1 to 5, primary, ring and so on) read "khớp" in all four files, e.g. light primary #0246ff measured rgb(2,70,255) and dark primary #6a9cff measured oklch(0.7059 0.1648 263.685). No row says LỆCH. This matches the Expected.
  network_observed: n-a (driver)
  output: |
    3. Four so-mau tables (E13-360-light, E13-360-dark, E13-1440-light, E13-1440-dark): each has 38 role rows and every row reads "khớp". grep LỆCH across E13-*.md found nothing. PASS.
    4. Visual legibility of all 6 frames, checked by opening each file. PASS.
    Network: driver is the Playwright CLI, which exposes no network or console reader to me, so E13-network.txt was not written (n-a (driver)).

- eval: E14
  run_id: minted-dung-he-theo-figma-E14-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.e2e
  verified_at: 2026-12-02T00:27:01Z
  carried_from_round: 2
  output: |
    carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E15
  run_id: minted-dung-he-theo-figma-E15-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/logo-row.mjs
  verified_at: 2026-12-02T01:06:20Z
  output: |
    logo-row: two files pinned, the gate holds logo-pins

- eval: E16
  run_id: minted-dung-he-theo-figma-E16-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/two-way.mjs
  verified_at: 2026-12-02T01:06:20Z
  output: |
    two-way: logo-row green on the whole copy, red on the broken one: ledger-shapes: design/sources/logo.json: public/brand/logo-mark.svg is not the file it was pinned with: its sha256 differs from the pin

- eval: E17
  run_id: minted-dung-he-theo-figma-E17-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-02T01:06:20Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- eval: E18
  run_id: minted-dung-he-theo-figma-E18-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.floor
  verified_at: 2026-12-02T00:27:01Z
  carried_from_round: 2
  output: |
    carry-forward tu round 2 — delta khong cham paths cua eval

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-dung-he-theo-figma-SUITE-build-r3
  exit_code: 0
  verified_at: 2026-12-02T01:06:20Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-dung-he-theo-figma-SUITE-DATABASE_URL_make_e2e-r3
  exit_code: 0
  verified_at: 2026-12-02T01:06:20Z

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 2 — baseline khong do lai round nay (evals.yaml khong doi tu lan baseline cuoi, round 2).

Eval khong-phan-biet (xanh tren ca HEAD lan baseline; chung minh harness chu khong phai feature; xac nhan la regression-guard co chu y hoac viet lai de assert hanh vi moi):
- E7: bash -c 'make design-assembly'
- E9: npx vitest run tests/mau-trang-thai.test.ts --coverage.enabled=false --reporter=verbose
- E17: make check
- E18: design-floor-s4.mjs --root . (qua kit-root)

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: REJECT — cac phep do AC-3/AC-6 bi doi sau khi bi tra; tra ve cho phan trien khai.
Round 2: 19 muc cho ra ket qua, may tinh PASS; con muc dang mo ve bo mau giu cho thu hai cho chu kho quyet.
Round 3: chu kho tra loi «giu cho giu thu hai», duyet sua AC-3, AC-6 (11b5e83b); chay lai E1-E8, E11-E13, E15-E17 va hai lenh suite; E9, E10, E14, E18 mang tu round 2 vi delta khong cham paths. Verdict PASS.
