---
schema_version: 2
feature_slug: mo-khoa-gui-khong-trung-nut
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 7dc65ef6ec009203de6f2f72dd4c95eb6f7946f9
human_signoff: Phan Le Manh 2026-12-30
---

# Evidence Report: mo-khoa-gui-khong-trung-nut

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-3 | test | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-1 | test | PASS |
| E5 | AC-1 | ui-check | PASS |
| E7 | AC-4 | test | PASS |
| E8 | AC-5 | test | PASS |
| E9 | AC-6 | test | PASS |
| E6 | AC-4 | script | PASS |

Chín eval đã khai và ba lệnh suite đều đạt trên commit ghép `7dc65ef6e`. Đoạn đuôi output của E1, E2, E3, E4, E7, E8 và E9 không in số ca hay dòng tổng kết nêu trong `expected`, nên báo cáo dựa vào mã kết thúc cho các eval đó. Riêng `expected` của E9 đã cũ so với phép đo, xem mục «Ngoài hợp đồng».

## Evidence

- eval: E1
  run_id: minted-mo-khoa-gui-khong-trung-nut-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/mo-khoa-gui-khong-trung-nut/rang/chay.sh
  verified_at: 2026-12-29T12:33:44Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E2
  run_id: minted-mo-khoa-gui-khong-trung-nut-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/mo-khoa-gui-khong-trung-nut/rang/chay.sh
  verified_at: 2026-12-29T12:33:44Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E3
  run_id: minted-mo-khoa-gui-khong-trung-nut-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/mo-khoa-gui-khong-trung-nut/rang/chay.sh
  verified_at: 2026-12-29T12:33:44Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E4
  run_id: minted-mo-khoa-gui-khong-trung-nut-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/mo-khoa-gui-khong-trung-nut/rang/chay.sh
  verified_at: 2026-12-29T12:33:44Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E5
  run_id: minted-mo-khoa-gui-khong-trung-nut-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-29T12:33:44Z
  screenshot: evidence/E5-step1.png
  observed: |
    Đã mở cả 12 ảnh vừa chụp bằng Read. E5-stepN là bản sao giống từng byte (kiểm bằng cmp) của ảnh mang tên khổ.

    step1 (320x580 sáng, 1-khoa): câu lý do khoá «Số này vẫn ra đúng người... không lấy từ cuộc trò chuyện này.» đủ chữ; «Mở khoá gửi» đứng dưới câu, bên trái (khoảng x 24-121, y 381-407).
    step2 (320x580 sáng, 2-hop): hộp «Mở khoá gửi»; «Chưa chắc» viền, bên trái; «Đúng là họ nhắn» nền xanh đậm, bên phải, cùng hàng; cả hai một dòng, đủ chữ, trong hộp. Chỗ nút mở vừa đứng nay là «Chưa chắc».
    step3 (320x580 tối, 1-khoa): như step1, nền tối.
    step4 (320x580 tối, 2-hop): như step2, nền tối; «Đúng là họ nhắn» nổi hơn, không cắt, không xuống dòng.
    step5 (360x616 sáng, 1-khoa): câu lý do đủ; «Mở khoá gửi» bên trái dưới câu (x 25-120, y 417-443).
    step6 (360x616 sáng, 2-hop): «Chưa chắc» trái, «Đúng là họ nhắn» phải (x 185-327, y 389-420), đủ chữ, một dòng. Chỗ nút mở vừa đứng phần lớn là khoảng trống dưới hàng nút và ngoài hộp; mép trên của nó chạm đáy «Chưa chắc» vài px; «Đúng là họ nhắn» không chồm sang (hở ngang khoảng 65 px).
    step7 (360x616 tối, 1-khoa): như step5.
    step8 (360x616 tối, 2-hop): như step6.
    step9 (360x800 sáng, 1-khoa): có các tin trong khung, câu lý do đủ, «Mở khoá gửi» bên trái (y khoảng 600-628).
    step10 (360x800 sáng, 2-hop): «Chưa chắc» trái, «Đúng là họ nhắn» phải và nổi hơn, đủ chữ; chỗ nút mở vừa đứng là nền mờ trống dưới hộp.
    step11 (360x800 tối, 1-khoa): như step9.
    step12 (360x800 tối, 2-hop): như step10.

    Đối chiếu expected: câu đầu đúng ở cả sáu ảnh 2-hop; không chữ nút nào bị cắt hay xuống dòng; chỗ «Mở khoá gửi» vừa đứng không phải «Đúng là họ nhắn».

    Ghi thêm, ngoài câu hỏi về hai nút: ở các ảnh 1-khoa, dải thẻ căn phía trên bị mép phải màn hình cắt («S2 03.11 3,25 tỷ · Tạm n...»), trông như dải cuộn ngang.
  network_observed: n-a (driver)
  output: |
    E5-step11.png = 360x800-dark-1-khoa.png
    E5-step12.png = 360x800-dark-2-hop.png
    (cả 12 tên khổ gốc cũng nằm cùng thư mục)

- eval: E7
  run_id: minted-mo-khoa-gui-khong-trung-nut-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/mo-khoa-gui-khong-trung-nut/rang/chay.sh
  verified_at: 2026-12-29T12:33:44Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E8
  run_id: minted-mo-khoa-gui-khong-trung-nut-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/mo-khoa-gui-khong-trung-nut/rang/chay.sh
  verified_at: 2026-12-29T12:33:44Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E9
  run_id: minted-mo-khoa-gui-khong-trung-nut-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/mo-khoa-gui-khong-trung-nut/rang/chay.sh
  verified_at: 2026-12-29T12:33:44Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E6
  run_id: minted-mo-khoa-gui-khong-trung-nut-E6-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-29T12:33:44Z
  output: |
    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-mo-khoa-gui-khong-trung-nut-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-29T12:33:44Z

- cmd: npm run build
  run_id: minted-mo-khoa-gui-khong-trung-nut-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-29T12:33:44Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-mo-khoa-gui-khong-trung-nut-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-29T12:33:44Z

## Known limits

- Chữ phóng to 200 %: nút «Đúng là họ nhắn» tràn một phần khỏi hộp ở bề rộng 320, 360 và 393; nút vẫn không nằm ở chỗ «Mở khoá gửi».
- Bấm «Chưa chắc» rồi trong 0,6 giây bấm lại «Mở khoá gửi» ở gần cùng một chỗ thì phải bấm thêm lần nữa.
- Trên điện thoại, các hộp khác vẫn xếp hai nút chồng lên nhau, nên hộp này trông khác chúng.
- Chưa thử trên máy thật. Bề cao dưới 500 chỉ đo ở máy nằm ngang 640×360.
- Chưa có ca kiểm cho một hộp vừa đặt hai nút cạnh nhau vừa mở lại với chữ chưa lưu được; hiện chưa hộp nào dùng cả hai (sổ `d-20261229T122416Z-27`).
- Bài tự động của AC-3 về chỗ của «Đóng» chỉ chạy bốn khổ điện thoại, chữ thường (sổ `d-20261228T111203Z-24`).

## Ngoài hợp đồng

- Có 6 mục ngoài hợp đồng chờ người quyết, ghi ở review-findings.md. Hai mục trong đó cùng nói một chuyện: `expected` của E9 còn đòi «may-chu: 1 breaks», còn phép đo nay có hai bản phá và năm số cài sẵn.

## Analyst

Eval không phân biệt (đạt trên cả nhánh lẫn baseline):

- E6 (`R="${CLAUDE_PLUGIN_ROOT:-$(node tools/kit-root.mjs)}" && node "$R/scripts/design-floor-s4.mjs" --root .`): quét mã màu viết tay ở tệp giao diện hàng này chạm. Nó đạt cả trên mã cũ nên chỉ là chốt chống hồi quy, không chứng minh hành vi mới.

Baseline khong do:

- bash _acceptance/mo-khoa-gui-khong-trung-nut/rang/chay.sh E1: bo qua baseline: tep _acceptance/mo-khoa-gui-khong-trung-nut/rang/chay.sh co o cay dang kiem nhung chua co o merge-base acb29596fe75b1dfa120f8a72659b7a0c2e23998 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/mo-khoa-gui-khong-trung-nut/rang/chay.sh E2: bo qua baseline: tep _acceptance/mo-khoa-gui-khong-trung-nut/rang/chay.sh co o cay dang kiem nhung chua co o merge-base acb29596fe75b1dfa120f8a72659b7a0c2e23998 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/mo-khoa-gui-khong-trung-nut/rang/chay.sh E3: bo qua baseline: tep _acceptance/mo-khoa-gui-khong-trung-nut/rang/chay.sh co o cay dang kiem nhung chua co o merge-base acb29596fe75b1dfa120f8a72659b7a0c2e23998 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/mo-khoa-gui-khong-trung-nut/rang/chay.sh E4: bo qua baseline: tep _acceptance/mo-khoa-gui-khong-trung-nut/rang/chay.sh co o cay dang kiem nhung chua co o merge-base acb29596fe75b1dfa120f8a72659b7a0c2e23998 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/mo-khoa-gui-khong-trung-nut/rang/chay.sh E7: bo qua baseline: tep _acceptance/mo-khoa-gui-khong-trung-nut/rang/chay.sh co o cay dang kiem nhung chua co o merge-base acb29596fe75b1dfa120f8a72659b7a0c2e23998 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/mo-khoa-gui-khong-trung-nut/rang/chay.sh E8: bo qua baseline: tep _acceptance/mo-khoa-gui-khong-trung-nut/rang/chay.sh co o cay dang kiem nhung chua co o merge-base acb29596fe75b1dfa120f8a72659b7a0c2e23998 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/mo-khoa-gui-khong-trung-nut/rang/chay.sh E9: bo qua baseline: tep _acceptance/mo-khoa-gui-khong-trung-nut/rang/chay.sh co o cay dang kiem nhung chua co o merge-base acb29596fe75b1dfa120f8a72659b7a0c2e23998 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — không eval nào chạy nhiều lượt.

## Iterations

Round 1: PASS trên commit ghép `7dc65ef6e` (ghép ZL-6 và ZL-7) — chín eval và ba lệnh suite đều đạt.

- Trước đó, lượt chấm vòng một trên `dbd58a393` ra BLOCKED vì `DATABASE_URL= make e2e` bị cắt ở hạn khi chưa có dòng kết thúc; các eval đã khai khi ấy đều đạt. Báo cáo này thay trọn báo cáo của lượt đó.
- Trước lượt này, E9 từng đỏ ở một lượt chạy rộng ngày 29/12 vì câu ghim của bản phá không còn khớp; `rang/pha.mjs` đã sửa, mã sản phẩm không đổi (sổ `d-20261229T122416Z-28`).
- `verified_at` lấy theo dấu giờ của lượt chụp màn hình trong vòng (20261229123344), không phải giờ đo riêng của từng lệnh.
