# Chứng minh màn — anh-va-san-sang-ban

Lối «màn mẫu mới» (họ Lưới, `design/patterns/luoi.md` ghi `Màn: inventory`, chính màn này). Hàng 15 thêm ảnh bìa và dải
ảnh ở đầu hồ sơ căn, mục «Hình ảnh» hai ngăn, nút «Sẵn sàng bán» và khung «Còn thiếu» trong hồ sơ căn của Bảng hàng; không
thêm màn. Mọi dòng dưới đây chép từ thẻ Cổng Phạm vi chủ kho duyệt ngày 29/11/2026 (`card.html`, `cau-hoi.html`), không
thêm quyết định mới. Ma trận trạng thái, Khối và Vùng viết ở chặng dựng, trước khi hợp đồng sang `implemented`.

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/ho-so-can.md | ảnh ba ngăn (Gửi được · Tự có từ mã · Nội bộ), kho ảnh riêng tư, link ký 60 giây (ADR-0014); Sẵn sàng bán một chạm liệt đúng điều thiếu | kho ảnh riêng tư, link xem 60 giây, ảnh thuộc căn, gỡ là xoá hẳn byte, thu nhỏ trước khi gửi, liệt đúng điều thiếu và bỏ danh sách của căn trước khi chuyển căn | ngăn «Tự có từ mã», chặn lên bán khi thiếu ảnh, kéo đổi thứ tự, chia sẻ thẳng từ app Zalo | chủ kho duyệt Cổng Phạm vi 29/11: Hỏi-3 (Danh bạ chưa có ảnh nên ngăn thứ ba trống), Hỏi-2 (căn từ Sheet không kẹt), Hỏi-4, Hỏi-5 (để hàng sau) |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Hồ sơ căn mở trong Bảng hàng, không thêm màn; Bảng hàng là màn mẫu của họ Lưới |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | app-shell-11 | evidence/reui/app-shell-11.png | |
| màn | sheet-9 | evidence/reui/sheet-9.png | x |
| màn | solution-crm-9 | evidence/reui/solution-crm-9.png | |
| c-file-upload-3 | c-file-upload-3 | evidence/reui/c-file-upload-3.png | x |
| c-file-upload-3 | c-file-upload-4 | evidence/reui/c-file-upload-4.png | |
| c-file-upload-3 | c-file-upload-7 | evidence/reui/c-file-upload-7.png | |
| c-carousel-9 | c-carousel-1 | ung-vien/khung-xem/lua-1-1440.png | |
| c-carousel-9 | c-carousel-8 | ung-vien/khung-xem/lua-8-1440.png | |
| c-carousel-9 | c-carousel-9 | ung-vien/khung-xem/lua-9-1440.png | x |

Không chọn lại khối của màn: hàng này dựng trong hồ sơ căn, nên ba ứng viên và lựa chọn là của hàng 3b (ảnh chép từ
`_acceptance/ho-so-du-thong-tin/evidence/reui/`). Khối tải ảnh: chủ kho nhận lối A — thanh một dòng theo `c-file-upload-3`
trên lưới ảnh ba cột — ở Cổng Phạm vi 29/11 (Hỏi-9), trên ảnh so ba lối `ung-vien/ba-loi.png`; ảnh ba ứng viên chép từ
`ung-vien/*.webp` sang PNG ở `evidence/reui/`.

Khung xem ảnh lớn: chủ kho chốt Lối 3 (`c-carousel-9`, ảnh lớn kèm dải ảnh nhỏ) ngày 30/11 trên trang so
`ung-vien/khung-xem.html` (ba lối, khổ 1440 và 360, ảnh ngang và ảnh dọc); Lối 1 là `c-carousel-1`, Lối 2 là
`c-carousel-8`.

### Ma trận trạng thái

Trạng thái của các phần hàng 15 thêm vào hồ sơ căn (ảnh bìa và dải ảnh, mục «Hình ảnh», khung xem ảnh lớn, nút «Sẵn sàng
bán» và danh sách «… còn thiếu»); lưới và khung hồ sơ giữ ma trận của hàng 2 và 3b.

| Trạng thái             | Kết quả  | Căn cứ                                                                                                  |
| ---------------------- | -------- | ------------------------------------------------------------------------------------------------------- |
| Chờ tải                | đạt      | tests/anh-can-man.test.tsx (trong lúc đọc ảnh không để dấu gì ở đầu hồ sơ)                              |
| Trống                  | đạt      | tests/anh-can-man.test.tsx (dòng thấp «Chưa có ảnh» kèm «Tải ảnh» cho người được tải)                   |
| Không có dòng nào khớp | không áp | Ảnh của một căn không có ô lọc                                                                          |
| Lỗi                    | đạt      | tests/anh-can-man.test.tsx («Chưa đọc được ảnh» kèm «Thử lại», bấm thì đọc lại)                         |
| Một phần hỏng          | đạt      | tests/e2e-db/anh-can.spec.ts (lo-hong-giua-chung: ba tệp hỏng trong lô năm, hai tệp kia vẫn lưu)        |
| Chữ dài                | đạt      | tests/anh-can-tep.test.ts (dòng mỗi tệp mang tên tệp và lý do; lô ba tệp)                               |
| Không đủ quyền         | đạt      | tests/db/anh-can.db.test.ts (160 ô qua API) và tests/e2e-db/san-sang-ban.spec.ts (Đầu khách không có nút) |
| Xung đột khi lưu       | đạt      | tests/db/anh-can.db.test.ts (ba lệnh đặt bìa song song: đúng một bìa, không 500)                         |
| Phiên hết hạn          | không áp | Của khung (App Shell), không của phần ảnh                                                               |
| Mất mạng khi lưu       | đạt      | tests/anh-can-man.test.tsx và tests/e2e-db/anh-can.spec.ts («Không lưu được — Thử lại», Thử lại thì lưu) |
| Link hết hạn           | đạt      | tests/anh-can-kho.test.ts và tests/db/anh-can.db.test.ts (link xem ảnh hết hạn ở giây 61)                 |

### Khối

Khối hàng này nhận vào kho là khung xem ảnh (`c-carousel-9`); còn lại là khối có sẵn trong kho. Thanh tải ảnh của mục
«Hình ảnh» theo lối A chủ kho nhận ở Cổng Phạm vi (dáng `c-file-upload-3`), dựng từ Button và Input của kho ngay trong
mô-đun lần chào, không thành khối dùng chung.

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| c-carousel-9 | reui | khung xem ảnh lớn có dải ảnh nhỏ (c-carousel-*, kho chưa có khung xem ảnh) | c-carousel-8 | chủ kho chọn c-carousel-9 (Lối 3, 30/11) | chọn khối |
| RecordPanel | trong-kho | | | | |
| CornerClose | trong-kho | | | | |
| Button | trong-kho | | | | |
| Badge | trong-kho | | | | |
| DropdownMenu | trong-kho | | | | |
| Input | trong-kho | | | | |

### Vùng

| Khối | Vùng | Xử lý | Lý do |
| --- | --- | --- | --- |
| c-carousel-9 | carousel ảnh lớn | lấy | ảnh đang xem, vuốt đổi ảnh; ảnh hiện đủ không cắt (object-contain), như trang so đã nói với chủ kho |
| c-carousel-9 | dải ảnh nhỏ, viền ảnh đang xem | lấy | thấy căn có bao nhiêu ảnh và nhảy thẳng tới ảnh cần; mỗi ảnh nhỏ là nút bấm được bằng bàn phím, cùng nút ảnh nhỏ của dải đầu hồ sơ, trong một danh sách cuộn ngang thay carousel thứ hai vì carousel thứ hai giữ phím ← → cho riêng nó |
| c-carousel-9 | hộp thoại phủ màn, nút Đóng ở góc | thêm | khung xem phủ lên màn, đóng bằng Esc hay nút Đóng của kho (CornerClose); tiêu điểm về ảnh vừa mở |
