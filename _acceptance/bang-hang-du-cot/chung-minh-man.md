# Chứng minh màn — bang-hang-du-cot

Hàng 3i không thêm màn: thêm ba cột Loại hình, Tầng, Hướng vào Bảng hàng.

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/bang-hang.md | mỗi cột một ô lọc đúng kiểu, cộng dồn; thấy hết trong một màn, không bắt mở từng căn | ba thông tin là cột của bảng, lọc ở đầu cột như mọi cột khác | bộ lọc riêng ngoài bảng | Đầu chủ tìm căn theo hướng và tầng đang phải mở từng hồ sơ |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới (`design/patterns/luoi.md` ghi `Màn: inventory`); hàng này thêm ba cột, không thêm màn |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | data-grid-editing-6 | evidence/reui/data-grid-editing-6.png | x |
| màn | data-grid-columns-3 | evidence/reui/data-grid-columns-3.png | |
| màn | data-grid-virtualization-1 | evidence/reui/data-grid-virtualization-1.png | |

Không chọn lại khối của màn: ba ứng viên và lựa chọn là của hàng 4. Hàng này không lấy thêm khối nào.

### Ma trận trạng thái

Đo trên thứ hàng 3i thêm: ba cột, lọc của chúng, sửa và dán ba cột. Vùng lưới giữ mọi trạng thái của màn mẫu.

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | tests/e2e/screens/screens.spec.ts (trạng thái chờ tải của cả vùng; chưa có dòng nên chưa có ô nào của ba cột) |
| Trống | không áp | Bảng trống không có căn nào, nên không có ô nào của ba cột để hiện hay để lọc |
| Không có dòng nào khớp | đạt | tests/grid-sheet.test.tsx (no match: câu của lưới và nút xoá lọc); lọc ba cột đi cùng một lối |
| Lỗi | không áp | Ba cột không tự đọc gì: giá trị về cùng lượt đọc của bảng, hỏng thì cả vùng báo lỗi như màn mẫu |
| Một phần hỏng | đạt | tests/bang-hang-du-cot.test.tsx (ma-la: mã không có chữ bị bỏ, được đếm, không hiện ra; ap-khoi-loai-loi: Loại hình ghi hỏng thì Tầng dựa vào nó cũng không ghi và được nói) |
| Chữ dài | đạt | tests/e2e/bang-hang-du-cot.spec.ts (bon-kho-sang-toi: không chữ nào của ba cột bị cắt, chấm không đè chữ, trang không cuộn ngang ở bốn khổ) |
| Không đủ quyền | đạt | tests/e2e-db/bang-hang-du-cot.spec.ts (o-khoa: ô mở hay khoá theo vai và trạng thái như ô Diện tích cùng dòng, cửa ghi từ chối người không có quyền) |
| Xung đột khi lưu | đạt | tests/e2e-db/bang-hang-that.spec.ts (hai người sửa một căn: bản hiện tại trả về lưới); ba cột đi qua cùng cổng lưu |
| Phiên hết hạn | đạt | tests/sua-thong-tin-can.test.tsx (noi-that-cua-luu: cổng lưu đọc 401 là phiên hết hạn); ba cột đi qua cùng cổng lưu |
| Mất mạng khi lưu | đạt | tests/bang-hang-du-cot.test.tsx (doi-loai-loi: mất mạng hay cửa ghi hỏng thì trả lại cả Loại hình lẫn Tầng và nói vì sao) |
| Link hết hạn | không áp | Chỉ có ở trang khách; Bảng hàng là màn nội bộ |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| DataRegion | trong-kho | | | | thêm ba cột sửa được; hai khai báo tuỳ chọn trên cột |
| FilterStrip | trong-kho | | | | dải «Đang lọc» nói chữ loại hình, không nói mã |
| Tooltip | trong-kho | | | | câu lý do của ô khoá hiện cạnh ô khi bấm hay chạm |
