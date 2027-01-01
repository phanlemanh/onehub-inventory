---
schema_version: 1
feature: Chạm lại chỗ vừa chọn «Đã bán» thì không bán nhầm căn, nhanh hay chậm
slug: hop-da-ban-tranh-cho-vua-cham
owner: Phan Le Manh
risk_tier: T2
surfaces: [ui]
screens: []
design_doc: _acceptance/hop-da-ban-tranh-cho-vua-cham/design.md
status: signed-off
approved_by: Manh Phan
approved_at: 2026-12-31
---

# Acceptance Contract: hop-da-ban-tranh-cho-vua-cham

## Context

Chọn «Đã bán» thì hộp hỏi hiện ra, đã điền sẵn giá chốt và ngày bán. Ở một số cỡ màn, nút «Đổi trạng thái» đứng đúng dưới chỗ ngón tay vừa chạm. Chạm lại lần nữa là
căn thành «Đã bán», và không hoàn tác được. Hồ sơ `cham-hai-lan-khong-doi-gia` đã chặn lần chạm lại trong 0,6 giây đầu và ghi phần chậm hơn là giới hạn đã biết.

Đo ngày 31/12 trên `main` `f06082e15`, dữ liệu mẫu, trình duyệt thật, chạm lại đúng chỗ cũ:

| Chỗ | Sau 0,1 giây | Sau 0,7 · 1,2 · 3 giây |
| --- | --- | --- |
| Điện thoại rộng 360, cửa sổ cao 580 và 616 | 0/2 | **6/6: bán luôn** |
| Bảng hàng, cửa sổ 1700 × 642 | 0/1 | **3/3: bán luôn** |

Chủ kho chọn: hộp tự đứng tránh chỗ vừa chạm.

## Criteria

- AC-1: Given điện thoại rộng 360 hay 414, cửa sổ cao từ 480 tới 900, When chạm «Đã bán» ở bất cứ chỗ nào trên dòng ấy, Then hộp mở và chỗ vừa chạm không nằm trong
  nút «Đổi trạng thái».
- AC-2: Given hộp vừa mở như ở AC-1, When chạm lại đúng chỗ ấy sau 0,1 · 0,7 · 1,2 hay 3 giây, Then không ghi gì, căn giữ trạng thái cũ.
- AC-3: Given Bảng hàng ở 1024, 1440 và cửa sổ 1700 × 642, When chọn «Đã bán» bằng chuột ở mọi dòng «Đang bán» và «Đang giao dịch» đang thấy, rồi bấm lại đúng chỗ, Then như
  AC-1 và AC-2.
- AC-4: Given hộp mở bằng chạm hay chuột, When cửa sổ thấp đi, bàn phím điện thoại mở ra, hay có câu báo còn thiếu, Then hộp vẫn nằm trọn trong phần màn nhìn thấy, đủ cả hai nút.
- AC-5: Given hộp mở bằng phím, When dùng Enter, giữ Enter hay phím cách, Then như bản đã ký ngày 27/12: hộp ở giữa màn, tiêu điểm ở «Thôi». Mở bằng cách nào thì giá chốt và ngày bán
  vẫn điền sẵn; đã đọc rồi bấm «Đổi trạng thái» một lần thì ghi đúng một lần.
- AC-6: Given căn cho thuê, When chọn «Đã cho thuê», Then hộp cũng tránh chỗ vừa chạm như «Đã bán».

## Vai × Màn

Hợp đồng không khai màn sản phẩm (`screens: []`): không ai có thêm hay mất một màn, một nút hay một quyền. Vai nào đổi được trạng thái căn hôm nay thì vẫn đổi được
như vậy.

## Coverage

Kê tay, đọc từ mã: nơi mở hộp × cỡ màn × cách bấm × lúc hộp đang mở.

- Nơi mở hộp: bảng trạng thái ở điện thoại, danh sách trong ô của Bảng hàng [thước CE: `git grep StatusAsk`, hai nơi] → AC-1, AC-3.
- Cỡ màn: mọi chiều cao 480 tới 900, cách nhau 20 → AC-1; ba cửa sổ máy tính → AC-3.
- Khoảng cách hai lần chạm: trong 0,6 giây và sau đó → AC-2.
- Lúc hộp đang mở: cửa sổ đổi cỡ, bàn phím, câu báo → AC-4. Mở bằng phím → AC-5. Căn cho thuê → AC-6.

## Out of scope

- OOS-1 — Chủ ý chuyển tay sang nút «Đổi trạng thái» rồi bấm thì căn vẫn bán, và «Đã bán» vẫn là nấc cuối.
- OOS-2 — Hộp «Ngừng hẳn»: phải chọn lý do trước, nên chạm lại không gửi được; hộp ấy vẫn đứng giữa màn.
- OOS-3 — Bảng «Kết quả cuộc gọi» và bảng «Đổi giá»: đã chữa ngày 27/12. Chữ và màu của hộp không đổi.
- OOS-4 — Ba nút một chạm khác (xác nhận với chủ nhà, đưa căn lên bán, nhận căn): chỉ đo khi bấm hai lần, không sửa ở đây.

## Notes

- Bỏ đo giá trị: sửa một lỗi đã có tên, không có ngưỡng nào để đọc sau khi lên bản.
- Sáu ca của `tests/e2e/cham-hai-lan-khong-doi-gia.spec.ts` đổi theo chiều chặt hơn, số ca không đổi: hai ca «clicked twice on the grid» và bốn ca «low screen
  of». Trước đây chúng đòi nút nằm dưới chỗ vừa bấm; nay đòi nút không nằm đó, rồi bấm lại chỗ cũ và bấm theo nút tới chỗ mới, đều trong 0,6 giây: không ghi gì.
- Căn cho thuê đo bằng bài đơn vị, vì dữ liệu mẫu chưa có căn thuê.
- Bàn phím điện thoại: trình duyệt của bài kiểm không bật được bàn phím thật. Đo bằng cửa sổ thấp trên trình duyệt, và bằng vùng nhìn thấy giả trong bài đơn vị.
- Giới hạn đã biết: màn còn thấy quá thấp so với hộp (khoảng dưới 350 điểm, như điện thoại nằm ngang đang mở bàn phím) thì hộp ở giữa màn như trước hàng này; lúc đang phóng to
  trang bằng hai ngón thì hộp không tránh bàn phím.
- iPhone thật chưa được thử: Safari dời vùng nhìn thấy theo cách riêng, bài đơn vị chỉ giả lại.
- Không có đường nền: hàng viết ngay trên `f06082e15`, commit đã qua đủ CI.
- Known limits — chọn ở Cổng Bằng chứng 2027-01-01:
  - AC-3: bài đo lưới máy tính bỏ qua dòng không mở được danh sách mà không báo, nên tự nó chưa chứng được «mọi dòng đang thấy». Máy đã đếm riêng trên bản đã chấm
    `16481726c`: 10/10 dòng ở 1024, 9/9 ở 1440, 6/6 ở cửa sổ thấp. Sửa bài đo ở hàng «bấm hai lần ghi đôi».
  - Ngoài-1: khoảng 24 điểm của một ngón tay được chép ở hai chỗ; chỉ đổi một chỗ thì cách hộp tránh ngón tay và cách chặn bấm đúp lệch nhau.
  - Ngoài-2: sổ hành vi viết hộp «luôn trọn trong màn», rộng hơn thực tế khi màn quá thấp hoặc đang phóng to.
  - Ngoài-3: ghi chú cạnh lớp chặn bấm nhanh khi bán không còn đúng lý do vì sao giữ lớp ấy.
  - Ngoài-4: nhánh này kèm một việc không thuộc hộp «Đã bán»: sửa bài kiểm ngày mời kết bạn của màn khách.
