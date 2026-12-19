---
schema_version: 2
feature_slug: cot-trai-mot-kieu
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: d3f04fda29544316c31913f6d740ab5af50c98b5
human_signoff:
---

# Evidence Report: cot-trai-mot-kieu

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | script | PASS (mang từ vòng 1) |
| E7 | AC-7 | script | PASS |
| E8 | AC-2 | ui-check | PASS |

## Evidence

- eval: E1
  run_id: minted-cot-trai-mot-kieu-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cot-trai-mot-kieu/rang/chay.sh
  verified_at: 2026-12-19T03:46:42Z
  output: |
    2 passed (19.8s)

- eval: E2
  run_id: minted-cot-trai-mot-kieu-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cot-trai-mot-kieu/rang/chay.sh
  verified_at: 2026-12-19T03:46:42Z
  output: |
    3 passed (18.2s)

- eval: E3
  run_id: minted-cot-trai-mot-kieu-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cot-trai-mot-kieu/rang/chay.sh
  verified_at: 2026-12-19T03:46:42Z
  output: |
    4 passed (15.4s)

- eval: E4
  run_id: minted-cot-trai-mot-kieu-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cot-trai-mot-kieu/rang/chay.sh
  verified_at: 2026-12-19T03:46:42Z
  output: |
    (runner printed no summary line; command finished clean)

- eval: E5
  run_id: minted-cot-trai-mot-kieu-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cot-trai-mot-kieu/rang/chay.sh
  verified_at: 2026-12-19T03:46:42Z
  output: |
    25 passed (51.0s)

- eval: E6
  run_id: minted-cot-trai-mot-kieu-E6-r1
  exit_code: 0
  verifier: _acceptance/cot-trai-mot-kieu/rang/chay.sh
  verified_at: 2026-12-19T02:49:22Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E7
  run_id: minted-cot-trai-mot-kieu-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cot-trai-mot-kieu/rang/chay.sh
  verified_at: 2026-12-19T03:46:42Z
  output: |
    (runner printed no summary line; command finished clean)

- eval: E8
  run_id: minted-cot-trai-mot-kieu-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-19T03:46:42Z
  screenshot: evidence/E8-step1.png
  observed: |
    lien-he-1440-light/dark (sau): LIEN HE uppercase small, Tat ca lien he with icon, lit pale-blue (light) or dark-grey (dark) pill; LOAI LIEN HE group with four dots (blue, dark teal, brown, pink in light; blue, cyan, orange, pink in dark); all items aligned on one left edge, no vertical rule, no numbers. Same as the trial half of figures/lien-he-1440.jpg. lien-he-360 light/dark: same inside the hamburger drawer, readable. cai-dat-1440 light/dark: CA NHAN and SAN uppercase, each item has an icon (user, palette, building, exchange, tag, list, book, puzzle, upload, document, percent), one margin, no rule, lit item clear; row height and icon gap match the trial. cai-dat-360 light/dark: same in the drawer. bang-hang-1440/360 light/dark: BANG HANG and DU AN uppercase, Tat ca hang with icon, three project rows with building icon and chevron; same as the trial column; the grid and tabs are outside this row.
  network_observed: n-a (driver)
  output: |
    Steps only open stored pictures; no dev server was started and no network was read. Opened all 12 sau pictures (bang-hang/lien-he/cai-dat x 360/1440 x light/dark) and all 6 figures. Assertions checked by eye, all pass: left column of Lien he and Cai dat matches the trial half (small uppercase group names, one icon or coloured dot per item, one shared left margin, no vertical rule, no numbers, row height about 32px); Lien he has a LOAI LIEN HE group with four dots in four colours; the open item is clearly lit in light and dark; readable at 360 inside the hamburger drawer; Bang hang left column has uppercase group names with icons and chevrons as in the trial. Note: sau Cai dat shows Ban giao in the San group and the open item is Ho so cua toi (different role and page than the figure); group is aligned and styled the same, not counted as a defect.

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-cot-trai-mot-kieu-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-19T03:46:42Z

- cmd: npm run build
  run_id: minted-cot-trai-mot-kieu-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-19T03:46:42Z

- cmd: DATABASE_URL= make e2e
  run_id: r2-l9-1-20261219034642
  exit_code: 0
  verified_at: 2026-12-19T03:46:42Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — moi eval feature deu red tren baseline (co phan biet) KHONG DUNG o round nay: khong eval nao co baseline do duoc (xem muc duoi); khong eval nao green-tren-ca-hai-phia.

Baseline khong do
- bash _acceptance/cot-trai-mot-kieu/rang/chay.sh E1: bo qua baseline: tep _acceptance/cot-trai-mot-kieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9b0ef1a95d9ecd28a87d7c78d07e6295a524bae3 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cot-trai-mot-kieu/rang/chay.sh E2: bo qua baseline: tep _acceptance/cot-trai-mot-kieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9b0ef1a95d9ecd28a87d7c78d07e6295a524bae3 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cot-trai-mot-kieu/rang/chay.sh E3: bo qua baseline: tep _acceptance/cot-trai-mot-kieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9b0ef1a95d9ecd28a87d7c78d07e6295a524bae3 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cot-trai-mot-kieu/rang/chay.sh E4: bo qua baseline: tep _acceptance/cot-trai-mot-kieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9b0ef1a95d9ecd28a87d7c78d07e6295a524bae3 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cot-trai-mot-kieu/rang/chay.sh E5: bo qua baseline: tep _acceptance/cot-trai-mot-kieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9b0ef1a95d9ecd28a87d7c78d07e6295a524bae3 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cot-trai-mot-kieu/rang/chay.sh E7: bo qua baseline: tep _acceptance/cot-trai-mot-kieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9b0ef1a95d9ecd28a87d7c78d07e6295a524bae3 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: lan chay dau cua E1-E8, ghi o run-log; E6 duoc mang sang round 2.
Round 2: E1-E5, E7, E8 chay lai sau khi sua phep do; moi eval va ba lenh suite xanh, verdict PASS.
