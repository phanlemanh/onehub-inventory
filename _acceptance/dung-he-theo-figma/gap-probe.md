---
slug: dung-he-theo-figma
at: 2026-12-01T19:01:27Z
verdict: findings
p0: 2
p1: 3
p2: 0
---

# Phản biện context sạch — dung-he-theo-figma

Một tác tử tươi, chỉ đọc design doc, hợp đồng, evals, sổ quyết định và tệp bài học (claim-scan). Một lượt, không chấm lại.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P0 | design | Hai (nay ba) chỗ kho giữ vì tương phản được máy chốt bằng căn cứ mục tiêu, trong khi câu luật chỉ loại giá trị Figma dưới ngưỡng, không quyết giữ giá trị nào; không có câu trên phiếu | Chủ kho duyệt 13 câu mà không biết màu chính tối và vòng tiêu điểm đã lệch Figma | Câu chỉ-người với khuyến nghị và lối khác, trình cùng phiếu; AC-6 theo lời trả lời | fixed: thêm câu figma-contrast-holds lên phiếu (decide --ask), AC-6 viết theo lời, dòng sổ thay dòng cũ |
| P0 | contract | Bỏ coverage-scan với lý do vòng tròn; bo góc 8px kéo theo bo góc thẻ 12px không tiêu chí nào đo | Chủ kho lấy 8px, bo góc thẻ 12px không ai đo, E5 xanh oan | Ma trận câu × lời × vai viết trước, kê vai bo góc thẻ | fixed: ma trận câu × lời × vai × chế độ cho đủ 14 câu ghi ở evals; bo góc riêng của thẻ có tên ở Ngoài phạm vi (đổi linh kiện), AC-2 tính nó là có tên. Bỏ quét giữ nguyên — lý do mới không đổi không gian tiêu chí |
| P1 | contract | Danh sách chỗ giữ không khép; AC-3 kéo sidebar-primary, sidebar-ring vào câu xám | Chủ kho lấy figma-neutral-roles, AC-3 buộc sidebar-primary tối bằng #0246ff, AC-4 đỏ | Ma trận tính tương phản mọi cặp với giá trị Figma, rút danh sách chỗ giữ | fixed: ma trận rút danh sách chỗ giữ từ tỉ lệ (máy đo ra thêm màu lỗi tối 4.05:1); AC-3 loại vai họ màu chính và chỗ AC-6 giữ |
| P1 | evals | Ca đỏ thứ hai của E6 không dựng được: sau cổng không còn câu chờ, và keep với stylesheet chưa đổi là xanh | E6 lỗi hay đỏ oan ở S4 | Lật lời một câu đã trả lời, giữ stylesheet, thông điệp ghim | fixed: E6 đổi ca đỏ thành lật lời một câu đã trả lời, thông điệp ghim tên câu, vai, chế độ |
| P1 | evals | E13 hỏi màu khớp lời trả lời mà không có lời trả lời hay mã đích trong tệp của nó; 360 thanh bên thu gọn | Người chấm ghi khớp theo cảm giác | Thêm design/waiting và ma trận vào paths, bảng mã đích, mở thanh bên ở 360, dữ liệu đủ sáu trạng thái | fixed: E13 có paths design/waiting/** và rang/**, so getComputedStyle với bảng mã đích của matrix.mjs --bang, thanh bên mở ở 360, dữ liệu đủ sáu trạng thái |
