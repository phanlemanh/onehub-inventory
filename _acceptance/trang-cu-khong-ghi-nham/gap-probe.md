---
slug: trang-cu-khong-ghi-nham
at: 2026-12-30T13:40:00Z
verdict: findings
p0: 1
p1: 4
p2: 2
---

## Findings

Dãy C phản biện thẻ phạm vi của So khung và tự soát hợp đồng với mã; không phải một tác tử độc lập.

| Sev | Artifact | Thiếu gì | Kịch bản fail | Xử lý |
| --- | --- | --- | --- | --- |
| P0 | thẻ phạm vi | Chữa ở khung chỉ rút ngắn khoảng ghi nhầm | Bấm trước khi tin đổi phiên tới, căn vẫn vào sàn khác | fixed: máy chủ từ chối (AC-1) |
| P1 | thẻ phạm vi | Chỉ kể đường tạo mới | Người cùng sàn đăng nhập, đổi giá ở trang cũ mang tên họ | fixed: mọi cửa ghi, AC-2 và AC-11 |
| P1 | contract | Ngắt Zalo không mang mã nào nên ngắt nhầm sàn | Quản trị hai sàn bấm Ngắt ở trang cũ | fixed: AC-6, AC-9 |
| P1 | contract | Bài trình duyệt xanh khi trang không gửi gì | Chữ mất vì tin đổi phiên, không lời ghi nào rời trang | fixed: đòi đúng một lời ghi rời trang |
| P1 | plan | Đo bằng next dev khác bản người dùng chạy | Lỗi chỉ có ở bản dựng lọt qua | fixed: bản dựng thật |
| P2 | contract | Tuyến ghi mới có thể quên phép so | Hàng sau thêm tuyến, không ai hay | fixed: AC-4 |
| P2 | contract | Trang mở trước ngày phát hành không mang dấu | Vẫn ghi nhầm tới khi tải lại | chủ kho nhận: cho qua, nêu ở Known limits |
