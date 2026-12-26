# Chứng minh màn — hop-thu-giao-va-quyen

Chủ kho duyệt phạm vi ngày 24/12/2026. Hàng này không có màn mới (ở Bảng hàng và Liên hệ chỉ mở khối có sẵn cho Trưởng nhóm): nó thêm ba chỗ, ô người phụ trách và người lạ vào Hộp thư của ZL-2. Màn ấy do ZL-2
khai trong sổ màn; mục «Màn inbox» ở cuối, bảng đầy đủ điền ở bước dựng. Ảnh dưới là mẫu chủ kho đã xem ngày 08/12, vẽ từ khối ReUI `app-shell-4`.

| Mặt | Ảnh | Nay khác mẫu ở đâu |
| --- | --- | --- |
| Trưởng nhóm, ba chỗ, ô chọn người | anh/chung-truong-nhom-1440-sang.png, anh/chung-truong-nhom-1440-toi.png | Ba chỗ sang cột thứ hai, không số đếm |
| Người lạ | anh/chung-so-la-1440-sang.png | Hiện «Người chưa nhận ra», không có số vì Zalo không cho biết |
| Điện thoại | anh/chung-360-sang-toi.png | Ba chỗ nằm trong ngăn ☰, tên chỗ ở đầu danh sách |

## Màn inventory

Trưởng nhóm thấy khối «người Zalo» mà ZL-4 đã dựng cho Đầu chủ ở phần Chủ nhà của hồ sơ căn. Không khối mới, không đổi dáng. Bảng so với màn mẫu điền ở bước dựng.

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/lien-he.md | luật «Nhà Liên hệ chỉ cho Đầu chủ (người mình giữ) và Trưởng nhóm (cả sàn)» | ai được đọc số thì được tìm và mời: Trưởng nhóm cả sàn, Đầu khách không thấy gì của Zalo | không có khối Zalo nào ở Quỹ hàng để giữ hay bỏ | quyền tìm và mời không rộng hơn quyền đọc số chủ nhà |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới; hàng ZL-3 chỉ mở khối có sẵn của ZL-4 cho Trưởng nhóm, không đổi dáng |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | data-grid-editing-6 | evidence/reui/data-grid-editing-6.png | x |
| màn | data-grid-columns-3 | evidence/reui/data-grid-columns-3.png | |
| màn | data-grid-virtualization-1 | evidence/reui/data-grid-virtualization-1.png | |

Không chọn lại khối của màn: ba ứng viên và lựa chọn là của hàng 4, ảnh chép từ `_acceptance/so-chu-nha/evidence/reui/`.

## Màn contacts

Trưởng nhóm thấy cột «Zalo» và khối «người Zalo» mà ZL-4 đã dựng cho Đầu chủ. Không khối mới, không đổi dáng. Bảng so với màn mẫu điền ở bước dựng.

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/lien-he.md | luật «Nhà Liên hệ chỉ cho Đầu chủ (người mình giữ) và Trưởng nhóm (cả sàn)» | Trưởng nhóm có cột «Zalo» và khối «người Zalo» trên cả sàn | không có khối Zalo nào ở Quỹ hàng để giữ hay bỏ | Quản trị sàn không đọc Liên hệ nên không có phần này |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | theo mẫu | màn Liên hệ theo mẫu Lưới từ hàng 13a (`design/patterns/luoi.md` ghi `Màn: inventory`); hàng ZL-3 chỉ mở cột và khối có sẵn của ZL-4 cho Trưởng nhóm |

## Màn inbox

Hàng này thêm ba chỗ, ô người phụ trách, phần người lạ và mở khoá sau khi gọi vào màn của ZL-2; không đổi khung ba vùng. Ma trận trạng thái và bảng khối điền ở bước dựng.

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| chưa có trang — Quỹ hàng không có hộp thư Zalo | không có | không có gì để giữ | không có gì để bỏ | Giao cuộc và mở cho Trưởng nhóm là việc mới của kho này |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| inbox | màn mẫu mới | Hộp thư là màn mẫu của họ Hộp thư do hàng ZL-2 mở; hàng ZL-3 thêm phần vào vùng danh sách và đầu cuộc trò chuyện, không đổi khung |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | app-shell-20 | evidence/reui/app-shell-20.png | x |
| màn | app-shell-4 | evidence/reui/app-shell-4.png | |
| màn | ai-chat-1 | evidence/reui/ai-chat-1.png | |

Không chọn lại khối của màn: ba ứng viên và lựa chọn là của hàng ZL-2, ảnh chép từ `_acceptance/hop-thu-doc-va-tra-loi/evidence/reui/`.
