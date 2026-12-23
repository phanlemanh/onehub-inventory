# Chứng minh màn — bang-hang-loc-nguoi-giu

Hàng BH-6 không thêm màn: thêm cột người giữ vào Bảng hàng, lọc của cột ấy theo tên người hay «Chưa ai giữ», và một dòng
người giữ trên thẻ căn ở điện thoại. Danh sách ảnh đã chụp ở cuối tệp.

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/bang-hang.md | mỗi cột một ô lọc đúng kiểu, cộng dồn, có lối xoá lọc; thấy hết trong một màn, không bắt mở từng căn | người giữ là một cột của bảng, lọc ở đầu cột như mọi cột khác, cộng dồn với lọc khác | màn riêng cho căn chưa ai giữ, nút lọc riêng ngoài bảng | Đầu chủ tìm căn để nhận và Trưởng nhóm tìm căn để chia lại đều đang phải mở từng hồ sơ mới biết ai giữ |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới (`design/patterns/luoi.md` ghi `Màn: inventory`); hàng BH-6 thêm một cột và lọc của nó, không thêm màn |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | data-grid-editing-6 | evidence/reui/data-grid-editing-6.png | x |
| màn | data-grid-columns-3 | evidence/reui/data-grid-columns-3.png | |
| màn | data-grid-virtualization-1 | evidence/reui/data-grid-virtualization-1.png | |

Không chọn lại khối của màn: ba ứng viên và lựa chọn là của hàng 4 (ảnh danh mục ReUI chép từ
`_acceptance/ghi-cuoc-goi/evidence/reui/`). Cột, lọc và dải «Đang lọc» là của lưới đang dùng, không lấy thêm khối nào.

### Ma trận trạng thái

Đo trên ba thứ hàng BH-6 thêm: cột, lọc của cột, dòng người giữ trên thẻ. Vùng lưới giữ mọi trạng thái của màn mẫu. Hai bài
trình duyệt của hàng (`tests/e2e/bang-hang-loc-nguoi-giu.spec.ts`, `tests/e2e-db/bang-hang-loc-nguoi-giu.spec.ts`) đã chạy ở bốn
khổ; kết quả lượt thử ở `thu-truoc-s4.md`.

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | tests/e2e/screens/screens.spec.ts (trạng thái chờ tải của cả vùng; chưa có dòng nên chưa có ô người giữ) |
| Trống | không áp | Bảng trống không có căn nào, nên không có người giữ nào để hiện hay để lọc |
| Không có dòng nào khớp | đạt | tests/grid-sheet.test.tsx (no match: câu của lưới và nút xoá lọc); tests/the-dien-thoai.test.tsx (no match trên thẻ); lọc người giữ đi cùng một lối |
| Lỗi | không áp | Cột không tự đọc gì: tên người giữ về cùng lượt đọc của bảng, hỏng thì cả vùng báo lỗi như màn mẫu |
| Một phần hỏng | đạt | tests/bang-hang-loc-nguoi-giu.test.tsx (khong-lo-ma: người giữ không có tên hiện dấu «—», không hiện mã); tests/bang-hang-loc-nguoi-giu.test.ts (dia-chi-quay-vong: mã không khớp ai trên địa chỉ bị bỏ và được đếm) |
| Chữ dài | đạt | tests/bang-hang-loc-nguoi-giu.test.ts (luoi-khac-giu-nguyen: cột có nhãn theo giá trị vừa theo nhãn dài nhất); tests/e2e/bang-hang-loc-nguoi-giu.spec.ts (không chữ nào của cột, của thẻ, của ô lọc bị cắt ở bốn khổ) |
| Không đủ quyền | không áp | Vai nào mở được Bảng hàng cũng thấy cùng tập căn của sàn và cùng người giữ |
| Xung đột khi lưu | không áp | Cột chỉ đọc; nhận căn và đổi người giữ là việc của hàng 18d trong hồ sơ căn |
| Phiên hết hạn | không áp | Cột chỉ đọc, không gửi gì; phiên hết hạn là của khung (App Shell) |
| Mất mạng khi lưu | không áp | Cột chỉ đọc, không lưu gì |
| Link hết hạn | không áp | Chỉ có ở trang khách; Bảng hàng là màn nội bộ |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| DataRegion | trong-kho | | | | thêm một cột chỉ đọc kiểu chọn giá trị; ô, danh sách lọc, nhóm, sắp và chép đọc tên theo giá trị |
| FilterStrip | trong-kho | | | | dải «Đang lọc» nói tên người giữ hay «Chưa ai giữ», không nói mã |
| PhoneList | trong-kho | | | | thẻ căn thêm một dòng người giữ dưới bộ ba thông tin; đầu hồ sơ không có dòng ấy |

## Ảnh

Chụp bằng `bash _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh anh`, cột đứng ngay sau Về tay (sổ dòng 14). Trong `evidence/`:

- tám ảnh «lọc Chưa ai giữ đang bật» trên bảng mẫu, `inventory-<khổ>-<sang|toi>-loc-nguoi-giu.png`: 360, 414, 1024, 1440;
- `o-loc-nguoi-giu-1024-truoc-sau.png`: ô lọc của cột khi đã chọn, trước (chữ bị cắt) và sau («Chọn 1», sổ dòng 15);
- `ngoai-o-loc-trang-thai-1440.png`: ô lọc của cột Trạng thái với từng giá trị, chữ bị cắt; có sẵn trước hàng này, không sửa ở
  đây (AC-10);
- bốn ảnh mã căn ngắn, `ma-can-<khổ>-<truoc|sau>.png`: 1024, 1440. Ảnh «trước» dựng lại lề cũ trên cùng trang.

Ảnh của lượt chấm giao diện (E10), Đầu chủ đăng nhập trên dữ liệu thật của lượt, mỗi việc ở 1440 và 360, sáng và tối:

- đầu bảng có cột người giữ (ở 360: thẻ căn có dòng người giữ), chưa lọc
- danh sách giá trị của lọc người giữ đang mở
- bảng và dải «Đang lọc» sau khi chọn «Chưa ai giữ»
