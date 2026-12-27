---
schema_version: 2
feature_slug: go-chu-khong-chon-nham
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 54283187dbcafdab158b658b0cf4c0097405d03b
human_signoff: Phan Le Manh 2026-12-26
---

# Evidence Report: go-chu-khong-chon-nham

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-1 | test | PASS |
| E3 | AC-1 | test | PASS |
| E4 | AC-1 | test | PASS |
| E5 | AC-7 | test | PASS |
| E6 | AC-1 | ui-check | PASS |
| E7 | AC-7 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-go-chu-khong-chon-nham-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/go-chu-khong-chon-nham/rang/chay.sh
  verified_at: 2026-12-26T02:20:56Z
  output: |
    $ bash _acceptance/go-chu-khong-chon-nham/rang/chay.sh don-vi
    __EXIT=0

- eval: E2
  run_id: r1-l2-1-20261226022056
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/go-chu-khong-chon-nham/rang/chay.sh
  verified_at: 2026-12-26T02:20:56Z
  output: |
    $ bash _acceptance/go-chu-khong-chon-nham/rang/chay.sh pha
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E3
  run_id: minted-go-chu-khong-chon-nham-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/go-chu-khong-chon-nham/rang/chay.sh
  verified_at: 2026-12-26T02:20:56Z
  output: |
    $ bash _acceptance/go-chu-khong-chon-nham/rang/chay.sh trinh-duyet
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E4
  run_id: minted-go-chu-khong-chon-nham-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/go-chu-khong-chon-nham/rang/chay.sh
  verified_at: 2026-12-26T02:20:56Z
  output: |
    $ bash _acceptance/go-chu-khong-chon-nham/rang/chay.sh co-so-du-lieu
    __EXIT=0

- eval: E5
  run_id: minted-go-chu-khong-chon-nham-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/go-chu-khong-chon-nham/rang/chay.sh
  verified_at: 2026-12-26T02:20:56Z
  output: |
    $ bash _acceptance/go-chu-khong-chon-nham/rang/chay.sh bai-cu
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E6
  run_id: 20261226022056
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-26T02:20:56Z
  screenshot: evidence/E6-step1.png
  observed: |
    Đã mở cả bốn frame bằng Read (bản gốc trong evidence/, chép nguyên sang E6-step1..4).

    E6-step1 (e6-status-da-go): lưới Bảng hàng, hàng 2 là căn 1101. Danh sách của ô Trạng thái đang mở ngay tại ô, có 4 dòng: «Đang giao dịch», «Đã bán», «Tạm ngừng», «Ngừng hẳn». Dòng đầu «Đang giao dịch» có viền xanh của bàn phím. Danh sách che ô 1101 nên giá trị cũ không nhìn thấy ở ảnh này. Góc dưới phải chỉ có chân lưới «1 ô đã chọn · Ctrl+C để chép», không có thông báo đổi giá trị.

    E6-step2 (e6-status-da-dong): danh sách đã đóng. Ô Trạng thái của 1101 ghi «Đang bán», ô còn khung chọn và biểu tượng bút. Không có toast ở góc nào.

    E6-step3 (e6-direction-da-go): danh sách của ô Hướng ở hàng 1101 đang mở, có 9 dòng: Bắc, Nam, Đông, Tây, Đông Bắc, Đông Nam, Tây Bắc, Tây Nam, «Theo danh mục». Dòng đầu «Bắc» có viền bàn phím. Không có thông báo.

    E6-step4 (e6-direction-da-dong): danh sách đã đóng. Ô Hướng của 1101 ghi «Đông Nam», còn khung chọn và biểu tượng bút. Không có toast.

    Đối chiếu Expected: danh sách ở hai ảnh «da-go» còn mở với đủ dòng và dòng đầu có viền; hai ảnh «da-dong» đóng, giá trị vẫn «Đang bán» và «Đông Nam»; không ảnh nào hiện thông báo đã đổi giá trị. Khớp.
  network_observed: n-a (driver)
  output: |
    Frame đã lưu trong /Users/manh-macmini/dev/onehub-inventory/.claude/worktrees/go-chu/_acceptance/go-chu-khong-chon-nham/evidence/: E6-step1.png (status da-go), E6-step2.png (status da-dong), E6-step3.png (direction da-go), E6-step4.png (direction da-dong). Đây là bản chép của bốn ảnh có sẵn, không chụp mới.

    Ghi chú về nguồn ảnh (không tính vào đạt hay trượt): bốn tệp có mtime 26/12 07:50:32 và được commit trong 1ecb228e8 (07:54:31), trước HEAD 3249272c7 (08:15:38). Từ 1ecb228e8 đến HEAD, src/ và playwright.config.ts không đổi; chỉ tests/e2e/go-chu-khong-chon-nham.spec.ts và rang/pha.mjs đổi, và phần đổi trong spec không chạm bước chụp ảnh. Vì vậy tôi không xác nhận được rằng ảnh được chụp đúng tại commit đang chấm, chỉ xác nhận mã giao diện giống nhau giữa commit chứa ảnh và HEAD. Network: không có traffic để đọc vì không dùng trình duyệt.

- eval: E7
  run_id: minted-go-chu-khong-chon-nham-E7-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-26T02:20:56Z
  output: |
    3 tệp giao diện ngoài bản đồ
    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-go-chu-khong-chon-nham-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-26T02:20:56Z

- cmd: npm run build
  run_id: minted-go-chu-khong-chon-nham-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-26T02:20:56Z

- cmd: DATABASE_URL= make e2e
  run_id: r1-l9-1-20261226022056
  exit_code: 0
  verified_at: 2026-12-26T02:20:56Z

## Known limits

## Ngoài hợp đồng

Năm mục chờ người quyết ở Cổng 2, chi tiết trong review-findings.md:

- Chú thích đầu bài e2e ghi «all five lists», trong khi hợp đồng và bài đơn vị là sáu danh sách
- Bấm ra ngoài khi «cách viết khác» đang lưu: lời từ chối của máy chủ bị nuốt, người dùng không biết lần ghi đã hỏng
- Ca «Enter takes the row it stands on, once» không xem dòng nào được lấy, cũng không đếm số lần
- Ca mũi tên so rỗng với rỗng ở ba trong sáu danh sách
- Ma trận Esc chỉ chạy năm trong sáu loại danh sách, bỏ ngăn trạng thái ở điện thoại

## Analyst

Eval không phân biệt (xanh trên cả HEAD lẫn baseline):

- E7: bước chấm khuôn xanh ở cả hai phía, nên nó chứng minh phần khung chấm hơn là tính năng. Cần xác nhận đây là chốt hồi quy có chủ ý, hoặc viết lại để khẳng định hành vi mới.

### Baseline khong do

- bash _acceptance/go-chu-khong-chon-nham/rang/chay.sh don-vi: bo qua baseline: tep _acceptance/go-chu-khong-chon-nham/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 1c612e7fe69b7161900b68aec120e667f2512819 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/go-chu-khong-chon-nham/rang/chay.sh pha: bo qua baseline: tep _acceptance/go-chu-khong-chon-nham/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 1c612e7fe69b7161900b68aec120e667f2512819 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/go-chu-khong-chon-nham/rang/chay.sh trinh-duyet: bo qua baseline: tep _acceptance/go-chu-khong-chon-nham/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 1c612e7fe69b7161900b68aec120e667f2512819 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/go-chu-khong-chon-nham/rang/chay.sh co-so-du-lieu: bo qua baseline: tep _acceptance/go-chu-khong-chon-nham/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 1c612e7fe69b7161900b68aec120e667f2512819 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/go-chu-khong-chon-nham/rang/chay.sh bai-cu: bo qua baseline: tep _acceptance/go-chu-khong-chon-nham/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 1c612e7fe69b7161900b68aec120e667f2512819 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: không eval nào trượt; năm finding ngoài hợp đồng chuyển người quyết ở Cổng 2.

### Re-pin lần 1 — 2026-12-26, do Merged with ZL-4 (18fae2ca4), which changes data-region.tsx and luoi.md
run_id: repin-20261226T123020Z-59225
sha: 54283187dbcafdab158b658b0cf4c0097405d03b · suites: 3 lệnh exit 0 · evals: 6/6 eval máy đạt kỳ vọng · ngoài làn máy: E6 · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · giữ theo phần đổi từ 3249272 (paths không giao phần đổi, không chạy lại): E1←minted-go-chu-khong-chon-nham-E1-r1, E5←minted-go-chu-khong-chon-nham-E5-r1 · chạy lại theo phần đổi: E2 (vùng bị chạm: src/components/candidate/data-region.tsx), E3 (vùng bị chạm: src/components/candidate/data-region.tsx), E4 (vùng bị chạm: src/components/candidate/data-region.tsx), E7 (lệnh mang biến shell — không biết lệnh đọc tệp nào)
