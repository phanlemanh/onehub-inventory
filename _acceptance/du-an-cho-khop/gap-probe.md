---
slug: du-an-cho-khop
at: 2026-12-19T14:34:51Z
verdict: findings
p0: 3
p1: 3
p2: 0
---

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P0 | decisions + contract | Khớp nhầm không có đường sửa, và sổ không có dòng nào cho việc cắt hoàn tác | Khớp «OCP» vào Ocean Park 2 thay vì 1: khớp lại bị từ chối, gỡ cũng bị từ chối, từ đó ai gõ «OCP» cũng ra dự án sai | Ca khớp nhầm, gỡ tên, gán lại, gõ lại tên cũ | human-gate1: thành Hỏi-5. AC-9 cho gỡ tên đã khớp, E13 thêm ca ấy, hai dòng sổ mới |
| P0 | decisions + contract | Chữ tự do sàn gõ ra bản gửi khách mà không hỏi chủ kho (luật SP-4) | Gõ lẫn lời nội bộ vào tên dự án thì khách đọc được nguyên câu | Tên dự án ở trang gửi khách theo lối đã chọn, có đối chứng dương | human-gate1: thành Hỏi-6. AC-4 và E6 nêu đích danh trang gửi khách |
| P0 | decisions + evals | Câu trích không quyết ngưỡng 60 giây; đo tại máy không thấy độ trễ mạng | Bản hỏi từng mã vẫn xanh tại máy rồi hết giờ trên bản thật | Đếm số câu truy vấn ở 150 và 1.500 căn | fixed: dòng sổ mới thay dòng 60 giây; AC-6 và E9 đo số câu truy vấn, giây chỉ là số phụ |
| P1 | design + contract + evals | Thiếu ca khớp chạy cùng lúc với thêm hay gán căn vào chính dự án ấy | Căn ghi sau lượt quét bị kẹt lại, khớp lần hai thì bị từ chối | Lặp 20 lần, 0 căn bị bỏ lại | fixed: AC-6 chốt căn nhận luôn dự án của danh mục; E9 thêm ca; thiết kế nói khoá cùng dòng |
| P1 | evals + contract | Quyền khớp và gán chỉ đo ở giao diện; lệch về Quản trị sàn; AC-9 thiếu nhãn xuyên lớp | Cửa khớp quên kiểm vai thì Đầu khách chuyển được cả dự án | Ma trận bốn vai × hai cửa | fixed: E9 thêm ma trận, E8 thêm Quản trị sàn, AC-9 và E13 gắn nhãn, dòng sổ vai viết lại |
| P1 | contract | E14 cho đổi bài cũ theo một bảng chưa có trong Notes | Chủ kho ký một danh sách ngoại lệ còn trống | Bảng có từng dòng | fixed: thêm bảng «Bài cũ đổi», bốn tệp, dòng đã đọc trên gốc của hàng |
