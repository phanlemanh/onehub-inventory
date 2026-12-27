# Chứng minh màn — hop-thu-doc-va-tra-loi

Màn mẫu của họ mới Hộp thư (`inbox`). Dáng của màn chủ kho chọn ngày 24/12 trên bản mẫu bấm được, nguyên văn «Chốt như vậy». Ảnh lối đã chọn: `evidence/loi-chon.png`.

## Màn inbox

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| chưa có trang — Quỹ hàng không có hộp thư Zalo | không có | không có gì để giữ | không có gì để bỏ | Hộp thư Zalo là việc mới của kho này (đợt zalo-1) |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| inbox | màn mẫu mới | Chưa họ nào vừa giữ một danh sách người vừa giữ một dòng tin và ô viết; chủ kho nhận họ mới ở Hỏi-5 («Duyệt trang mới», 24/12), họ đã vào sổ màn và màn này là màn mẫu của nó |

### Hướng

| Hướng | Ảnh | Chọn |
| --- | --- | --- |
| Ba vùng — danh sách, cuộc trò chuyện, cột căn của chủ nhà (gần `app-shell-20`) | evidence/loi-chon.png | chủ kho chọn 24/12 «Chốt như vậy» |
| Hai cột — căn của chủ nhà ở đầu cuộc trò chuyện (gần `app-shell-4`) | anh/cu-A-1440.png | không |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | app-shell-4 | evidence/reui/app-shell-4.png | không — thiếu cột căn |
| màn | app-shell-20 | evidence/reui/app-shell-20.png | dùng — ba vùng |
| màn | ai-chat-1 | evidence/reui/ai-chat-1.png | không — trò chuyện với máy, không có danh sách người |
| FillFrame | app-shell-4 | evidence/reui/app-shell-4.png | |
| FillFrame | app-shell-20 | evidence/reui/app-shell-20.png | |
| PaneState | empty-state-7 | evidence/reui/empty-state-7.png | |
| PaneState | empty-state-2 | evidence/reui/empty-state-2.png | |
| PaneSheet | sheet-2 | evidence/reui/sheet-2.png | |
| PaneSheet | sheet-9 | evidence/reui/sheet-9.png | |

Ba khối vẽ tay không chọn ứng viên nào; cả ba chỉ bọc thứ bộ kit đã cài. Chúng sinh ra lúc dựng, nên chủ kho chưa xem ở Cổng
Phạm vi: nêu ở Cổng Bằng chứng.

### Ma trận trạng thái

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | src/modules/messaging/ui/inbox/inbox-screen.test.tsx (loading: khung chờ của danh sách, hiện từ 1 giây) |
| Trống | đạt | src/modules/messaging/ui/inbox/inbox-screen.test.tsx (not-connected, empty, waiting: câu nói vì sao và ai làm gì tiếp) |
| Không có dòng nào khớp | đạt | src/modules/messaging/ui/inbox/inbox-screen.test.tsx (no-match: câu nêu tìm theo gì; lối thoát là nút xoá của chính ô tìm) |
| Lỗi | đạt | src/modules/messaging/ui/inbox/inbox-screen.test.tsx (error: câu ba phần và «Thử lại») |
| Một phần hỏng | đạt | src/modules/messaging/ui/inbox/inbox-screen.test.tsx (cửa hỏng khi đang đọc: tin đã đọc còn nguyên, dải báo nói có thể thiếu tin vừa tới; gap: nói rõ khoảng giờ có thể thiếu) |
| Chữ dài | đạt | tests/e2e/hop-thu.spec.ts (tên, tin và đường dẫn dài ở bốn khổ: không gì vượt cửa sổ, ô viết còn nguyên) |
| Không đủ quyền | đạt | tests/hop-thu-trang.test.tsx (ba vai kia không mở được màn); src/modules/messaging/ui/inbox/inbox-screen.test.tsx (forbidden; mất vai giữa chừng rồi cửa hỏng: không gì đã đọc hiện lại) |
| Xung đột khi lưu | đạt | src/modules/messaging/ui/inbox/inbox-screen.test.tsx (bấm «Xong» đúng lúc chủ nhà nhắn thêm: không đổi, nói lý do) |
| Phiên hết hạn | đạt | src/modules/messaging/ui/inbox/inbox-screen.test.tsx (hết phiên giữa chừng: tên, tin, ghi chú, căn mất khỏi màn; chữ đang viết còn để chép, lối đăng nhập quay về đúng cuộc) |
| Mất mạng khi lưu | đạt | src/modules/messaging/ui/inbox/inbox-screen.test.tsx (offline: băng trên màn, chữ còn nguyên, «Thử lại») |
| Link hết hạn | không áp | chỉ trang khách có link |

Đủ 36 trạng thái riêng của màn (bảng trong `design.md`) mỗi dòng một ca trong `inbox-screen.test.tsx`.

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| FillFrame | ve-tay | `tra.mjs app shell`, `inbox`, `chat`, `full height` (ghim 2026-11-11) | app-shell-4 | app-shell-4 là cả một khung ứng dụng; kho đã có App Shell và chỉ thiếu cách để một màn lấy đúng chiều cao nó để lại | |
| PaneState | ve-tay | `tra.mjs empty state`, `skeleton list` (ghim 2026-11-11) | empty-state-7 | empty-state-7 đứng một mình giữa trang với hai nút mời; đây là một vùng bên cạnh vùng khác, thường không có nút. Các trạng thái có sẵn của kho là của vùng bảng hay của cả trang | |
| PaneSheet | ve-tay | `tra.mjs side sheet` (ghim 2026-11-11) | sheet-2 | sheet-2 có ô tìm và danh sách trợ giúp; đây chỉ cần tiêu đề và đúng nội dung của cột phụ. Ngăn hồ sơ của kho là để sửa một căn, ngăn đáy là cho điện thoại | |
| Message | trong-kho | | | | |
| Bubble | trong-kho | | | | |
| MessageScroller | trong-kho | | | | |
| Avatar | trong-kho | | | | |
| Tabs | trong-kho | | | | |
| InputGroup | trong-kho | | | | |
| Button | trong-kho | | | | |
| Badge | trong-kho | | | | |
