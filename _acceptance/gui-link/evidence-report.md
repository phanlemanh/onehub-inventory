---
schema_version: 2
feature_slug: gui-link
verdict: REJECT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 7af28842c5247cfa5d4a19c1b954198ab56e9466
human_signoff:
---

# Evidence Report: gui-link

Vòng 1. Mọi eval của hợp đồng (E1 đến E11) đều xanh, nhưng lệnh suite `DATABASE_URL= make e2e` không gắn eval nào đã đỏ (11 bài e2e đỏ), nên verdict tổng là REJECT.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-4 | test | PASS |
| E5 | AC-5 | test | PASS |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | ui-check | PASS |
| E8 | AC-8 | script | PASS |
| E9 | AC-9 | test | PASS |
| E10 | AC-10 | test | PASS |
| E11 | AC-7 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-gui-link-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gui-link/rang/chay.sh
  verified_at: 2026-12-08T11:46:57Z
  output: |
    2 passed (26.8s)

- eval: E2
  run_id: minted-gui-link-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gui-link/rang/chay.sh
  verified_at: 2026-12-08T11:46:57Z
  output: |
    1 passed (11.2s)

- eval: E3
  run_id: minted-gui-link-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gui-link/rang/chay.sh
  verified_at: 2026-12-08T11:46:57Z
  output: |
    1 passed (15.0s)

- eval: E4
  run_id: minted-gui-link-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gui-link/rang/chay.sh
  verified_at: 2026-12-08T11:46:57Z
  output: |
    1 passed (24.0s)

- eval: E5
  run_id: minted-gui-link-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gui-link/rang/chay.sh
  verified_at: 2026-12-08T11:46:57Z
  output: |
    1 passed (29.3s)

- eval: E6
  run_id: minted-gui-link-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gui-link/rang/chay.sh
  verified_at: 2026-12-08T11:46:57Z
  output: |
    cach-ly: 54 ca đạt, vai quy_hang_app, nối bằng quy_hang_login

- eval: E7
  run_id: minted-gui-link-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gui-link/rang/chay.sh
  verified_at: 2026-12-08T11:46:57Z
  screenshot: evidence/E7-step1-e7-inventory-none-360.png
  observed: |
    none-1440: # column shows numbers 1..16, no checkboxes, no selection strip. hover-1440: only row 2 (1101) shows a checkbox in place of the number, others still numbers. not-sendable-1440: header checkbox, strip «3 căn đã chọn · 1 căn không gửi được», blue button «Gửi cho khách (2)» and «Bỏ chọn»; all rows show checkboxes, 0703 and 0704 checked. limit-1440 and limit-360: strip «31 căn đã chọn», red text «Một link tối đa 30 căn — bỏ bớt 1 căn.», «Gửi cho khách (31)» button is faded/disabled. selecting-360: card list with select box at each card's top-left over the S1.0x thumbnail, strip «2 căn đã chọn» + «Gửi cho khách (2)» + «Bỏ chọn» sitting above the bottom nav (Hôm nay/Bảng hàng/Đã gửi/Tài khoản), not overlapping it. send-creating-360: panel «Gửi cho khách · 2 căn», fields disabled, button «Đang tạo link…». send-create-error-1440: message «Chưa tạo được link. Kiểm tra mạng rồi bấm «Tạo link» lần nữa.» with button «Tạo link». send-created-1440: «Link cho khách» with URL + copy icon, «Gửi cho ai» [Tên], «Căn sẽ gửi (2)», note «0704 không gửi được vì chưa sẵn sàng bán.», «Lời nhắn», button «Gửi». send-copied-360: «Đã chép tin và link — dán vào Zalo để gửi.» send-cancelled-1440: link shown, button «Gửi lại». inventory-sent-360: toast «Đã gửi 2 căn cho [Tên]» with «Xem ở Đã gửi» above/near bottom bar, checkboxes cleared. sent-denied-360: «Bạn chưa có quyền xem vùng này» (Quản trị sàn role), no row selection boxes. sent-empty-1440: «Chưa có dữ liệu ở đây — Bạn chưa gửi link nào cho khách.» with «Gửi căn», no selection column. All match Expected text and states; I did not open every one of the 52 files (e.g. 414/1024, hover/axe pixel checks, 44px hit area, keyboard Shift+Space, cell-click rule rely on the passing Playwright assertions).
  network_observed: n-a (driver)
  output: |
    bash _acceptance/gui-link/rang/chay.sh E7 chạy xong, nhật ký .acceptance-runs/gui-link/s4-ui/20261208114657/E7-run.log. Bài «trạng thái» tests/e2e 4/4 ở 360/414/1024/1440; tests/e2e (Inventory, sàn mẫu) 4/4; tests/e2e-db (Inventory trên DB) 4/4. Chưa chạy riêng chiều đỏ (31 căn / chọn dòng mặc định bật).

- eval: E8
  run_id: minted-gui-link-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gui-link/rang/chay.sh
  verified_at: 2026-12-08T11:46:57Z
  output: |
    2 passed (38.7s)

- eval: E9
  run_id: minted-gui-link-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gui-link/rang/chay.sh
  verified_at: 2026-12-08T11:46:57Z
  output: |
    (không có dòng tóm tắt; lệnh kết thúc sạch)

- eval: E10
  run_id: minted-gui-link-E10-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gui-link/rang/chay.sh
  verified_at: 2026-12-08T11:46:57Z
  output: |
    (không có dòng tóm tắt; lệnh kết thúc sạch)

- eval: E11
  run_id: minted-gui-link-E11-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-08T11:46:57Z
  output: |
    17 tệp giao diện ngoài bản đồ

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-gui-link-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-08T11:46:57Z

- cmd: npm run build
  run_id: minted-gui-link-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-08T11:46:57Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-gui-link-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 2
  verified_at: 2026-12-08T11:46:57Z

## Known limits

## Ngoài hợp đồng

## Analyst

Lệnh fail không gắn eval: `DATABASE_URL= make e2e` thoát với mã 2. Playwright báo 11 bài đỏ, 2128 bài bỏ qua, 2157 bài đạt (24.7 phút). Bài đỏ:

- [360] tests/e2e/sua-tren-o.spec.ts:235 sua-tren-o › dien-thoai-khong-sua
- [360] tests/e2e/the-dien-thoai.spec.ts:58 nguong (E2) › 360, 414 và 767 shows cards (3 bài)
- [360] tests/e2e/the-dien-thoai.spec.ts:196 vai (E9) › TeamLead, ListAgent và BuyerAgent reads cards and edits nothing on them (3 bài)
- [360] tests/e2e/the-dien-thoai.spec.ts:231 tiep-can (E9): names, size, Tab order and Enter
- [414] tests/e2e/sua-tren-o.spec.ts:235 sua-tren-o › dien-thoai-khong-sua
- [1440] tests/e2e/ghim-ngan.spec.ts:600 E8 · accessibility and Esc › scans pinned (light)
- [1440] tests/e2e/ho-so-du-thong-tin.spec.ts:340 E9 · the full record passes the accessibility scan › eight scans (đỏ ở phép quét trợ năng của hồ sơ, dòng 353, lượt «newest»)

Eval không phân biệt (xanh cả trên HEAD lẫn baseline, chứng minh khung chứ không chứng minh tính năng): E11 (lệnh chấm khuôn design-floor-khuon). Nên viết lại để khẳng định hành vi mới, hoặc xác nhận đây là regression-guard có chủ ý.

Baseline khong do:

- bash _acceptance/gui-link/rang/chay.sh E1: bo qua baseline: tep _acceptance/gui-link/rang/chay.sh co o cay dang kiem nhung chua co o merge-base bf066f8c4331f86ea48173759729765d1ecad995 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/gui-link/rang/chay.sh E2: bo qua baseline: tep _acceptance/gui-link/rang/chay.sh co o cay dang kiem nhung chua co o merge-base bf066f8c4331f86ea48173759729765d1ecad995 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/gui-link/rang/chay.sh E3: bo qua baseline: tep _acceptance/gui-link/rang/chay.sh co o cay dang kiem nhung chua co o merge-base bf066f8c4331f86ea48173759729765d1ecad995 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/gui-link/rang/chay.sh E4: bo qua baseline: tep _acceptance/gui-link/rang/chay.sh co o cay dang kiem nhung chua co o merge-base bf066f8c4331f86ea48173759729765d1ecad995 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/gui-link/rang/chay.sh E5: bo qua baseline: tep _acceptance/gui-link/rang/chay.sh co o cay dang kiem nhung chua co o merge-base bf066f8c4331f86ea48173759729765d1ecad995 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/gui-link/rang/chay.sh E6: bo qua baseline: tep _acceptance/gui-link/rang/chay.sh co o cay dang kiem nhung chua co o merge-base bf066f8c4331f86ea48173759729765d1ecad995 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/gui-link/rang/chay.sh E8: bo qua baseline: tep _acceptance/gui-link/rang/chay.sh co o cay dang kiem nhung chua co o merge-base bf066f8c4331f86ea48173759729765d1ecad995 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/gui-link/rang/chay.sh E9: bo qua baseline: tep _acceptance/gui-link/rang/chay.sh co o cay dang kiem nhung chua co o merge-base bf066f8c4331f86ea48173759729765d1ecad995 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/gui-link/rang/chay.sh E10: bo qua baseline: tep _acceptance/gui-link/rang/chay.sh co o cay dang kiem nhung chua co o merge-base bf066f8c4331f86ea48173759729765d1ecad995 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: mọi eval E1 đến E11 xanh; lệnh suite `DATABASE_URL= make e2e` (không gắn eval) đỏ 11 bài e2e. Trả về cho khâu cài đặt.
