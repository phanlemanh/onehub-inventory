# Chứng minh màn — ma-can-khong-co-day

Hai màn: `inventory` (Bảng hàng, màn mẫu của họ Lưới) và `company-layer` (Tuỳ chỉnh của sàn, theo mẫu Lưới). Bản này có phần
đòi ở Cổng Phạm vi. Ma trận trạng thái, ảnh cạnh màn mẫu, mặt so và khối điền sau khi có mã, trước lượt chấm (bước 8 của kế
hoạch).

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/bang-hang.md | danh mục chung khu → toà hay phân khu → trục hay dãy → căn; lưới nhóm dòng theo toà | cây nơi chốn theo danh mục và nhóm theo toà | giả định căn nào cũng có toà hay dãy | chủ kho duyệt Cổng Phạm vi 22/12: căn không dãy đứng ở phân khu, không có phân khu thì ở dự án |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới (`design/patterns/luoi.md`); hàng DT-9 thêm tên nhóm cho căn không có toà, không đổi khuôn |

### Ứng viên ReUI

Không chọn khối mới nào: dòng nhóm là phần có sẵn của lưới trong kho (khối `DataRegion`), dựng từ `data-grid-grouping-2` ở hàng
`bang-hang-dung-tay-nhu-sheet`. Hàng này chỉ đổi tên nhóm của căn không có toà. Hai ảnh dưới chép từ
`_acceptance/bang-hang-dung-tay-nhu-sheet/evidence/reui/`; hình chủ kho duyệt là `figures/hoi-3-nhom-theo-toa.jpg`.

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | data-grid-grouping-2 | evidence/reui/data-grid-grouping-2.png | |
| màn | data-grid-grouping-1 | evidence/reui/data-grid-grouping-1.png | |

## Màn company-layer

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/cai-dat-san.md | mỗi sàn một lớp cài đặt riêng, giá trị cả sàn đọc được | căn chờ khớp là dòng riêng của sàn, gán dự án rồi mới khớp | đẩy căn của sàn lên danh mục chung | luật lớp riêng của sàn; danh mục chung chỉ đổi qua đường nạp danh mục |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | theo mẫu | màn đứng trong họ Lưới, màn mẫu là inventory (`design/patterns/luoi.md`); hàng DT-9 không đổi giao diện màn này, chỉ thêm mã khớp được sau khi gán dự án |
