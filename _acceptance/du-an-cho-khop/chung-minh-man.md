# Chứng minh màn — du-an-cho-khop

Tệp này đang ở mức Cổng Phạm vi (hợp đồng `approved`). Ma trận trạng thái của Bảng hàng, ảnh cạnh màn mẫu và mặt so của màn
Cài đặt, cùng bảng Khối của hai màn, ghi khi bản dựng xong, trước lượt chấm.

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/bang-hang.md | lưới thay Google Sheet, đầu chủ đi từ Dự án tới Phân khu, Toà, Tầng | dự án là cấp đầu của cách làm việc theo địa lý, và là một cột lọc được | chữ «khu» thay cho «dự án» | câu giao của hàng DT-5: Đầu chủ chọn dự án của căn từ những dự án đã có, chưa có thì tạo cho cả sàn dùng chung; chủ kho 12/11 nói việc đi theo Dự án trước |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới (`design/patterns/luoi.md`); hàng DT-5 thêm ô Dự án vào bản nháp và hồ sơ, không đổi khuôn lưới |

### Ứng viên ReUI

Ô Dự án dùng khối gợi ý của ô Mã căn: luật T5 chỉ cho một khối, chủ kho đã chọn khối ấy ở hàng `khuon-tao-moi-va-luat-truong`.
Hai ảnh là hai khối dựng cùng chỗ ở ô Mã căn, chép từ `_acceptance/them-can/evidence/reui/`; hình ô Dự án chủ kho duyệt là
`phac/o-du-an.jpg`. ReUI không có mẫu nào vừa chia nhóm vừa có dòng «tạo mới».

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | autocomplete | evidence/reui/autocomplete.png | x |
| màn | c-combobox-6 | evidence/reui/c-combobox-6.png | |

## Màn company-layer

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/cai-dat-san.md | mỗi sàn một lớp cài đặt riêng, giá trị cả sàn đọc được | dự án sàn tự tạo là dòng riêng của sàn, cả sàn cùng thấy một tên | đẩy dự án của sàn lên danh mục chung | luật lớp riêng của sàn; danh mục chung chỉ đổi qua đường nạp danh mục |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | theo mẫu | màn đứng trong họ Lưới, màn mẫu là inventory (`design/patterns/luoi.md`); hộp «Gán dự án» thay ô chọn bằng ô Dự án, lưới giữ nguyên |
