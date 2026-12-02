---
schema_version: 2
feature_slug: dung-he-theo-figma
verdict: REJECT
failed_evals: ["E10","E14"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 527581d9720c3d2dd7282641fb778700396575ff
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
| E10 | AC-5 | test | REJECT |
| E11 | AC-6 | script | PASS |
| E12 | AC-6 | script | PASS |
| E13 | AC-7 | ui-check | PASS |
| E14 | AC-7 | script | REJECT |
| E15 | AC-8 | script | PASS |
| E16 | AC-8 | script | PASS |
| E17 | AC-9 | script | PASS |
| E18 | AC-9 | script | PASS |

Lệnh fail không gắn eval: không có. Hai lệnh fail đều đã gắn eval: `npx playwright test tests/e2e/chuan-hoa-mau.spec.ts` (E10) và `DATABASE_URL= make e2e` (E14).

## Evidence

- eval: E1
  run_id: minted-dung-he-theo-figma-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/screen-sizes.mjs
  verified_at: 2026-12-01T23:58:06Z
  output: |
    screen-sizes: 360, 414, 1024, 1440 = playwright projects

- eval: E2
  run_id: minted-dung-he-theo-figma-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/two-way.mjs
  verified_at: 2026-12-01T23:58:06Z
  output: |
    two-way: screen-sizes green on the whole copy, red on the broken one: screen-sizes: width 400 is not a playwright project

- eval: E3
  run_id: minted-dung-he-theo-figma-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/every-difference-asked.mjs
  verified_at: 2026-12-01T23:58:06Z
  output: |
    every-difference-asked: 64 differences, each with one question or named out of scope

- eval: E4
  run_id: minted-dung-he-theo-figma-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/two-way.mjs
  verified_at: 2026-12-01T23:58:06Z
  output: |
    two-way: every-difference-asked green on the whole copy, red on the broken one: every-difference-asked: chart-1 differs and has no question (dark)

- eval: E5
  run_id: minted-dung-he-theo-figma-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/tokens-follow-answers.mjs
  verified_at: 2026-12-01T23:58:06Z
  output: |
    tokens-follow-answers: font weights 450/550, corner radius 8px, type scale kept

- eval: E6
  run_id: minted-dung-he-theo-figma-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/two-way.mjs
  verified_at: 2026-12-01T23:58:06Z
  output: |
    two-way: tokens-follow-answers-flipped green on the whole copy, red on the broken one: tokens-follow-answers: figma-chart-colors answered refuse but --chart-2 light holds #823b00

- eval: E7
  run_id: minted-dung-he-theo-figma-E7-r1
  exit_code: 0
  baseline: green
  verifier: không có nguồn
  verified_at: 2026-12-01T23:58:06Z
  output: |
    design-assembly: 27 decisions held by 44 checks, each seen failing on a changed copy

- eval: E8
  run_id: minted-dung-he-theo-figma-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/two-way.mjs
  verified_at: 2026-12-01T23:58:06Z
  output: |
    two-way: contrast-holds green on the whole copy, red on the broken one: contrast-holds: light ring has no ledger row

- eval: E9
  run_id: minted-dung-he-theo-figma-E9-r1
  exit_code: 0
  baseline: green
  verifier: không có nguồn
  verified_at: 2026-12-01T23:58:06Z
  output: |
    (vitest run tests/mau-trang-thai.test.ts, reporter verbose; không có dòng tóm tắt nào được giữ lại trong đuôi đầu ra)

- eval: E10
  run_id: minted-dung-he-theo-figma-E10-r1
  exit_code: 1
  baseline: red
  verifier: không có nguồn
  verified_at: 2026-12-01T23:58:06Z
  output: |
    AC-11 · floating surface stands off the grid in dark (1440): 2 failed, 30 skipped, 12 passed
    chuan-hoa-mau.spec.ts:509: expect(() => checkDarkSurfaces(step)).toThrow("menu hover equals the menu") did not hold
    failed 1: tests/e2e/chuan-hoa-mau.spec.ts:482 — the record is half a step above the grid, the menu's hover still shows; light unchanged
    failed 2: tests/e2e/chuan-hoa-mau.spec.ts:495 — the check fails on the record at the grid's grey, a hover at the menu's grey, no record
    gac-hydration: 0 canh bao

- eval: E11
  run_id: minted-dung-he-theo-figma-E11-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/contrast-holds.mjs
  verified_at: 2026-12-01T23:58:06Z
  output: |
    contrast-holds: dark primary, light ring, dark destructive equal 5f7fc488, each with one ledger row naming the Figma value and its ratio

- eval: E12
  run_id: minted-dung-he-theo-figma-E12-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/two-way.mjs
  verified_at: 2026-12-01T23:58:06Z
  output: |
    two-way: contrast-holds green on the whole copy, red on the broken one: contrast-holds: light ring has no ledger row

- eval: E13
  run_id: minted-dung-he-theo-figma-E13-r1
  exit_code: 0
  baseline: n-a
  verifier: không có nguồn
  verified_at: 2026-12-01T23:58:06Z
  screenshot: evidence/E13-360-light.png
  observed: |
    E13-360-light.png: the phone Bảng hàng list on a light ground. Breadcrumb, unit codes (0905, 1101…), prices and area text are dark on white. Status chips are readable: Đang giao dịch (magenta), Đang bán (green), Chưa đủ để rao (grey), Tạm ngừng (orange). Row dividers are visible.
    E13-360-dark.png: the same list on a near-black ground. Text is white. Chips are readable (magenta, green, grey with white text, orange). Dividers are visible.
    E13-1440-light.png: the desktop grid with the sidebar (Bảng hàng, Theo trạng thái with six statuses), a header with filters and a 16-row grid. Borders and text are clear. Chips include Đã bán (blue) and Ngừng hẳn (red).
    E13-1440-dark.png: the same layout on dark. Text, grid lines, sidebar and chips are clear, and the blue links are legible.
    E13-360-light-thanh-ben.png: the phone's sidebar sheet open over a blurred list. The icon rail, the section titles and the six status items read clearly. "Tất cả hàng" is highlighted.
    E13-360-dark-thanh-ben.png: the same sheet on dark, legible. A Next.js dev "Compiling…" badge sits at the bottom right. It is a dev-server overlay, not app UI, and it does not hide any content.
    so-mau tables: all four have no LỆCH row. In the 360-dark table every role (background, foreground, card, popover, secondary, muted, accent, input, border, sidebar*, destructive, success, warning, info, chart-1..5, primary, ring) is marked khớp against the target hex.
  network_observed: n-a (driver)

- eval: E14
  run_id: minted-dung-he-theo-figma-E14-r1
  exit_code: 2
  baseline: red
  verifier: config:executors.script.e2e
  verified_at: 2026-12-01T23:58:06Z
  output: |
    [1440] › tests/e2e/sua-tren-o.spec.ts:312:5 › sua-tren-o › axe-sang-toi: dark @cho
    1407 skipped
    1434 passed (14.2m)
    gac-hydration: 0 canh bao
    make: *** [e2e] Error 1

- eval: E15
  run_id: minted-dung-he-theo-figma-E15-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/logo-row.mjs
  verified_at: 2026-12-01T23:58:06Z
  output: |
    logo-row: two files pinned, the gate holds logo-pins

- eval: E16
  run_id: minted-dung-he-theo-figma-E16-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/two-way.mjs
  verified_at: 2026-12-01T23:58:06Z
  output: |
    two-way: logo-row green on the whole copy, red on the broken one: ledger-shapes: design/sources/logo.json: public/brand/logo-mark.svg is not the file it was pinned with: its sha256 differs from the pin

- eval: E17
  run_id: minted-dung-he-theo-figma-E17-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-01T23:58:06Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- eval: E18
  run_id: minted-dung-he-theo-figma-E18-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-01T23:58:06Z
  output: |
    (design-floor-s4 không in dòng nào; thoát sạch)

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-dung-he-theo-figma-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-01T23:58:06Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh cả trên HEAD lẫn baseline): E7, E9, E18. Ba eval này chứng minh harness chứ không chứng minh feature. Cần viết lại để khẳng định hành vi mới, hoặc xác nhận là regression-guard có chủ ý.

Baseline không đo:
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
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E10, E14 failed. E10: hai ca AC-11 ở bề rộng 1440 trong chuan-hoa-mau.spec.ts (dòng 482 và 495) không đạt, chỗ khẳng định "menu hover equals the menu" ở dòng 509 không còn đúng. E14: bộ make e2e có một bài đỏ, bài axe tối sua-tren-o ở bề rộng 1440. Returned to implementation.
