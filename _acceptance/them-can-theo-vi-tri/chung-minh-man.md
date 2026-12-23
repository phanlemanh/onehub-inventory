# Chứng minh màn — them-can-theo-vi-tri

Một màn: `inventory`, Bảng hàng, màn mẫu của họ Lưới. Hàng này đổi ruột khe `draft-unit` của bản nháp «Căn mới» và ô ở dòng thêm.

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/ho-so-can.md | gõ mã căn là đủ thông tin; thuộc tính căn tự điền từ danh mục và khoá lại | gõ mã là lối nhanh nhất; thông tin từ danh mục là chữ đọc | mã là lối duy nhất; chữ «Mã căn» | issue #327 mục 1: người dùng hiểu «mã căn» là thứ máy tự cấp, và người không nhớ mã thì không có lối vào |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới (`design/patterns/luoi.md`); bản nháp theo `design/patterns/ho-so-can.md`, khuôn không đổi |

### Ứng viên ReUI

Ô «Căn» và ba ô vị trí dùng khối gợi ý đang có: luật T5 chỉ cho một khối, chủ kho đã chọn khối ấy ở hàng `khuon-tao-moi-va-luat-truong`.
Hai ảnh chép từ `_acceptance/them-can/evidence/reui/`, dựng cùng chỗ ở ô mã. Ba lối bố cục của Hỏi-1 nằm ở `phac/`.

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | autocomplete | evidence/reui/autocomplete.png | x |
| màn | c-combobox-6 | evidence/reui/c-combobox-6.png | |

### Ma trận trạng thái

Bảng hàng vẫn là màn mẫu của họ Lưới; vùng lưới giữ bài của các hàng trước. Bảng dưới nêu bài đo phần hàng này đổi: ô «Căn», ba ô
chỉ vị trí, dòng Vị trí của bản nháp, dòng thêm và hộp «Gắn sang căn khác».

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | src/modules/listings/ui/record-parts/draft-search.test.tsx (quá một giây chưa có câu trả lời thì «Đang tìm…», dưới một giây không báo gì) |
| Trống | đạt | src/modules/listings/ui/record-parts/draft-suggest.test.ts (không căn nào: nói danh mục chưa có căn ấy, kèm lối chỉ vị trí); tests/e2e-db/them-can-theo-vi-tri.spec.ts (AC-5: từ căn chưa có, đi lối chỉ vị trí và mang theo số căn đã gõ) |
| Không có dòng nào khớp | không áp | Ô tìm và ba ô vị trí không có bộ lọc; bộ lọc của lưới giữ như hàng 10, hàng này không đổi |
| Lỗi | đạt | tests/e2e-db/them-can-theo-vi-tri.spec.ts (AC-10: tìm hỏng thì có «Thử lại», chữ đã gõ còn nguyên); tests/them-can-theo-vi-tri-man.test.tsx («Thử lại» trả lời ngay trong danh sách đang mở, cả ở ba ô) |
| Một phần hỏng | đạt | src/modules/listings/ui/record-parts/draft-search.test.tsx (tìm theo chữ hỏng thì câu trả lời theo mã vẫn dùng được và nói là chưa đủ; một ô vị trí hỏng thì hỏi lại đúng ô ấy) |
| Chữ dài | đạt | tests/e2e-db/them-can-theo-vi-tri.spec.ts (AC-10: không cuộn ngang ở 360, 414, 1024, 1440 khi danh sách, ba ô và dòng vị trí đang mở); tests/e2e-db/them-can.spec.ts (ten can 360) |
| Không đủ quyền | đạt | tests/e2e-db/them-can-theo-vi-tri.spec.ts (AC-9: vai không được thêm thì không có lối vào, cả khi mở thẳng địa chỉ); tests/db/them-can-theo-vi-tri.db.test.ts (bốn vai qua hai cửa; sàn A không thấy của sàn B) |
| Xung đột khi lưu | đạt | tests/db/them-can-theo-vi-tri.db.test.ts (căn đã có tin mở thì từ chối và nói ai giữ; hai người tạo một vị trí cùng lúc ra một căn, một tin); tests/them-can-theo-vi-tri-man.test.tsx (câu từ chối nêu đúng người giữ) |
| Phiên hết hạn | đạt | src/modules/listings/ui/record-parts/draft-submit.test.ts (401: mời đăng nhập lại rồi «Thử lại», giữ mọi chữ đã gõ) |
| Mất mạng khi lưu | đạt | src/modules/listings/ui/record-parts/draft-submit.test.ts (mất mạng: không gửi gì, giữ mọi chữ); tests/e2e-db/them-can.spec.ts (loi va mat mang) |
| Link hết hạn | không áp | Trạng thái của trang khách; Bảng hàng là màn nội bộ, hàng này không thêm gì ra trang khách |

### Khối

Không khối nào mới: ô «Căn» và ba ô vị trí dùng chung `Autocomplete` của kho, đứng trong ngăn hồ sơ đang có.

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| Autocomplete | trong-kho | | | | ô «Căn» và ba ô Dự án, Toà, Căn; danh sách chia nhóm |
| RecordPanel | trong-kho | | | | bản nháp «Căn mới», không đổi khuôn; chỉ đổi ruột khe `draft-unit` |
| RecordField | trong-kho | | | | dòng Vị trí và ba ô, cùng kiểu với ô Dự án đang có |
| FormDialog | trong-kho | | | | hộp «Gắn sang căn khác», không đổi khuôn |
| DataRegion | trong-kho | | | | dòng thêm cuối Bảng hàng, không đổi khuôn |
| Badge | trong-kho | | | | nhãn «Trong danh mục» và «Căn chờ khớp» |
| Button | trong-kho | | | | «Mở hồ sơ», «Hỏi đầu chủ», «Thử lại» |
