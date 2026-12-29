# Chứng minh màn — tra-loi-thanh-ket-qua-goi

Màn `inbox` và họ Hộp thư sinh ra ở ZL-2. Hàng này thêm một khối dưới tin, dùng chung cho Hộp thư và ngăn nhắn của Hôm nay, và một công tắc ở «Cài đặt › Zalo của sàn». Không màn nào đổi bố cục.

## Màn inbox

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| chưa có trang — Quỹ hàng không có hộp thư Zalo | không có | không có gì để giữ | không có gì để bỏ | Hộp thư Zalo là việc mới của kho này (đợt zalo-1) |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| inbox | màn mẫu mới | Chính màn mẫu của họ, chủ kho nhận ở ZL-2 ngày 24/12; hàng này chỉ thêm một khối dưới tin |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | app-shell-20 | evidence/reui/app-shell-20.png | x |
| màn | app-shell-4 | evidence/reui/app-shell-4.png | |
| màn | ai-chat-1 | evidence/reui/ai-chat-1.png | |

Không chọn lại khối của màn: ba ứng viên và lựa chọn là của hàng ZL-2, ảnh chép từ `_acceptance/hop-thu-doc-va-tra-loi/evidence/reui/`.

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| Item | trong-kho | | | | |
| Button | trong-kho | | | | |

Khối gợi ý là `Item` và `Button` ghép trong `src/modules/messaging/ui`, không thêm tệp vào `src/components`. Đã tra ReUI: gần nhất là `agent-activity-1` (duyệt, sửa, từ chối ngay trong dòng), nhưng nó là cả bảng theo dõi tác tử nên chỉ mượn cách đặt ba nút.

## Màn today

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| chưa có trang — Quỹ hàng không nối Zalo | không có | không có gì để giữ | không có gì để bỏ | Ghi câu trả lời từ tin nhắn là việc mới của kho này |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| home | màn mẫu mới | Hôm nay là màn mẫu của họ Trang chủ; gợi ý nằm trong ngăn nhắn của ZL-5, dòng việc không đổi. Chọn lối C ở Hỏi-2 thì dòng việc có ba nút, phải sửa màn mẫu |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | solution-users-8 | evidence/reui/solution-users-8.png | |
| màn | solution-agents-2 | evidence/reui/solution-agents-2.png | |

Khuyên giữ khung danh sách đang có (gốc `solution-users-8`), như ZL-5. Khối gợi ý mượn cách đặt ba nút của `agent-activity-1`.

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| CallResultPanel | trong-kho | | | | ngăn sẵn có, nhận thêm giá điền sẵn |

## Màn company-zalo

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| chưa có trang — Quỹ hàng không nối Zalo | không có | không có gì để giữ | không có gì để bỏ | Bật việc đọc tin cho cả sàn là việc mới của kho này |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| settings-page | theo mẫu | thêm một dòng cài đặt dưới phần số Zalo, không đổi bố cục |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| Switch | trong-kho | | | | |
| Item | trong-kho | | | | |

Trạng thái mới của ba màn vào sổ màn (`design/screens/`) khi dựng; các trạng thái sẵn có của từng màn giữ nguyên.
