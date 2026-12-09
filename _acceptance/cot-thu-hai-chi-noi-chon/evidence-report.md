---
schema_version: 2
feature_slug: cot-thu-hai-chi-noi-chon
verdict: REJECT
failed_evals: ["E12"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 95aeaab891fd55b6951bbf47d7a45feb1746c134
human_signoff:
---

# Evidence Report: cot-thu-hai-chi-noi-chon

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

Round 4: E12 la bo trinh duyet day du cua kho (`DATABASE_URL= make e2e`). Co dung 1 ca do: bai gui-link o 1024, «trang thai · bang hang», dong 235 cua tests/e2e/gui-link.spec.ts, cho thay hop «Chọn căn 1101» co aria-checked=true nhung khong tim thay phan tu. Ket qua chung: 1 do, 2170 bo qua, 2193 xanh trong 26.6 phut. Lenh khong gan eval nao ngoai E12: khong co.

## Evidence

- eval: E1
  run_id: minted-cot-thu-hai-chi-noi-chon-E1-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh
  verified_at: 2026-12-09T06:35:20Z
  output: |
    2 passed (35.4s)

- eval: E2
  run_id: minted-cot-thu-hai-chi-noi-chon-E2-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh
  verified_at: 2026-12-09T06:35:20Z
  output: |
    2 passed (32.4s)

- eval: E3
  run_id: minted-cot-thu-hai-chi-noi-chon-E3-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh
  verified_at: 2026-12-09T06:35:20Z
  output: |
    2 passed (1.2m)

- eval: E4
  run_id: minted-cot-thu-hai-chi-noi-chon-E4-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh
  verified_at: 2026-12-09T06:35:20Z
  output: |
    2 passed (27.5s)

- eval: E5
  run_id: minted-cot-thu-hai-chi-noi-chon-E5-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh
  verified_at: 2026-12-09T06:35:20Z
  output: |
    19 passed (1.6m)

- eval: E6
  run_id: minted-cot-thu-hai-chi-noi-chon-E6-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh
  verified_at: 2026-12-09T06:35:20Z
  output: |
    24 passed (51.6s)

- eval: E7
  run_id: minted-cot-thu-hai-chi-noi-chon-E7-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh
  verified_at: 2026-12-09T06:35:20Z
  output: |
    4 passed (36.6s)

- eval: E8
  run_id: minted-cot-thu-hai-chi-noi-chon-E8-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh
  verified_at: 2026-12-09T06:35:20Z
  output: |
    8 passed (35.4s)

- eval: E9
  run_id: minted-cot-thu-hai-chi-noi-chon-E9-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh
  verified_at: 2026-12-09T06:35:20Z
  output: |
    31 passed (1.2m)

- eval: E10
  run_id: minted-cot-thu-hai-chi-noi-chon-E10-r4
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-09T06:35:20Z
  output: |
    14 tệp giao diện ngoài bản đồ

- eval: E11
  run_id: minted-cot-thu-hai-chi-noi-chon-E11-r4
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-09T06:35:20Z
  screenshot: evidence/E11-step1.png
  observed: |
    sau/bang-hang-1440-sang: second column shows "Bảng hàng > Tất cả hàng" (highlighted) then the projects Vinhomes Ocean Park 1/2/3 with buildings. No "Theo trạng thái", no "Góc nhìn của tôi", no numbers, no scrollbar. Above the grid is a strip: Tất cả hàng (highlighted) plus Chưa đủ để rao, Đang bán, Đang giao dịch, Đã bán, Tạm ngừng, Ngừng hẳn, which is six statuses. The fold handle at rest is a thin vertical bar at the column edge, mid height. Góc nhìn and Thêm góc nhìn buttons sit at the right. truoc: the column has "Theo trạng thái" with six status items, the grid has no strip, the fold button is a small square with no hint.
    sau/bang-hang-1440-toi: dark theme, same layout, the "Tất cả hàng" tab is highlighted in dark blue with light text and the other tabs are legible. truoc dark shows the status list in the column and no strip.
    sau/bang-hang-1024-sang: column kept, strip above the grid, Góc nhìn buttons in the toolbar, nothing truncated except the grid's own horizontal scroll.
    sau/bang-hang-414-sang: strip (Tất cả hàng highlighted, Chưa đủ để rao, Đang bán, Đang giao d... cut by the strip's own horizontal scroll) is above the card list, toolbar and "60 dòng" below it.
    sau/ngan-360-sang: navigation sheet shows Bảng hàng > Tất cả hàng and projects with buildings, no status group. truoc 360 shows "Theo trạng thái" with six statuses.
    sau/goc-nhin-1440-sang: the "Góc nhìn" menu is open with the heading "Góc nhìn của tôi", one view highlighted with an orange "đã đổi" mark and a "..." menu with Đổi tên and Xoá góc nhìn. The column does not contain "Góc nhìn của tôi"; truoc has it at the bottom of the column with a scrollbar and four item kinds.
    sau/gap-hover-1440-sang: pointer on the handle at mid column height shows a chevron "<", a dark tooltip "Gập cột thứ hai" next to it and a blue column edge line. truoc hover shows a small square button with no tooltip.
    sau/gap-dong-1440-sang: column folded, grid uses the full width, thin handle at the left.
    sau/keo-1440-sang: column wider (edge near x=357 instead of 297), grid narrower, strip still above it.
    Everything matches Expected; nothing in the frames contradicts it.
  network_observed: n-a (driver)

- eval: E12
  run_id: minted-cot-thu-hai-chi-noi-chon-E12-r4
  exit_code: 2
  baseline: red
  verifier: config:executors.script.e2e
  verified_at: 2026-12-09T06:35:20Z
  output: |
    Expected: "true" · Timeout: 5000ms · element(s) not found
    waiting for getByRole('checkbox', { name: 'Chọn căn 1101', exact: true }) to be visible
    tests/e2e/gui-link.spec.ts:235 — expect(tickOf(page, a)).toHaveAttribute("aria-checked", "true")
    1 failed: [1024] › tests/e2e/gui-link.spec.ts:177:3 › gui-link · Inventory on the sample company › trang thai · bang hang
    2170 skipped, 2193 passed (26.6m)
    gac-hydration: 2 canh bao (settle.spec.ts, may-giu-nut.spec.ts, screens/screens.spec.ts); gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-cot-thu-hai-chi-noi-chon-SUITE-make_check-r4
  exit_code: 0
  verified_at: 2026-12-09T06:35:20Z

- cmd: npm run build
  run_id: minted-cot-thu-hai-chi-noi-chon-SUITE-build-r4
  exit_code: 0
  verified_at: 2026-12-09T06:35:20Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh trên cả HEAD lẫn baseline):
- E10 (`R="${CLAUDE_PLUGIN_ROOT:-$(node tools/kit-root.mjs)}" && node "$R/scripts/design-floor-khuon.mjs" --kiem --root .`): xanh cả hai phía, là lưới chống hồi quy chứ chưa chứng minh được tính năng mới. Cần viết lại để khẳng định hành vi mới hoặc xác nhận đây là regression-guard có chủ ý.

Baseline khong do
- bash _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh E1: bo qua baseline: tep _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 701f309adb288e0562fa2baec23ec35cd247cca0 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh E2: bo qua baseline: tep _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 701f309adb288e0562fa2baec23ec35cd247cca0 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh E3: bo qua baseline: tep _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 701f309adb288e0562fa2baec23ec35cd247cca0 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh E4: bo qua baseline: tep _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 701f309adb288e0562fa2baec23ec35cd247cca0 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh E5: bo qua baseline: tep _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 701f309adb288e0562fa2baec23ec35cd247cca0 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh E6: bo qua baseline: tep _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 701f309adb288e0562fa2baec23ec35cd247cca0 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh E7: bo qua baseline: tep _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 701f309adb288e0562fa2baec23ec35cd247cca0 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh E8: bo qua baseline: tep _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 701f309adb288e0562fa2baec23ec35cd247cca0 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh E9: bo qua baseline: tep _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 701f309adb288e0562fa2baec23ec35cd247cca0 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — mọi eval nhiều lượt đều đồng nhất (mọi eval chạy 1 lượt, xác định).

## Iterations

Round 4: E12 failed — bài gui-link «trạng thái · bảng hàng» ở 1024 không tìm thấy hộp chọn «Chọn căn 1101» sau khi chọn hai căn (tests/e2e/gui-link.spec.ts:235). Returned to implementation. Lịch sử các round 1-3 không có trong dữ liệu round này.
