# Chứng minh màn — mo-khoa-gui-khong-trung-nut

Trên điện thoại, hàng này dời nút «Mở khoá gửi» xuống dưới câu lý do khoá và đặt hai nút của hộp ấy cạnh nhau. Khung ba vùng, chữ và các trạng thái của màn giữ nguyên.

## Màn inbox

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| chưa có trang — Quỹ hàng không có hộp thư Zalo | không có | không có gì để giữ | không có gì để bỏ | Mở khoá sau khi gọi là việc của hàng ZL-3 |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| inbox | màn mẫu mới | Hộp thư là màn mẫu của họ Hộp thư do hàng ZL-2 mở; hàng này không đổi khung |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | app-shell-20 | evidence/reui/app-shell-20.png | x |
| màn | app-shell-4 | evidence/reui/app-shell-4.png | |
| màn | ai-chat-1 | evidence/reui/ai-chat-1.png | |

Không chọn lại khối của màn: ứng viên và lựa chọn là của hàng ZL-2, ảnh chép từ `_acceptance/hop-thu-giao-va-quyen/evidence/reui/`.

### Ma trận trạng thái

Ma trận của cả màn là của ZL-2 và ZL-3. Bảng này nói về hộp «Mở khoá gửi».

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | src/modules/messaging/ui/inbox/unlock.test.tsx (đang đọc số: chỉ có «Đóng» bấm được, chỗ của nút xác nhận giữ trống) |
| Trống | không áp | hộp chỉ mở từ một cuộc đang khoá |
| Không có dòng nào khớp | không áp | hộp không có danh sách |
| Lỗi | đạt | src/modules/messaging/ui/inbox/unlock.test.tsx (không đọc được số: nói ra, chỉ còn «Đóng») |
| Một phần hỏng | không áp | mỗi lần bấm chỉ mở khoá một cuộc |
| Chữ dài | đạt | tests/e2e/mo-khoa-cho-bam.spec.ts (câu lý do khoá dài nhất ở 21 khổ màn) |
| Không đủ quyền | đạt | src/modules/messaging/ui/inbox/unlock.test.tsx (máy chủ từ chối: nói ra, không còn nút xác nhận) |
| Xung đột khi lưu | đạt | src/modules/messaging/ui/inbox/unlock.test.tsx (đồng nghiệp đã mở khoá trước: không ghi thêm) |
| Phiên hết hạn | đạt | src/modules/messaging/ui/inbox/unlock.test.tsx (hết phiên: nói ra, không ghi) |
| Mất mạng khi lưu | đạt | src/modules/messaging/ui/inbox/unlock.test.tsx (hỏi lại cùng mã) |
| Link hết hạn | không áp | chỉ trang khách có link |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| FormDialog | trong-kho | | | | thêm hai lựa chọn, mặc định tắt |
| Button | trong-kho | | | | |
