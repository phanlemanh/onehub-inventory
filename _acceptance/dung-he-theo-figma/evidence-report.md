---
schema_version: 2
feature_slug: dung-he-theo-figma
verdict: REJECT
failed_evals: [E7]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: b55d952c3cb462d212412c39d8c84ce86e46e8b8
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
| E7 | AC-4 | script | FAIL |
| E8 | AC-4 | script | PASS |
| E9 | AC-5 | test | PASS |
| E10 | AC-5 | test | PASS |
| E11 | AC-6 | script | PASS |
| E12 | AC-6 | script | PASS |
| E13 | AC-7 | ui-check | PASS |
| E14 | AC-7 | script | PASS (mang từ vòng 4) |
| E15 | AC-8 | script | PASS |
| E16 | AC-8 | script | PASS |
| E17 | AC-9 | script | PASS |
| E18 | AC-9 | script | PASS (mang từ vòng 4) |

E7 la eval duy nhat do. Lenh `bash _acceptance/dung-he-theo-figma/rang/chay.sh E7` dung giua chung: cong `design-assembly` ném lỗi ENOENT khi `tools/design-assembly/ledger.mjs` doi chieu thu muc `test-results` ma ban chep dang cham (`/Users/manhphan/dev/onehub-inventory-cham-161`) khong co thu muc nay. Dong 'design-assembly: <n> decisions held by <m> checks...' khong in ra. Khong co lenh fail nao nam ngoai eval.

## Evidence

- eval: E1
  run_id: minted-dung-he-theo-figma-E1-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/screen-sizes.mjs
  verified_at: 2026-12-02T01:59:41Z
  output: |
    screen-sizes: 360, 414, 1024, 1440 = playwright projects

- eval: E2
  run_id: minted-dung-he-theo-figma-E2-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/two-way.mjs
  verified_at: 2026-12-02T01:59:41Z
  output: |
    two-way: screen-sizes green on the whole copy, red on the broken one (exit 1): screen-sizes: width 400 is not a playwright project

- eval: E3
  run_id: minted-dung-he-theo-figma-E3-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/every-difference-asked.mjs
  verified_at: 2026-12-02T01:59:41Z
  output: |
    every-difference-asked: 64 differences, each with one question or named out of scope

- eval: E4
  run_id: minted-dung-he-theo-figma-E4-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/two-way.mjs
  verified_at: 2026-12-02T01:59:41Z
  output: |
    two-way: every-difference-asked green on the whole copy, red on the broken one (exit 1): every-difference-asked: chart-1 differs and has no question (dark)

- eval: E5
  run_id: minted-dung-he-theo-figma-E5-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/tokens-follow-answers.mjs
  verified_at: 2026-12-02T01:59:41Z
  output: |
    tokens-follow-answers: font weights 450/550, corner radius 8px, type scale kept

- eval: E6
  run_id: minted-dung-he-theo-figma-E6-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/two-way.mjs
  verified_at: 2026-12-02T01:59:41Z
  output: |
    two-way: tokens-follow-answers-flipped green on the whole copy, red on the broken one (exit 1): tokens-follow-answers: figma-chart-colors answered refuse but --chart-2 light holds #823b00

- eval: E7
  run_id: minted-dung-he-theo-figma-E7-r5
  exit_code: 2
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/chay.sh
  verified_at: 2026-12-02T01:59:41Z
  output: |
    upgrade: no conflict markers
    Error: ENOENT: no such file or directory, stat '/Users/manhphan/dev/onehub-inventory-cham-161/test-results'
        at filesNamed (tools/design-assembly/ledger.mjs:127:28)
        at pointerProblem (tools/design-assembly/ledger.mjs:186:12)
        at ledgerProblems (tools/design-assembly/ledger.mjs:221:23)
        at gateProblems (tools/design-assembly/check.mjs:2111:8)
    make: *** [design-assembly] Error 1

- eval: E8
  run_id: minted-dung-he-theo-figma-E8-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/two-way.mjs
  verified_at: 2026-12-02T01:59:41Z
  output: |
    two-way: contrast-holds-2-ratio green on the whole copy, red on the broken one (exit 1): contrast-holds: the ledger row of dark secondary-foreground does not name 6.03:1

- eval: E9
  run_id: minted-dung-he-theo-figma-E9-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/chay.sh
  verified_at: 2026-12-02T01:59:41Z
  output: |
    (khong co dong tom tat)

- eval: E10
  run_id: minted-dung-he-theo-figma-E10-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/chay.sh
  verified_at: 2026-12-02T01:59:41Z
  output: |
    gac-hydration: 0 canh bao

- eval: E11
  run_id: minted-dung-he-theo-figma-E11-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/contrast-holds.mjs
  verified_at: 2026-12-02T01:59:41Z
  output: |
    contrast-holds: dark primary, light ring, dark destructive equal 5f7fc488, each with one ledger row naming the Figma value and its ratio

- eval: E12
  run_id: minted-dung-he-theo-figma-E12-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/two-way.mjs
  verified_at: 2026-12-02T01:59:41Z
  output: |
    two-way: contrast-holds-2-ratio green on the whole copy, red on the broken one (exit 1): contrast-holds: the ledger row of dark secondary-foreground does not name 6.03:1

- eval: E13
  run_id: minted-dung-he-theo-figma-E13-r5
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-02T01:59:41Z
  screenshot: evidence/E13-360-light.png
  observed: |
    E13-360-light.png: Phone list on a white ground. Breadcrumb "Bảng hàng > Tất cả hàng" and "60 dòng" read clearly. Row dividers are visible. Each row has a unit code, price and status chip. Chips are legible: "Đang giao dịch" magenta, "Đang bán" green, "Chưa đủ để rao" grey, "Tạm ngừng" orange. Text is dark on light.
    E13-360-dark.png: Same layout on a near-black ground with white text. Borders are faint but visible. Chips are legible: magenta, green, white-on-dark grey, orange. Nothing is cut or unreadable. The Next dev badge sits at the bottom right and is not app content.
    E13-1440-light.png: App shell with an icon rail, a sidebar ("Bảng hàng", "Tất cả hàng" highlighted in light blue, "Theo trạng thái" with six statuses) and a grid of 16+ rows. Grid lines and header filters are visible. Six status chips are visible: Đang giao dịch, Đang bán, Chưa đủ để rao, Đã bán (blue), Tạm ngừng, Ngừng hẳn (red). Unit codes are in blue links. All text is readable.
    E13-1440-dark.png: Same structure on a dark ground. Sidebar, grid borders and text are legible. All six statuses are legible with tinted chips. Links are light blue. No contrast problems seen.
    E13-360-light-thanh-ben.png: Sidebar sheet open over a blurred list. The icon rail and the menu with "Tất cả hàng" highlighted plus six statuses are legible on a light grey ground. A sheet border is visible.
    E13-360-dark-thanh-ben.png: Same sheet on a dark ground. White text, highlight on "Tất cả hàng", and a visible border are all legible.
    so-mau tables (4): all 38 roles "khớp" (measured colour matches the matrix target); no LỆCH row. Matches Expected.
  network_observed: n-a (driver)

- eval: E14
  run_id: minted-dung-he-theo-figma-E14-r4
  exit_code: 0
  verifier: config:executors.script.e2e
  verified_at: 2026-12-02T01:30:12Z
  carried_from_round: 4
  ghi chu: carry-forward tu round 4 — delta khong cham paths cua eval

- eval: E15
  run_id: minted-dung-he-theo-figma-E15-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/logo-row.mjs
  verified_at: 2026-12-02T01:59:41Z
  output: |
    logo-row: two files pinned, the gate holds logo-pins

- eval: E16
  run_id: minted-dung-he-theo-figma-E16-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dung-he-theo-figma/rang/two-way.mjs
  verified_at: 2026-12-02T01:59:41Z
  output: |
    two-way: logo-row green on the whole copy, red on the broken one (exit 1): ledger-shapes: design/sources/logo.json: public/brand/logo-mark.svg is not the file it was pinned with: its sha256 differs from the pin

- eval: E17
  run_id: minted-dung-he-theo-figma-E17-r5
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-02T01:59:41Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- eval: E18
  run_id: minted-dung-he-theo-figma-E18-r4
  exit_code: 0
  verifier: config:executors.design.floor
  verified_at: 2026-12-02T01:30:12Z
  carried_from_round: 4
  ghi chu: carry-forward tu round 4 — delta khong cham paths cua eval

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-dung-he-theo-figma-SUITE-build-r5
  exit_code: 0
  verified_at: 2026-12-02T01:59:41Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-dung-he-theo-figma-SUITE-DATABASE_URL_make_e2e-r5
  exit_code: 0
  verified_at: 2026-12-02T01:59:41Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — moi eval feature deu red tren baseline (co phan biet)

Baseline khong do:
- node _acceptance/dung-he-theo-figma/rang/screen-sizes.mjs: bo qua baseline: tep _acceptance/dung-he-theo-figma/rang/screen-sizes.mjs co o cay dang kiem nhung chua co o merge-base 8f71564f544c2d6272de18b08403678637c01fd9 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/dung-he-theo-figma/rang/two-way.mjs --only screen-sizes: bo qua baseline: tep _acceptance/dung-he-theo-figma/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 8f71564f544c2d6272de18b08403678637c01fd9 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/dung-he-theo-figma/rang/every-difference-asked.mjs: bo qua baseline: tep _acceptance/dung-he-theo-figma/rang/every-difference-asked.mjs co o cay dang kiem nhung chua co o merge-base 8f71564f544c2d6272de18b08403678637c01fd9 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/dung-he-theo-figma/rang/two-way.mjs --only every-difference-asked: bo qua baseline: tep _acceptance/dung-he-theo-figma/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 8f71564f544c2d6272de18b08403678637c01fd9 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/dung-he-theo-figma/rang/tokens-follow-answers.mjs: bo qua baseline: tep _acceptance/dung-he-theo-figma/rang/tokens-follow-answers.mjs co o cay dang kiem nhung chua co o merge-base 8f71564f544c2d6272de18b08403678637c01fd9 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/dung-he-theo-figma/rang/two-way.mjs --only tokens-follow-answers: bo qua baseline: tep _acceptance/dung-he-theo-figma/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 8f71564f544c2d6272de18b08403678637c01fd9 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/dung-he-theo-figma/rang/chay.sh E7: bo qua baseline: tep _acceptance/dung-he-theo-figma/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 8f71564f544c2d6272de18b08403678637c01fd9 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/dung-he-theo-figma/rang/two-way.mjs --only contrast: bo qua baseline: tep _acceptance/dung-he-theo-figma/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 8f71564f544c2d6272de18b08403678637c01fd9 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/dung-he-theo-figma/rang/chay.sh E9: bo qua baseline: tep _acceptance/dung-he-theo-figma/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 8f71564f544c2d6272de18b08403678637c01fd9 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/dung-he-theo-figma/rang/chay.sh E10: bo qua baseline: tep _acceptance/dung-he-theo-figma/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 8f71564f544c2d6272de18b08403678637c01fd9 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/dung-he-theo-figma/rang/contrast-holds.mjs: bo qua baseline: tep _acceptance/dung-he-theo-figma/rang/contrast-holds.mjs co o cay dang kiem nhung chua co o merge-base 8f71564f544c2d6272de18b08403678637c01fd9 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/dung-he-theo-figma/rang/two-way.mjs --only contrast-holds: bo qua baseline: tep _acceptance/dung-he-theo-figma/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 8f71564f544c2d6272de18b08403678637c01fd9 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/dung-he-theo-figma/rang/logo-row.mjs: bo qua baseline: tep _acceptance/dung-he-theo-figma/rang/logo-row.mjs co o cay dang kiem nhung chua co o merge-base 8f71564f544c2d6272de18b08403678637c01fd9 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/dung-he-theo-figma/rang/two-way.mjs --only logo-row: bo qua baseline: tep _acceptance/dung-he-theo-figma/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 8f71564f544c2d6272de18b08403678637c01fd9 — eval moi, chay tren code cu khong phan biet gi
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu

## Variance

none — every multi-run eval is uniform

## Iterations

Round 5: E7 failed — cong design-assembly ném loi ENOENT vi thu muc test-results khong co trong ban chep cham; E14 va E18 mang tu round 4 (delta khong cham paths cua chung). Returned to implementation.
