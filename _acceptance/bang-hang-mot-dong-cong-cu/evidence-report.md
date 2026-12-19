---
schema_version: 2
feature_slug: bang-hang-mot-dong-cong-cu
verdict: BLOCKED
failed_evals: []
reason: "ui-check:E10 không chạy được: các khung ảnh mà bài đo bảo mở không có trên đĩa. Thư mục _acceptance/bang-hang-mot-dong-cong-cu/evidence/ chỉ có design-pass/ và reui/; không có evidence/sau/ hay evidence/truoc/, và không có khung nào trong tám khung đã nêu (1440.png, 1024.png, 1440-trang-thai-mo.png, 1440-hien-thi-mo.png, 1440-dang-ban.png, 360.png, 360-trang-thai-mo.png, 1440-toi.png). Tìm 1440-toi.png trong cả worktree (trừ node_modules) không ra gì. Không có gì nghe ở http://127.0.0.1:3470 (curl trả 000, lsof không thấy tiến trình nghe cổng 3470). Người kiểm không tự dựng máy chủ rồi chụp lại vì làm vậy là thay cho bằng chứng mà bài đo bảo mở, không còn là cùng một phép kiểm. Thư mục design-pass/ có khung sau-/truoc- nhưng tên khác và không có khung nền tối hay khung kiểu 1440-dang-ban dưới tên đòi hỏi, nên không dùng thay. Nhiều khả năng các khung do một lệnh máy khác của kho sinh ra và lệnh đó chưa chạy."
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 5ae7a27a2165ee8a4dd05d266d27e6bf3220e3e9
human_signoff:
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
| E10 | AC-1 | ui-check | BLOCKED |
| E11 | AC-1 | script | PASS |
| E12 | AC-10 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-bang-hang-mot-dong-cong-cu-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-mot-dong-cong-cu/rang/chay.sh
  verified_at: 2026-12-19T07:50:09Z
  output: |
    đạt: E1 một dòng (1024, 1440; ngắn nhất, rộng nhất, có ngăn hồ sơ) và chiều đỏ

- eval: E2
  run_id: minted-bang-hang-mot-dong-cong-cu-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-mot-dong-cong-cu/rang/chay.sh
  verified_at: 2026-12-19T07:50:09Z
  output: |
    đạt: E2 danh sách và số ở 1440, chiều đỏ

- eval: E3
  run_id: minted-bang-hang-mot-dong-cong-cu-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-mot-dong-cong-cu/rang/chay.sh
  verified_at: 2026-12-19T07:50:09Z
  output: |
    đạt: E3 chọn bằng nút giữ nơi, lọc, sắp; chiều đỏ

- eval: E4
  run_id: minted-bang-hang-mot-dong-cong-cu-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-mot-dong-cong-cu/rang/chay.sh
  verified_at: 2026-12-19T07:50:09Z
  output: |
    đạt: E4 đường dẫn: lần vẽ đầu, trang sống, tải lại; chiều đỏ

- eval: E5
  run_id: minted-bang-hang-mot-dong-cong-cu-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-mot-dong-cong-cu/rang/chay.sh
  verified_at: 2026-12-19T07:50:09Z
  output: |
    đạt: E5 dải Đang lọc và Xoá tất cả; chiều đỏ

- eval: E6
  run_id: minted-bang-hang-mot-dong-cong-cu-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-mot-dong-cong-cu/rang/chay.sh
  verified_at: 2026-12-19T07:50:09Z
  output: |
    đạt: E6 bài cũ của bảng dùng tay như sheet, bước bấm qua menu

- eval: E7
  run_id: minted-bang-hang-mot-dong-cong-cu-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-mot-dong-cong-cu/rang/chay.sh
  verified_at: 2026-12-19T07:50:09Z
  output: |
    đạt: E7 đổi tên, xoá góc nhìn (bài cũ của hàng 2c)

- eval: E8
  run_id: minted-bang-hang-mot-dong-cong-cu-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-mot-dong-cong-cu/rang/chay.sh
  verified_at: 2026-12-19T07:50:09Z
  output: |
    đạt: E8 đường kẻ trên bảng, không thêm chiều cao; chiều đỏ

- eval: E9
  run_id: minted-bang-hang-mot-dong-cong-cu-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-mot-dong-cong-cu/rang/chay.sh
  verified_at: 2026-12-19T07:50:09Z
  output: |
    đạt: E9 điện thoại và bàn phím; chiều đỏ

- eval: E10
  run_id: minted-bang-hang-mot-dong-cong-cu-E10-r1
  status: BLOCKED (không chạy được, không có khung ảnh để mở)
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-19T07:50:09Z
  network_observed: n-a (driver)
  output: |
    Thư mục evidence/sau/ và evidence/truoc/ không có; tám khung đã nêu không có.
    Máy chủ http://127.0.0.1:3470 không nghe (curl trả 000).
    Không chụp, không lưu khung nào; không ghi gì dưới _acceptance/.
    Chưa có ảnh nào được mở nên không có phần observed.

- eval: E11
  run_id: minted-bang-hang-mot-dong-cong-cu-E11-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-19T07:50:09Z
  output: |
    7 tệp giao diện ngoài bản đồ

- eval: E12
  run_id: minted-bang-hang-mot-dong-cong-cu-E12-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-mot-dong-cong-cu/rang/chay.sh
  verified_at: 2026-12-19T07:50:09Z
  output: |
    đạt: E12 quét họ — 0 tệp đọc tên cũ, 0 dòng bấm nút cũ theo tên, không bài nào bớt phép so, ngưỡng chiều cao giữ

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-bang-hang-mot-dong-cong-cu-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-19T07:50:09Z

- cmd: npm run build
  run_id: minted-bang-hang-mot-dong-cong-cu-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-19T07:50:09Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-bang-hang-mot-dong-cong-cu-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-19T07:50:09Z

## Known limits

## Ngoài hợp đồng

## Analyst

Bài không phân biệt (xanh ở cả bản đang kiểm lẫn bản gốc):
- E11 (`R="${CLAUDE_PLUGIN_ROOT:-$(node tools/kit-root.mjs)}" && node "$R/scripts/design-floor-khuon.mjs" --kiem --root .`): xanh trên cả hai phía, nên chỉ chứng minh khung chấm khuôn, không chứng minh tính năng. Xác nhận hoặc viết lại thành bài khẳng định hành vi mới.

Baseline không đo:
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

none — mọi bài chạy nhiều lần đều đồng nhất (mọi bài chỉ chạy một lần, xác định)

## Iterations

Round 1: E10 BLOCKED — không có khung ảnh evidence/sau/ và evidence/truoc/, máy chủ cổng 3470 không chạy; cần chạy lệnh máy sinh các khung rồi chạy lại E10. Các bài E1 đến E9, E11, E12 và ba lệnh suite xanh.
