---
schema_version: 2
feature_slug: cot-thu-hai-chi-noi-chon
verdict: REJECT
failed_evals: [E12]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 3c0f7184d7ca95b71a1c4028c9efa809b66ea45c
human_signoff:
---

# Evidence Report: cot-thu-hai-chi-noi-chon

Round 5. E12 (bộ trình duyệt đầy đủ của kho) có hai ca đỏ, nên verdict là REJECT. Mười một eval còn lại xanh.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | PASS |
| E8 | AC-8 | script | PASS |
| E9 | AC-9 | script | PASS |
| E10 | AC-9 | script | PASS |
| E11 | AC-1 | ui-check | PASS |
| E12 | AC-9 | script | FAIL |

## Evidence

- eval: E1
  run_id: minted-cot-thu-hai-chi-noi-chon-E1-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh
  verified_at: 2026-12-09T10:40:53Z
  output: |
    2 passed (42.5s)

- eval: E2
  run_id: minted-cot-thu-hai-chi-noi-chon-E2-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh
  verified_at: 2026-12-09T10:40:53Z
  output: |
    2 passed (40.1s)

- eval: E3
  run_id: minted-cot-thu-hai-chi-noi-chon-E3-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh
  verified_at: 2026-12-09T10:40:53Z
  output: |
    2 passed (36.1s)

- eval: E4
  run_id: minted-cot-thu-hai-chi-noi-chon-E4-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh
  verified_at: 2026-12-09T10:40:53Z
  output: |
    2 passed (36.1s)

- eval: E5
  run_id: minted-cot-thu-hai-chi-noi-chon-E5-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh
  verified_at: 2026-12-09T10:40:53Z
  output: |
    19 passed (1.6m)

- eval: E6
  run_id: minted-cot-thu-hai-chi-noi-chon-E6-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh
  verified_at: 2026-12-09T10:40:53Z
  output: |
    24 passed (57.4s)

- eval: E7
  run_id: minted-cot-thu-hai-chi-noi-chon-E7-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh
  verified_at: 2026-12-09T10:40:53Z
  output: |
    4 passed (44.1s)

- eval: E8
  run_id: minted-cot-thu-hai-chi-noi-chon-E8-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh
  verified_at: 2026-12-09T10:40:53Z
  output: |
    8 passed (43.8s)

- eval: E9
  run_id: minted-cot-thu-hai-chi-noi-chon-E9-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh
  verified_at: 2026-12-09T10:40:53Z
  output: |
    31 passed (1.1m)

- eval: E10
  run_id: minted-cot-thu-hai-chi-noi-chon-E10-r5
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-09T10:40:53Z
  output: |
    14 tệp giao diện ngoài bản đồ

- eval: E11
  run_id: minted-cot-thu-hai-chi-noi-chon-E11-r5
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-09T10:40:53Z
  screenshot: evidence/E11-step1.png
  observed: |
    step1 sau 1440 light: column 2 shows "Bảng hàng > Tất cả hàng" (lit), then Vinhomes Ocean Park 1/2/3 with "Tất cả" and buildings (The Sapphire 1 > S1.01..S1.05, [MAU] Toà E1, [MAU] Toà C1); no status block, no views block, no numbers, no scrollbar. Above the grid a strip: Tất cả hàng (lit), Chưa đủ để rao, Đang bán, Đang giao dịch, Đã bán, Tạm ngưng, Ngừng hẳn. Fold handle is a thin bar at x~305 mid-height. truoc: column has "Theo trạng thái" with six items, no strip, handle is a small square with an icon.
    step2 sau 1440 dark: same layout, lit tab is a dark-blue chip with white text, readable; column text readable. truoc dark: status list, no strip.
    step3 sau 1024: same column; strip is cut at "Ngừ" at the right edge (scroll); toolbar wraps and Góc nhìn / Thêm góc nhìn sit on a second row.
    step4 sau 414: strip "Tất cả hàng" (lit), Chưa đủ để rao, Đang bán, "Đang giao d" is cut at the right edge (scroll), above the card list; card text is not clipped otherwise. truoc: no strip.
    step5 sau 360 sheet: sheet lists Bảng hàng > Tất cả hàng, then the projects and buildings; no status block. truoc: sheet has "Theo trạng thái" with six statuses.
    step6 sau views menu: "Góc nhìn của tôi" menu shows two [MAU] views, the first highlighted with an "đã đổi" mark and a "..." menu (Đổi tên, Xoá góc nhìn); the column has no views block. truoc: views block is at the bottom of the column and the status block still shows.
    step7 sau hover: pointer at the fold handle shows a chevron "‹" with the tooltip "Gập cột thứ hai" and a blue edge line, mid-height. The zoomed crop shows the chevron (two strokes). The rest crop shows a thin vertical bar. truoc hover: a square handle with a chevron, no tooltip.
    step8 sau folded: column gone, grid and breadcrumb start at x~104, wider table. truoc folded: similar, with no strip.
    step9 sau dragged: column is wider (grid starts at x~357 against ~297); content readable. truoc dragged: similar width change, still with the status block.
  network_observed: n-a (driver)

- eval: E12
  run_id: minted-cot-thu-hai-chi-noi-chon-E12-r5
  exit_code: 2
  baseline: n-a
  verifier: config:executors.script.e2e
  verified_at: 2026-12-09T10:40:53Z
  output: |
    Lệnh: DATABASE_URL= make e2e. Kết quả: 2 failed, 2176 skipped, 2194 passed (26.0m).
    Ca đỏ 1: [414] tests/e2e/anh-can.spec.ts:300:3 › E11 · the «Hình ảnh» part and the ready line › after a removal the keyboard is on the next photo; after the last, on «Thêm ảnh».
    Ca đỏ 2: [1024] tests/e2e/chuan-hoa-mo-can.spec.ts:752:3 › record from the address · the selected cell and the view follow it › a link naming a row out of view, then a reload: that row is tinted, holds the selected cell and is in view.
    Ca đỏ 2 chi tiết: kỳ vọng { row: id, inView: true } nhưng nhận inView: false cho hàng 4d415500-0001-4000-8000-00000000003c; hết 5000ms chờ điều kiện (chuan-hoa-mo-can.spec.ts:781).
    gac-hydration: 2 cảnh báo; gac-biên-dịch: 0 dòng biên dịch, 0 dòng tải lại trong pha bài.
    make: lỗi ở target e2e.

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-cot-thu-hai-chi-noi-chon-SUITE-make_check-r5
  exit_code: 0
  verified_at: 2026-12-09T10:40:53Z

- cmd: npm run build
  run_id: minted-cot-thu-hai-chi-noi-chon-SUITE-build-r5
  exit_code: 0
  verified_at: 2026-12-09T10:40:53Z

Lệnh fail không gắn eval: không có. Lệnh duy nhất đỏ (`DATABASE_URL= make e2e`) gắn với E12.

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 4 — baseline khong do lai round nay (evals.yaml khong doi tu lan baseline cuoi). Field baseline cua tung eval ghi n-a.

Eval không phân biệt (xanh trên cả HEAD lẫn baseline, chứng minh harness chứ không phải feature; nên viết lại để assert hành vi mới hoặc xác nhận là regression-guard có chủ ý):
- E10 (lệnh `node "$R/scripts/design-floor-khuon.mjs" --kiem --root .`)

Lệnh suite xanh cả hai phía là regression-guard bình thường, không liệt kê.

## Variance

none — every multi-run eval is uniform (mọi eval chạy một lần, deterministic).

## Iterations

Round 1-4: xem lịch sử các round trước, không nhắc lại ở đây.
Round 5: E12 failed — bộ trình duyệt đầy đủ có hai ca đỏ: anh-can.spec.ts:300 ở khổ 414 và chuan-hoa-mo-can.spec.ts:752 ở khổ 1024 (hàng được nêu trong đường dẫn không nằm trong vùng nhìn sau khi tải lại). Returned to implementation.
