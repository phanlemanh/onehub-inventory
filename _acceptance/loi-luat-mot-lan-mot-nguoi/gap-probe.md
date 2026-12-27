---
slug: loi-luat-mot-lan-mot-nguoi
at: 2026-12-24T04:35:28Z
verdict: findings
p0: 0
p1: 3
p2: 4
---

# Phản biện context sạch — loi-luat-mot-lan-mot-nguoi

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P1 | decisions | Dòng chép lời chủ kho mang dấu của một lời duyệt ở chính hồ sơ này | Thẻ hiện chủ kho đã quyết khi hồ sơ chưa ai duyệt; câu trả lời thật làm phép đo đỏ | Dòng chép là dòng thiết kế, không có người quyết; phép đo tìm theo mã dòng | fixed: đổi dòng sổ và do.mjs |
| P1 | rang | Dấu hiệu chỉ so với chữ máy viết | Gõ sai ở cả hai chỗ thì phép đo vẫn xanh | Sổ ghi nguyên dấu hiệu và mã bản của trang đã duyệt | fixed: do.mjs so thêm với sổ, thêm một bản phá |
| P1 | contract | Hẹn ghi ở trang quyết định của ZL-2 mà kế hoạch ZL-2 không có việc ấy | Trang 0096 mãi nói luật chưa cấm gửi hàng loạt | Việc 4 của kế hoạch ZL-2 nêu tên trang 0096 | fixed: thêm vào kế hoạch ZL-2, hợp đồng nói rõ khoảng hở |
| P2 | contract | Chưa khai chính phép đo của hồ sơ này sẽ đỏ ở lần sửa luật sau | Người sau tưởng luật bị sửa trái phép | Một dòng Known limits | fixed |
| P2 | decisions | Giờ duyệt ghi hai kiểu | Khó đối chiếu với nhật ký | Một giờ, nêu nguồn | fixed: 11:07:41, theo nhật ký phiên |
| P2 | contract | Bối cảnh chỉ nói câu, không nói dấu hiệu | Người đọc không biết phần tự dò cũng đổi | Nêu cả hai | fixed |
| P2 | rang | Bản sao git nông làm phép đo văng lỗi thô | Đọc nhầm thành trượt tiêu chí | Lời báo có tên | fixed: do.mjs nói cần đủ lịch sử |
