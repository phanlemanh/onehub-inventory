# Chứng minh màn — anh-va-san-sang-ban

Hàng 15 có một màn trong `screens:`: `inventory` (Bảng hàng, họ Lưới, màn mẫu của họ). Hàng này không đổi khuôn lưới:
nó điền ba khe đã chừa của khuôn hồ sơ căn trong ngăn của Bảng hàng (ảnh đầu hồ sơ, phần «Hình ảnh», nhãn và nút ở đầu
phần 4). Mục «Ma trận trạng thái», «Khối», «Vùng» và ảnh cạnh màn mẫu điền ở bước dựng (S3), trước khi hợp đồng sang
`implemented`.

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/ho-so-can.md | ảnh ba ngăn của hồ sơ căn (ADR-0014) và Sẵn sàng bán một chạm (luật 17) | hai ngăn Gửi được và Nội bộ, kho ảnh riêng tư, một luật Sẵn sàng bán liệt đúng điều thiếu | ngăn «Tự có từ mã» (danh mục chưa mang ảnh), link ký 60 giây, nút mang chữ «Sẵn sàng bán» | chủ kho duyệt Cổng Phạm vi 05/12: đọc byte qua máy chủ kèm `no-store`; «Sẵn sàng bán» là nhãn, nút là «Đưa lên Đang bán» (Hỏi-9) |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới; hàng này chỉ điền ba khe của hồ sơ căn trong ngăn, không đổi khuôn lưới |

### Ứng viên ReUI

Ảnh đầu hồ sơ ở khổ 360 trên trang mẫu khuôn hồ sơ. Chủ kho chọn lối A ở Cổng Phạm vi (Hỏi-1, «Duyệt» 05/12).

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | product-detail-5 | evidence/reui-dau-a-360.png | x |
| màn | c-carousel-10 | evidence/reui-dau-b-360.png | |
| màn | c-attachment-3 | evidence/reui-dau-c-360.png | |
