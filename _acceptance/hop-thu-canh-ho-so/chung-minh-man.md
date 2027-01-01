# Chứng minh màn — hop-thu-canh-ho-so

Hàng này chỉ đổi một việc ở Hộp thư trên máy tính: hồ sơ căn đứng cạnh để ghi cuộc gọi thì danh sách cuộc và cột căn tạm cất. Chữ, nút, trạng thái và khung ba vùng giữ nguyên.

## Màn inbox

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| chưa có trang — Quỹ hàng không có hộp thư Zalo | không có | không có gì để giữ | không có gì để bỏ | Ghi cuộc gọi từ một tin là việc của hàng ZL-6 |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| inbox | màn mẫu mới | Hộp thư là màn mẫu của họ Hộp thư do hàng ZL-2 mở; hàng này thêm một câu vào bản đồ khuôn, không đổi khung |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | app-shell-20 | evidence/reui/app-shell-20.png | x |
| màn | app-shell-4 | evidence/reui/app-shell-4.png | |
| màn | ai-chat-1 | evidence/reui/ai-chat-1.png | |

Không chọn lại khối của màn: ứng viên và lựa chọn là của hàng ZL-2, ảnh chép từ `_acceptance/mo-khoa-gui-khong-trung-nut/evidence/reui/`.

### Ma trận trạng thái

Ma trận của cả màn là của các hàng trước. Bảng này nói về lúc hồ sơ đứng cạnh cuộc trò chuyện.

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | không áp | hai cột tạm cất không đọc dữ liệu nào thêm |
| Trống | không áp | «Sửa» chỉ có dưới một tin đã có gợi ý |
| Không có dòng nào khớp | không áp | danh sách đang cất; tìm và lọc không đổi |
| Lỗi | không áp | hàng này không gọi máy chủ; lỗi khi lưu là của hồ sơ căn, không đổi |
| Một phần hỏng | không áp | không có thao tác trên nhiều dòng |
| Chữ dài | đạt | tests/e2e-db/hop-thu-canh-ho-so.spec.ts (cuộc có mười một tin, cuộn được; tin vừa trả lời nằm trọn trong màn) |
| Không đủ quyền | không áp | ai không có «Sửa» thì không mở hồ sơ từ đây; quyền không đổi |
| Xung đột khi lưu | không áp | việc lưu là của hồ sơ căn, không đổi |
| Phiên hết hạn | không áp | việc lưu là của hồ sơ căn, không đổi |
| Mất mạng khi lưu | không áp | việc lưu là của hồ sơ căn, không đổi |
| Link hết hạn | không áp | chỉ trang khách có link |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| Button | trong-kho | | | | nút bật cột căn, ẩn khi hồ sơ đứng cạnh |
