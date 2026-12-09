---
slug: gui-link
at: 2026-12-07T20:12:27Z
verdict: findings
p0: 2
p1: 3
p2: 0
---
## Findings
| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | design | Không nói link mở ra gì khi hàng 16 có trước hàng 17 | Khách mở link gặp trang không tìm thấy, không bài nào đỏ | Ghi giá của lối khuyên ở Hỏi-3 hoặc thêm câu hỏi giữ sau cờ | fixed: Hỏi-3 ghi giá của lối khuyên (trang không tìm thấy trên bản thử tới khi 17 vào; production cần chủ kho duyệt, MVP nghiệm thu một lần cuối lộ trình) |
| P0 | design | Dòng sổ «không lưu tin» trích luật ẩn, câu trích không quyết lựa chọn | Thẻ trình như máy đã quyết, chủ kho không thấy lối lưu tin còn sống | Tách dòng, phần không lưu thành câu hỏi | fixed: d-16 thay d-8 (chỉ phần luật ẩn), Hỏi-5 d-17 là câu hỏi cho chủ kho |
| P1 | evals | E1 đọc cột listing_count không có trong thiết kế | E1 đỏ oan hoặc số căn giữ hai chỗ | Đếm dòng share_link_listing | fixed: E1 đếm dòng căn, GET trả listingCount đếm từ dòng; sổ d-19 |
| P1 | contract | Đổi lựa chọn sau khi tạo link không có AC | Khách nhận bộ căn cũ | Thêm vào AC-2 và E2 kèm chiều đỏ | fixed: AC-2 thêm vế, E2 thêm ca L1/L2 và chiều đỏ 'old link shared after the pick changed'; sổ d-18 |
| P1 | evals | Màn Đã gửi không có ảnh chụp và axe ở bốn khổ | Màn trống hay không đủ quyền vỡ ở 414, 1024 hay chế độ tối mà không ai thấy | Mở rộng AC-7 và E7 sang màn Đã gửi | fixed: AC-7, E7 phủ năm trạng thái Đã gửi kể cả không đủ quyền, bốn khổ, axe sáng tối |
