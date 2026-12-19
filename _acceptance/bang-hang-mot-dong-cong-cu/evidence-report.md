---
schema_version: 2
feature_slug: bang-hang-mot-dong-cong-cu
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 36752808d50c9311c307f9654e9c6654b41c731c
human_signoff: Manh Phan 2026-12-19
---

# Evidence Report: bang-hang-mot-dong-cong-cu

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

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
| E10 | AC-1 | ui-check | PASS (mang từ vòng 1) |
| E11 | AC-1 | script | PASS (mang từ vòng 1) |
| E12 | AC-10 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-bang-hang-mot-dong-cong-cu-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-mot-dong-cong-cu/rang/chay.sh
  verified_at: 2026-12-19T10:10:17Z
  output: |
    đạt: E1 một dòng (1024, 1440; ngắn nhất, rộng nhất, có ngăn hồ sơ) và chiều đỏ

- eval: E2
  run_id: minted-bang-hang-mot-dong-cong-cu-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-mot-dong-cong-cu/rang/chay.sh
  verified_at: 2026-12-19T10:10:17Z
  output: |
    đạt: E2 danh sách và số ở 1440, chiều đỏ

- eval: E3
  run_id: minted-bang-hang-mot-dong-cong-cu-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-mot-dong-cong-cu/rang/chay.sh
  verified_at: 2026-12-19T10:10:17Z
  output: |
    đạt: E3 chọn bằng nút giữ nơi, lọc, sắp; chiều đỏ

- eval: E4
  run_id: minted-bang-hang-mot-dong-cong-cu-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-mot-dong-cong-cu/rang/chay.sh
  verified_at: 2026-12-19T10:10:17Z
  output: |
    đạt: E4 đường dẫn: lần vẽ đầu, trang sống, tải lại; chiều đỏ

- eval: E5
  run_id: minted-bang-hang-mot-dong-cong-cu-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-mot-dong-cong-cu/rang/chay.sh
  verified_at: 2026-12-19T10:10:17Z
  output: |
    đạt: E5 dải Đang lọc và Xoá tất cả; chiều đỏ

- eval: E6
  run_id: minted-bang-hang-mot-dong-cong-cu-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-mot-dong-cong-cu/rang/chay.sh
  verified_at: 2026-12-19T10:10:17Z
  output: |
    đạt: E6 bài cũ của bảng dùng tay như sheet, bước bấm qua menu

- eval: E7
  run_id: minted-bang-hang-mot-dong-cong-cu-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-mot-dong-cong-cu/rang/chay.sh
  verified_at: 2026-12-19T10:10:17Z
  output: |
    đạt: E7 đổi tên, xoá góc nhìn (bài cũ của hàng 2c)

- eval: E8
  run_id: minted-bang-hang-mot-dong-cong-cu-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-mot-dong-cong-cu/rang/chay.sh
  verified_at: 2026-12-19T10:10:17Z
  output: |
    đạt: E8 đường kẻ trên bảng, không thêm chiều cao; chiều đỏ

- eval: E9
  run_id: minted-bang-hang-mot-dong-cong-cu-E9-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-mot-dong-cong-cu/rang/chay.sh
  verified_at: 2026-12-19T10:10:17Z
  output: |
    đạt: E9 điện thoại và bàn phím; chiều đỏ

- eval: E10
  run_id: 20261219091946
  exit_code: 0
  verifier: config:executors.ui-check
  verified_at: 2026-12-19T09:19:46Z
  carried_from_round: 1
  # carry-forward tu round 1 — delta khong cham paths cua eval
  screenshot: /Users/manhphan/dev/onehub-inventory/.claude/worktrees/infallible-panini-26dc4c/.acceptance-runs/bang-hang-mot-dong-cong-cu/s4-ui/20261219091946/E10-step1.png
  observed: |
    I opened every frame with Read.
    - step1 (sau 1440, light): one toolbar row. «Trạng thái ▾» is on the left. The right side has «Góc nhìn | Hiển thị» in one bordered group, then the expand button. There is no strip of seven status buttons. The header has a top rule and the footer reads «60 dòng».
    - step2 (sau 1024): the left side is «Trạng thái ▾». The right side is icon-only (layers + sliders) plus expand, all on one line with no wrapping.
    - step3 (status list): «Mọi trạng thái 60 ✓, Chưa đủ để rao 8, Đang bán 24, Đang giao dịch 7, Đã bán 7, Tạm ngừng 7, Ngừng hẳn 7». The counts are right-aligned in one column.
    - step4 («Hiển thị» menu): «Nhóm theo Toà» first, a divider, then «Hiện cột» with a check list of columns. «Điều kiện phí» has no check.
    - step5 (filtered): the button reads «Đang bán ▾» on a pale blue background. The rows are all «Đang bán» and the footer reads «24 / 60 dòng».
    - step6 (sau 360): the top has the header and search. «Trạng thái ▾» is on the toolbar, followed by «60 dòng», «Lọc» and two icons. The card list is shown.
    - step7 (360 list): the dropdown shows the statuses with right-aligned counts.
    - step8 (dark 1440): the same single-row toolbar. Text, badges and the group border are readable on the dark background.
    - step9 (truoc 1440): a separate row of seven tab chips (Tất cả hàng … Ngừng hẳn). Below it a second row has «Nhóm theo Toà» and «Cột» as two buttons, then «Góc nhìn» and the expand button.
    - step10 (truoc 1024): the strip is cut off at «Ngừ…». The second row has the two buttons plus icons.
    - step11 (truoc 360): the chip strip is cut off at «Đan…».
    - step12 (reference jpg): «Trước» has the strip and two buttons. «Sau» has «Trạng thái ▾» and the icon group, matching the Sau frames.
    The Sau frames match the expected result.
  network_observed: n-a (driver)

- eval: E11
  run_id: minted-bang-hang-mot-dong-cong-cu-E11-r1
  exit_code: 0
  verifier: config:executors.design.khuon
  verified_at: 2026-12-19T09:19:46Z
  carried_from_round: 1
  # carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E12
  run_id: minted-bang-hang-mot-dong-cong-cu-E12-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-mot-dong-cong-cu/rang/chay.sh
  verified_at: 2026-12-19T10:10:17Z
  output: |
    đạt: E12 quét họ — 0 tệp đọc tên cũ, 0 dòng bấm nút cũ theo tên, 0 dòng gọi «Tất cả hàng» ngoài cột trái, không bài nào bớt phép so, ngưỡng chiều cao giữ

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-bang-hang-mot-dong-cong-cu-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-19T10:10:17Z

- cmd: npm run build
  run_id: minted-bang-hang-mot-dong-cong-cu-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-19T10:10:17Z

- cmd: DATABASE_URL= make e2e
  run_id: b3ry1kulb
  exit_code: 0
  verified_at: 2026-12-19T10:10:17Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — moi eval feature deu red tren baseline (co phan biet)

Ghi chú: baseline của mọi eval feature đều n-a (eval mới), nên không có eval nào được chứng minh là không-phân-biệt.

Baseline khong do:
- bash _acceptance/bang-hang-mot-dong-cong-cu/rang/chay.sh E1: bo qua baseline: tep _acceptance/bang-hang-mot-dong-cong-cu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9b0ef1a95d9ecd28a87d7c78d07e6295a524bae3 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-mot-dong-cong-cu/rang/chay.sh E2: bo qua baseline: tep _acceptance/bang-hang-mot-dong-cong-cu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9b0ef1a95d9ecd28a87d7c78d07e6295a524bae3 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-mot-dong-cong-cu/rang/chay.sh E3: bo qua baseline: tep _acceptance/bang-hang-mot-dong-cong-cu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9b0ef1a95d9ecd28a87d7c78d07e6295a524bae3 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-mot-dong-cong-cu/rang/chay.sh E4: bo qua baseline: tep _acceptance/bang-hang-mot-dong-cong-cu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9b0ef1a95d9ecd28a87d7c78d07e6295a524bae3 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-mot-dong-cong-cu/rang/chay.sh E5: bo qua baseline: tep _acceptance/bang-hang-mot-dong-cong-cu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9b0ef1a95d9ecd28a87d7c78d07e6295a524bae3 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-mot-dong-cong-cu/rang/chay.sh E6: bo qua baseline: tep _acceptance/bang-hang-mot-dong-cong-cu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9b0ef1a95d9ecd28a87d7c78d07e6295a524bae3 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-mot-dong-cong-cu/rang/chay.sh E7: bo qua baseline: tep _acceptance/bang-hang-mot-dong-cong-cu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9b0ef1a95d9ecd28a87d7c78d07e6295a524bae3 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-mot-dong-cong-cu/rang/chay.sh E8: bo qua baseline: tep _acceptance/bang-hang-mot-dong-cong-cu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9b0ef1a95d9ecd28a87d7c78d07e6295a524bae3 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-mot-dong-cong-cu/rang/chay.sh E9: bo qua baseline: tep _acceptance/bang-hang-mot-dong-cong-cu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9b0ef1a95d9ecd28a87d7c78d07e6295a524bae3 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-mot-dong-cong-cu/rang/chay.sh E12: bo qua baseline: tep _acceptance/bang-hang-mot-dong-cong-cu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9b0ef1a95d9ecd28a87d7c78d07e6295a524bae3 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E10 và E11 chạy lượt gốc (nay carry-forward sang round 2).
Round 2: E1–E9, E12 và ba lệnh suite chạy lại, tất cả đạt; E10, E11 carry-forward vì delta không chạm paths của chúng. Verdict PASS.
