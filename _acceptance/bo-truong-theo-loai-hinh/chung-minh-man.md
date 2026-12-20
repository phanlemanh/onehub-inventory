# Chứng minh màn — bo-truong-theo-loai-hinh

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/ho-so-can.md | thuộc tính căn tự điền từ danh mục và khoá lại; một căn một hồ sơ mở cạnh Bảng hàng | trường căn đọc từ danh mục, giá trị riêng của lần chào thắng danh mục; hồ sơ vẫn mở cạnh bảng | bộ trường chung cho mọi loại căn | câu giao của hàng DT-7 đòi hồ sơ và bản nháp hiện bộ trường của đúng loại hình căn (AC-1, AC-2), theo bộ trường mô hình khai ở `src/generated/display.ts` |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Hồ sơ căn và bản nháp «Thêm căn» mở trong Bảng hàng, không thêm màn; Bảng hàng là màn mẫu của họ Lưới (`design/patterns/luoi.md` ghi `Màn: inventory`) |

### Ứng viên ReUI

Không chọn lại khối màn: hồ sơ vẫn là khối đã chọn ở hàng hồ sơ đủ thông tin (ảnh chép từ
`_acceptance/ho-so-du-thong-tin/evidence/reui/`). Hàng này chỉ đổi những dòng của phần căn theo loại hình.

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | app-shell-11 | evidence/reui/app-shell-11.png | |
| màn | sheet-9 | evidence/reui/sheet-9.png | x |
| màn | solution-crm-9 | evidence/reui/solution-crm-9.png | |

### Ma trận trạng thái

Mọi trạng thái của vùng đã đo ở các hàng hồ sơ căn trước (`_acceptance/ho-so-du-thong-tin/`, `_acceptance/sua-ca-ho-so/`).
Dòng dưới nêu bài đo phần hàng này đổi: dòng của phần căn theo loại hình, ô Loại hình máy điền và giá trị gõ trong bản nháp.

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | tests/e2e/screens/screens.spec.ts (công thức cho-tai của Bảng hàng; phần căn vẽ cùng lần đọc hồ sơ, không có lần tải riêng) |
| Trống | đạt | tests/bo-truong-theo-loai-hinh-man.test.tsx (căn chưa rõ loại: chỉ trường chung, ô Loại hình trống, chọn Căn hộ thì đủ dòng) |
| Không có dòng nào khớp | không áp | Phần căn của hồ sơ và bản nháp không có ô lọc |
| Lỗi | đạt | src/modules/listings/add-listing-attributes.test.ts (giá trị căn sai bị cửa thêm trả 400 «unit-attribute»); src/modules/listings/ui/record-parts/draft-save.test.tsx (dòng bị từ chối được đưa con trỏ tới) |
| Một phần hỏng | đạt | tests/bo-truong-theo-loai-hinh-man.test.tsx (giá trị sai ở trường loại đang hiện nằm dưới ô của nó; ở trường loại đang ẩn thì không chặn lưu) |
| Chữ dài | đạt | tests/e2e-db/bo-truong-theo-loai-hinh.spec.ts (AC-2 ở bốn khổ: nhãn và giá trị bốn trường thấp tầng đọc đủ trong hồ sơ và bản nháp) |
| Không đủ quyền | đạt | tests/sua-thong-tin-can.test.tsx (nut-sua-12-o: bốn vai × ba lần chào; không có `updateListing` thì hồ sơ chỉ đọc) |
| Xung đột khi lưu | đạt | tests/sua-ca-ho-so.test.tsx (sau xung đột chỉ còn «Thôi», hiện bản mới); đổi loại hình đi qua cùng lần lưu hồ sơ |
| Phiên hết hạn | không áp | Của khung (App Shell), không của vùng; hàng này không đổi lối đăng nhập |
| Mất mạng khi lưu | đạt | tests/sua-ca-ho-so.test.tsx (offline: một dòng ngay trên nút chân, giữ mọi chữ đã gõ); src/modules/listings/ui/record-parts/draft-save.test.tsx (bản nháp gửi qua quy tắc mạng của nơi giữ bản nháp) |
| Link hết hạn | không áp | Trạng thái của trang khách; hồ sơ căn là màn nội bộ |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| RecordField | trong-kho | | | | dòng nhãn–giá trị của phần căn trong hồ sơ và bản nháp, mỗi loại hình một bộ dòng |
| Select | trong-kho | | | | ô Loại hình và ô Hướng của bản nháp và hồ sơ sửa, có lựa chọn «Theo danh mục» |
| Input | trong-kho | | | | ô Diện tích, Tầng, Phòng ngủ của bản nháp |
