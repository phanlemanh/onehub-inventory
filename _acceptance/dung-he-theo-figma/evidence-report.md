---
schema_version: 2
feature_slug: dung-he-theo-figma
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 59498ad073ba416f5db5bfedc397103f94ea99f9
human_signoff: Manh Phan 2026-12-02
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
| E9 | AC-5 | test | PASS (mang từ vòng 5) |
| E10 | AC-5 | test | PASS (mang từ vòng 5) |
| E11 | AC-6 | script | PASS |
| E12 | AC-6 | script | PASS |
| E13 | AC-7 | ui-check | PASS |
| E14 | AC-7 | script | PASS (mang từ vòng 4) |
| E15 | AC-8 | script | PASS |
| E16 | AC-8 | script | PASS |
| E17 | AC-9 | script | PASS |
| E18 | AC-9 | script | PASS (mang từ vòng 4) |

## Evidence

- eval: E1
  run_id: minted-dung-he-theo-figma-E1-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/screen-sizes.mjs
  verified_at: 2026-12-02T02:30:30Z
  output: |
    screen-sizes: 360, 414, 1024, 1440 = playwright projects

- eval: E2
  run_id: minted-dung-he-theo-figma-E2-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/two-way.mjs
  verified_at: 2026-12-02T02:30:30Z
  output: |
    two-way: screen-sizes green on the whole copy, red on the broken one: screen-sizes: width 400 is not a playwright project

- eval: E3
  run_id: minted-dung-he-theo-figma-E3-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/every-difference-asked.mjs
  verified_at: 2026-12-02T02:30:30Z
  output: |
    every-difference-asked: 64 differences, each with one question or named out of scope

- eval: E4
  run_id: minted-dung-he-theo-figma-E4-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/two-way.mjs
  verified_at: 2026-12-02T02:30:30Z
  output: |
    two-way: every-difference-asked green on the whole copy, red on the broken one: every-difference-asked: chart-1 differs and has no question (dark)

- eval: E5
  run_id: minted-dung-he-theo-figma-E5-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/tokens-follow-answers.mjs
  verified_at: 2026-12-02T02:30:30Z
  output: |
    tokens-follow-answers: font weights 450/550, corner radius 8px, type scale kept

- eval: E6
  run_id: minted-dung-he-theo-figma-E6-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/two-way.mjs
  verified_at: 2026-12-02T02:30:30Z
  output: |
    two-way: tokens-follow-answers-flipped green on the whole copy, red on the broken one: tokens-follow-answers: figma-chart-colors answered refuse but --chart-2 light holds #823b00

- eval: E7
  run_id: minted-dung-he-theo-figma-E7-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/chay.sh
  verified_at: 2026-12-02T02:30:30Z
  output: |
    design-assembly: 27 decisions held by 44 checks, each seen failing on a changed copy

- eval: E8
  run_id: r6-l8-1-20261202023030
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/two-way.mjs
  verified_at: 2026-12-02T02:30:30Z
  output: |
    two-way: contrast-holds-2-ratio green on the whole copy, red on the broken one: contrast-holds: the ledger row of dark secondary-foreground does not name 6.03:1

- eval: E9
  run_id: minted-dung-he-theo-figma-E9-r5
  exit_code: 0
  verifier: _acceptance/dung-he-theo-figma/rang/chay.sh
  verified_at: 2026-12-02T01:59:41Z
  carried_from_round: 5
  note: carry-forward tu round 5 — delta khong cham paths cua eval

- eval: E10
  run_id: minted-dung-he-theo-figma-E10-r5
  exit_code: 0
  verifier: _acceptance/dung-he-theo-figma/rang/chay.sh
  verified_at: 2026-12-02T01:59:41Z
  carried_from_round: 5
  note: carry-forward tu round 5 — delta khong cham paths cua eval

- eval: E11
  run_id: minted-dung-he-theo-figma-E11-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/contrast-holds.mjs
  verified_at: 2026-12-02T02:30:30Z
  output: |
    contrast-holds: dark primary, light ring, dark destructive equal 5f7fc488, each with one ledger row naming the Figma value and its ratio

- eval: E12
  run_id: minted-dung-he-theo-figma-E12-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/two-way.mjs
  verified_at: 2026-12-02T02:30:30Z
  output: |
    two-way: contrast-holds-2-ratio green on the whole copy, red on the broken one: contrast-holds: the ledger row of dark secondary-foreground does not name 6.03:1

- eval: E13
  run_id: minted-dung-he-theo-figma-E13-r6
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-02T02:30:30Z
  screenshot: evidence/E13-360-light.png
  observed: |
    E13-1440-light: sidebar (Bảng hàng, Tất cả hàng highlighted, six status links), search bar, data grid with 60 dòng, dark text on white, clear borders, status badges (Đang giao dịch magenta, Đang bán green, Chưa đủ để rao grey, Tạm ngưng orange, Đã bán blue, Ngừng hẳn red) all readable. E13-1440-dark: same layout on near-black background, white text, subtle borders, grid lines visible, badges readable with light-on-dark tints. E13-360-light: phone card list, code, price, area, status badges readable, grey tile with building code. E13-360-dark: same in dark, readable, tile darker grey. E13-360-light-thanh-ben and E13-360-dark-thanh-ben: sidebar sheet open with icon rail and the menu (Bảng hàng, Tất cả hàng, Theo trạng thái and six statuses), text clear, content behind blurred/dimmed. The so-mau tables show target and measured colours matching for each role, no LỆCH row.
  network_observed: n-a (driver)

- eval: E14
  run_id: minted-dung-he-theo-figma-E14-r4
  exit_code: 0
  verifier: config:executors.script.e2e
  verified_at: 2026-12-02T01:30:12Z
  carried_from_round: 4
  note: carry-forward tu round 4 — delta khong cham paths cua eval

- eval: E15
  run_id: minted-dung-he-theo-figma-E15-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/logo-row.mjs
  verified_at: 2026-12-02T02:30:30Z
  output: |
    logo-row: two files pinned, the gate holds logo-pins

- eval: E16
  run_id: minted-dung-he-theo-figma-E16-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/two-way.mjs
  verified_at: 2026-12-02T02:30:30Z
  output: |
    two-way: logo-row green on the whole copy, red on the broken one: ledger-shapes: design/sources/logo.json: public/brand/logo-mark.svg is not the file it was pinned with: its sha256 differs from the pin

- eval: E17
  run_id: r6-l13-1-20261202023030
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-02T02:30:30Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- eval: E18
  run_id: minted-dung-he-theo-figma-E18-r4
  exit_code: 0
  verifier: config:executors.design.floor
  verified_at: 2026-12-02T01:30:12Z
  carried_from_round: 4
  note: carry-forward tu round 4 — delta khong cham paths cua eval

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-dung-he-theo-figma-SUITE-build-r6
  exit_code: 0
  verified_at: 2026-12-02T02:30:30Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-dung-he-theo-figma-SUITE-DATABASE_URL_make_e2e-r6
  exit_code: 0
  verified_at: 2026-12-02T02:30:30Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — moi eval feature deu red tren baseline (co phan biet)

Ghi chu: moi eval chay round nay co baseline n-a (khong do duoc), nen khong co eval nao duoc xac nhan red hay green tren code cu. Muc "none" o tren nghia la khong co eval nao bi danh dau green-on-both.

Baseline khong do
- node _acceptance/dung-he-theo-figma/rang/screen-sizes.mjs: bo qua baseline: tep _acceptance/dung-he-theo-figma/rang/screen-sizes.mjs co o cay dang kiem nhung chua co o merge-base 8f71564f544c2d6272de18b08403678637c01fd9 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/dung-he-theo-figma/rang/two-way.mjs --only screen-sizes: bo qua baseline: tep _acceptance/dung-he-theo-figma/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 8f71564f544c2d6272de18b08403678637c01fd9 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/dung-he-theo-figma/rang/every-difference-asked.mjs: bo qua baseline: tep _acceptance/dung-he-theo-figma/rang/every-difference-asked.mjs co o cay dang kiem nhung chua co o merge-base 8f71564f544c2d6272de18b08403678637c01fd9 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/dung-he-theo-figma/rang/two-way.mjs --only every-difference-asked: bo qua baseline: tep _acceptance/dung-he-theo-figma/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 8f71564f544c2d6272de18b08403678637c01fd9 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/dung-he-theo-figma/rang/tokens-follow-answers.mjs: bo qua baseline: tep _acceptance/dung-he-theo-figma/rang/tokens-follow-answers.mjs co o cay dang kiem nhung chua co o merge-base 8f71564f544c2d6272de18b08403678637c01fd9 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/dung-he-theo-figma/rang/two-way.mjs --only tokens-follow-answers: bo qua baseline: tep _acceptance/dung-he-theo-figma/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 8f71564f544c2d6272de18b08403678637c01fd9 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/dung-he-theo-figma/rang/chay.sh E7: bo qua baseline: tep _acceptance/dung-he-theo-figma/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 8f71564f544c2d6272de18b08403678637c01fd9 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/dung-he-theo-figma/rang/two-way.mjs --only contrast: bo qua baseline: tep _acceptance/dung-he-theo-figma/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 8f71564f544c2d6272de18b08403678637c01fd9 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/dung-he-theo-figma/rang/contrast-holds.mjs: bo qua baseline: tep _acceptance/dung-he-theo-figma/rang/contrast-holds.mjs co o cay dang kiem nhung chua co o merge-base 8f71564f544c2d6272de18b08403678637c01fd9 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/dung-he-theo-figma/rang/two-way.mjs --only contrast-holds: bo qua baseline: tep _acceptance/dung-he-theo-figma/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 8f71564f544c2d6272de18b08403678637c01fd9 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/dung-he-theo-figma/rang/logo-row.mjs: bo qua baseline: tep _acceptance/dung-he-theo-figma/rang/logo-row.mjs co o cay dang kiem nhung chua co o merge-base 8f71564f544c2d6272de18b08403678637c01fd9 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/dung-he-theo-figma/rang/two-way.mjs --only logo-row: bo qua baseline: tep _acceptance/dung-he-theo-figma/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 8f71564f544c2d6272de18b08403678637c01fd9 — eval moi, chay tren code cu khong phan biet gi
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu

## Variance

none — every multi-run eval is uniform

## Iterations

Round 4: E10 và E14 chạy xanh; E9, E10, E14, E18 giữ làm bằng chứng cho các vòng sau.
Round 5: E7 bị bác do một lỗi ENOENT chạy đua giữa cổng thiết kế và thư mục kết quả Playwright; bản sửa chuyển đầu ra của E10 sang node_modules/.cache.
Round 6: mọi eval chạy lại đều xanh trên commit đã sửa; E9, E10, E14, E18 mang sang từ round 5 và round 4 vì delta không chạm paths của chúng.
