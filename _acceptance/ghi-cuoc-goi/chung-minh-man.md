# Chứng minh màn — ghi-cuoc-goi

Hàng 14a thêm trạng thái thứ ba «Gọi» vào hồ sơ căn trên Bảng hàng; không thêm màn. Phần dưới là phần đòi từ khi hợp đồng
`approved`. Ma trận trạng thái và bảng Khối đầy đủ điền ở S3, trước lượt chấm.

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/ho-so-can.md | màn gọi điều chỉnh giá của hàng 29 (trang riêng, Alt+1/Alt+2 đổi điều kiện phí, tính giá chủ báo ⇄ về tay) và danh sách hỏi của hàng 28 | phím Alt+1/Alt+2, tính hai chiều, bốn kết quả H · G · B · K của hàng 14, hỏi lại khi lệch quá 20 % | trang riêng; ghi từng lựa chọn trên máy; ba tỉ lệ phí cố định | hàng 14a: không trang thứ hai, chưa có ngoại tuyến, phí đọc từ thuế phí của sàn (sổ d-20261211T134819Z-7, -11, -17) |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới (`design/patterns/luoi.md` ghi `Màn: inventory`); hàng 14a thêm một trạng thái của khuôn hồ sơ căn (`design/patterns/ho-so-can.md`), không thêm màn |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | data-grid-editing-6 | evidence/reui/data-grid-editing-6.png | x |
| màn | data-grid-columns-3 | evidence/reui/data-grid-columns-3.png | |
| màn | data-grid-virtualization-1 | evidence/reui/data-grid-virtualization-1.png | |

Không chọn lại khối của màn: ba ứng viên và lựa chọn là của hàng 4 (ảnh chép từ `_acceptance/hom-nay/evidence/reui/`).
Bản bấm được của trạng thái Gọi ghép từ thành phần của kho (`Button`, `Input`, `Textarea`, `Badge`, `Dialog`); ảnh ở
`evidence/design-pass/`.
