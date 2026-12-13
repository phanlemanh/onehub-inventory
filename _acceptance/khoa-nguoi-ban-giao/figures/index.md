# Hình tại điểm quyết định — khoa-nguoi-ban-giao

| Điểm | Đếm | Hình |
|---|---|---|
| Hỏi-1 · tách ba việc thêm sang 18c | dưới ngưỡng: 1 nhánh, không chuỗi bước | — |
| Hỏi-2 · khoá đi trước bàn giao | 5 bước nối tiếp, 2 vai, 2 nhánh (bàn giao / hoàn tác) | luong-khoa-ban-giao |
| Hỏi-3 · một người nhận mỗi loại | dưới ngưỡng: 1 lựa chọn | — |
| Hỏi-4 · bàn giao qua hàm hẹp | dưới ngưỡng: 2 bảng trong một giao dịch, không rẽ nhánh | — |

## Đề bài — luong-khoa-ban-giao

- Loại hình: swimlane, hai làn «Quản trị sàn» và «Trưởng nhóm», thêm làn «Người đã nghỉ».
- Nút: Khoá trên Thành viên → người nghỉ rơi khỏi sàn (phiên, đăng nhập, mọi thao tác bị chặn) → dòng hiện ở Cài đặt › Bàn giao «N căn · M khách» → hộp Bàn giao (người nhận căn là Đầu chủ, người nhận khách) → đã bàn giao, 0 căn 0 khách đứng tên người nghỉ.
- Nhánh: «Hoàn tác» trả về những dòng người nhận chưa đổi; «Mở khoá» cho người vào lại, đồ đã bàn giao ở lại người nhận.
- Nhãn bằng chữ tiếng Việt; tên người dùng [Tên].
- AC liên quan: AC-1, AC-2, AC-5, AC-6, AC-8.
