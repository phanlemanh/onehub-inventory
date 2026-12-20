# Chứng minh màn — dat-va-duong-thap-tang

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/ho-so-can.md | thuộc tính căn tự điền từ danh mục và khoá lại; một căn một hồ sơ mở cạnh Bảng hàng | trường căn đọc từ danh mục, giá trị riêng của lần chào thắng danh mục, dấu khác danh mục và «Lấy lại danh mục» | không gì | câu giao của hàng DT-8 đòi tám trường đất và đường hiện và sửa được ở hồ sơ và bản nháp «Thêm căn» (AC-1…4), theo bộ trường của loại do DT-7 dựng |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Hồ sơ căn và bản nháp «Thêm căn» mở trong Bảng hàng, không thêm màn; Bảng hàng là màn mẫu của họ Lưới (`design/patterns/luoi.md` ghi `Màn: inventory`) |

### Ứng viên ReUI

Không chọn lại khối màn: hồ sơ vẫn là khối đã chọn ở hàng hồ sơ đủ thông tin (ảnh chép từ
`_acceptance/ho-so-du-thong-tin/evidence/reui/` qua `_acceptance/bo-truong-theo-loai-hinh/`). Hàng này chỉ thêm tám dòng
vào phần căn của loại thấp tầng.

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | app-shell-11 | evidence/reui/app-shell-11.png | |
| màn | sheet-9 | evidence/reui/sheet-9.png | x |
| màn | solution-crm-9 | evidence/reui/solution-crm-9.png | |

### Ma trận trạng thái

Mọi trạng thái của vùng đã đo ở các hàng hồ sơ căn trước (`_acceptance/ho-so-du-thong-tin/`, `_acceptance/sua-ca-ho-so/`,
`_acceptance/bo-truong-theo-loai-hinh/`). Dòng dưới nêu bài đo phần hàng này đổi: tám dòng đất và đường của căn thấp tầng.

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | tests/e2e/screens/screens.spec.ts (công thức cho-tai của Bảng hàng; tám dòng vẽ cùng lần đọc hồ sơ, không có lần tải riêng) |
| Trống | đạt | tests/dat-va-duong-thap-tang-hang.test.ts (nhà phố chưa có giá trị đất nào: đủ tám dòng, mỗi dòng «—») |
| Không có dòng nào khớp | không áp | Phần căn của hồ sơ và bản nháp không có ô lọc |
| Lỗi | đạt | tests/dat-va-duong-thap-tang-cua.test.ts (giá trị sai bị cửa thêm và cửa sửa từ chối, không ghi gì); tests/db/dat-va-duong-thap-tang.db.test.ts (E7: cơ sở dữ liệu từ chối giá trị sai) |
| Một phần hỏng | đạt | tests/dat-va-duong-thap-tang-man.test.tsx (E7: độ rộng âm, bốn mặt thoáng nằm dưới ô của nó, không gửi gì) |
| Chữ dài | đạt | tests/e2e-db/dat-va-duong-thap-tang.spec.ts (AC-1 · E2: tám dòng của căn danh mục đọc đủ ở các khổ) |
| Không đủ quyền | đạt | tests/sua-thong-tin-can.test.tsx (nut-sua-12-o: không có `updateListing` thì hồ sơ chỉ đọc; tám trường theo cùng quyền) |
| Xung đột khi lưu | đạt | tests/sua-ca-ho-so.test.tsx (sau xung đột chỉ còn «Thôi», hiện bản mới); tám trường đi qua cùng lần lưu hồ sơ |
| Phiên hết hạn | không áp | Của khung (App Shell), không của vùng; hàng này không đổi lối đăng nhập |
| Mất mạng khi lưu | đạt | tests/sua-ca-ho-so.test.tsx (offline: một dòng ngay trên nút chân, giữ mọi chữ đã gõ) |
| Link hết hạn | không áp | Trạng thái của trang khách; hồ sơ căn là màn nội bộ |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| RecordField | trong-kho | | | | tám dòng nhãn–giá trị đất và đường của phần căn trong hồ sơ, độ dài viết bằng mét |
| Select | trong-kho | | | | ô Hình dạng lô và Loại đường của bản nháp và hồ sơ sửa, có lựa chọn «Theo danh mục» |
| Input | trong-kho | | | | sáu ô số: diện tích đất, diện tích sàn, mặt tiền, chiều sâu, độ rộng đường, số mặt thoáng |
