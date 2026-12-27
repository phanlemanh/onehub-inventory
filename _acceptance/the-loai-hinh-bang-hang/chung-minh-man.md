# Chứng minh màn — the-loai-hinh-bang-hang

Hàng BHH2 không thêm màn: thêm phần chọn loại hình vào đầu dòng công cụ của Bảng hàng, và bớt cột theo loại đang chọn.

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/bang-hang.md | `data-grid-editing-6`; lọc và nhóm theo loại hình ở cột; bộ cột suy từ các dòng đang lọc, không có thẻ (hồ sơ `bang-hang-theo-loai-hinh` của Quỹ hàng) | cột loại hình không dùng thì không hiện, đọc từ một bảng khai trường; loại hình là ô lọc của cột | suy bộ cột từ các dòng đang lọc | Quỹ hàng đã phải vá vì lọc ra rỗng thì cột nhảy. Ở đây bộ cột theo thẻ đang chọn, nên thẻ không có căn nào vẫn giữ đúng cột |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới (`design/patterns/luoi.md` ghi `Màn: inventory`); hàng này thêm một lọc nhanh, không thêm màn |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | data-grid-editing-6 | evidence/reui/data-grid-editing-6.png | x |
| màn | data-grid-advanced-3 | evidence/reui/data-grid-advanced-3.png | |
| màn | data-grid-filtering-2 | evidence/reui/data-grid-filtering-2.png | |

Không chọn lại khối của màn: `data-grid-editing-6` là lựa chọn của hàng 4. Hai ứng viên kia để xem cách đặt thẻ: `data-grid-advanced-3` là
khối trong ảnh chủ kho gửi 25/12, `data-grid-filtering-2` cùng dáng. Cả hai có thẻ kèm số trên một dòng riêng phía trên dòng công cụ; Bảng
hàng lấy ý thẻ kèm số, đặt cùng dòng, vì «đúng một dòng» đã ký ở hàng BH-4.

### Ma trận trạng thái

Đo trên thứ hàng BHH2 thêm: thẻ loại hình ở đầu dòng công cụ và bộ cột theo thẻ. Vùng lưới giữ mọi trạng thái của màn mẫu.

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | tests/e2e/screens/screens.spec.ts (khung chờ của cả vùng; chưa có dòng nào nên chưa có thẻ và số đếm) |
| Trống | không áp | Bảng chưa có căn nào thì vùng lưới nói câu của nó; thẻ không thêm câu nào, số đếm là 0 |
| Không có dòng nào khớp | đạt | tests/e2e-db/the-loai-hinh-bang-hang.spec.ts (AC-9: thẻ «Biệt thự 0» vẫn bấm được, bảng nói không có dòng nào khớp, không nói sàn chưa có hàng) |
| Lỗi | không áp | Thẻ không tự đọc gì: loại hình về cùng lượt đọc của bảng, hỏng thì cả vùng báo lỗi như màn mẫu |
| Một phần hỏng | đạt | tests/e2e/the-loai-hinh-bang-hang.spec.ts (AC-3: mã loại hình không ai biết trên đường dẫn thì «Tất cả» sáng, đủ mọi dòng, dải lọc nói có bộ lọc không áp được) |
| Chữ dài | đạt | tests/e2e/the-loai-hinh-bang-hang.spec.ts (AC-7: số đếm bốn chữ số, mọi tư thế của cột và hồ sơ ở 1024 và 1440, không nút nào đè nhau, vẫn một dòng) |
| Không đủ quyền | đạt | tests/bang-hang-khong-du-quyen.test.tsx (vai không được đọc thì cả bảng nhường khối «không đủ quyền», không vẽ gì của lưới) |
| Xung đột khi lưu | đạt | tests/e2e-db/bang-hang-that.spec.ts (hai người sửa một căn: bản hiện tại trả về lưới); thẻ không ghi gì, số đếm theo dòng của lưới |
| Phiên hết hạn | đạt | tests/e2e-db/the-loai-hinh-bang-hang.spec.ts (AC-3: phiên hết ở một thẻ của một dự án, đăng nhập lại về đúng cả hai) |
| Mất mạng khi lưu | đạt | tests/the-loai-hinh-bang-hang.test.tsx (AC-2: ô đang mở mà lượt lưu bị từ chối thì giá trị cũ trở lại, thẻ vừa bấm vẫn theo) |
| Link hết hạn | không áp | Chỉ có ở trang khách; Bảng hàng là màn nội bộ |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| Tabs | trong-kho | | | | bốn thẻ khi đủ chỗ, giữ nguyên hình của kho |
| DropdownMenu | trong-kho | | | | dạng một nút khi hẹp và trên điện thoại, cùng hình với nút trạng thái |
| DataRegion | trong-kho | | | | hai khai báo tuỳ chọn: phần trái thành vùng đo có tên, và nhiều cột được nói sẵn ngoài dải |
