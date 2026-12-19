---
schema_version: 2
feature_slug: bang-hang-mot-dong-cong-cu
verdict: REJECT
failed_evals: []
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: e7d9e1c2cdf8d38df3505228b98c627fe9134084
human_signoff:
---

# Evidence Report: bang-hang-mot-dong-cong-cu

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

Round 1. Mọi bộ đo của máy đều xanh, nhưng vòng bị từ chối vì review tìm ra một lỗi mức cao nằm trong hợp đồng (AC-10): phép kiểm E12 về ngưỡng chiều cao đọc chữ của thông báo trong bài thử chứ không đọc ngưỡng thật. Chi tiết ở `review-findings.md`.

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
| E10 | AC-1 | ui-check | PASS |
| E11 | AC-1 | script | PASS |
| E12 | AC-10 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-bang-hang-mot-dong-cong-cu-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-mot-dong-cong-cu/rang/chay.sh
  verified_at: 2026-12-19T09:19:46Z
  output: |
    đạt: E1 một dòng (1024, 1440; ngắn nhất, rộng nhất, có ngăn hồ sơ) và chiều đỏ

- eval: E2
  run_id: minted-bang-hang-mot-dong-cong-cu-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-mot-dong-cong-cu/rang/chay.sh
  verified_at: 2026-12-19T09:19:46Z
  output: |
    đạt: E2 danh sách và số ở 1440, chiều đỏ

- eval: E3
  run_id: minted-bang-hang-mot-dong-cong-cu-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-mot-dong-cong-cu/rang/chay.sh
  verified_at: 2026-12-19T09:19:46Z
  output: |
    đạt: E3 chọn bằng nút giữ nơi, lọc, sắp; chiều đỏ

- eval: E4
  run_id: minted-bang-hang-mot-dong-cong-cu-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-mot-dong-cong-cu/rang/chay.sh
  verified_at: 2026-12-19T09:19:46Z
  output: |
    đạt: E4 đường dẫn: lần vẽ đầu, trang sống, tải lại; chiều đỏ

- eval: E5
  run_id: minted-bang-hang-mot-dong-cong-cu-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-mot-dong-cong-cu/rang/chay.sh
  verified_at: 2026-12-19T09:19:46Z
  output: |
    đạt: E5 dải Đang lọc và Xoá tất cả; chiều đỏ

- eval: E6
  run_id: minted-bang-hang-mot-dong-cong-cu-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-mot-dong-cong-cu/rang/chay.sh
  verified_at: 2026-12-19T09:19:46Z
  output: |
    đạt: E6 bài cũ của bảng dùng tay như sheet, bước bấm qua menu

- eval: E7
  run_id: minted-bang-hang-mot-dong-cong-cu-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-mot-dong-cong-cu/rang/chay.sh
  verified_at: 2026-12-19T09:19:46Z
  output: |
    đạt: E7 đổi tên, xoá góc nhìn (bài cũ của hàng 2c)

- eval: E8
  run_id: minted-bang-hang-mot-dong-cong-cu-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-mot-dong-cong-cu/rang/chay.sh
  verified_at: 2026-12-19T09:19:46Z
  output: |
    đạt: E8 đường kẻ trên bảng, không thêm chiều cao; chiều đỏ

- eval: E9
  run_id: minted-bang-hang-mot-dong-cong-cu-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-mot-dong-cong-cu/rang/chay.sh
  verified_at: 2026-12-19T09:19:46Z
  output: |
    đạt: E9 điện thoại và bàn phím; chiều đỏ

- eval: E10
  run_id: 20261219091946
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-19T09:19:46Z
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
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-19T09:19:46Z
  output: |
    7 tệp giao diện ngoài bản đồ

- eval: E12
  run_id: minted-bang-hang-mot-dong-cong-cu-E12-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-mot-dong-cong-cu/rang/chay.sh
  verified_at: 2026-12-19T09:19:46Z
  output: |
    đạt: E12 quét họ — 0 tệp đọc tên cũ, 0 dòng bấm nút cũ theo tên, 0 dòng gọi «Tất cả hàng» ngoài cột trái, không bài nào bớt phép so, ngưỡng chiều cao giữ

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-bang-hang-mot-dong-cong-cu-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-19T09:19:46Z

- cmd: npm run build
  run_id: minted-bang-hang-mot-dong-cong-cu-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-19T09:19:46Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-bang-hang-mot-dong-cong-cu-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-19T09:19:46Z

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 1 — baseline khong do lai round nay

Baseline khong do: moi eval (E1 den E12) ghi baseline n-a vi evals.yaml khong doi tu lan baseline cuoi.

Eval khong-phan-biet (pass tren ca HEAD lan baseline, chung minh harness chu khong phai feature):
- E11 (`design-floor-khuon.mjs --kiem`): buoc cham khuon chi bao so tep giao dien ngoai ban do, khong assert hanh vi moi cua feature. Nen viet lai de assert hanh vi moi, hoac xac nhan day la regression-guard co chu y.

Luu y them tu review (khong doi ket qua may): E12 xanh nhung phep kiem ngưỡng chiều cao đọc chữ trong thông báo của bài thử, không đọc ngưỡng thật; xem finding AC-10 trong `review-findings.md`.

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: mọi eval máy đều xanh; verdict REJECT vì review có một finding mức cao trong hợp đồng (AC-10, phép kiểm E12 không bắt được việc nới ngưỡng chiều cao thật, và vòng kiểm tệp e2e-db chạy trên danh sách rỗng). Returned to implementation.
