---
slug: giu-chu-khi-ho-so-dung-lai
at: 2027-01-01T01:30:00Z
verdict: findings
p0: 2
p1: 2
p2: 6
---

Một tác tử tươi đọc hồ sơ và mã, không thấy hội thoại, không chạy gì. Máy soạn xét từng mục trên mã rồi sửa hồ sơ.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | contract | AC-8 đòi «hồ sơ đóng» ở mọi ca đổi người | Người mới cùng sàn, căn còn: địa chỉ vẫn mở đúng căn ấy | `data-region.tsx`, địa chỉ `?record=` | fixed: AC-8 sửa lời, Notes nêu cho Cổng Bằng chứng; ca «another person of the same brokerage» ở E4 |
| P0 | design | Ngăn gọi và ô sửa nhanh giá của điện thoại không khai chữ với khung | Căn bị gỡ khi đang gõ ở hai ngăn ấy: khung hiện mà không có chữ | `call-result.tsx`, `quick-edit.tsx` | fixed: cả hai khai chữ; AC-6 và Khổ thêm 390; E4, hai dòng phá ở E8 |
| P1 | design | Chưa nói ngăn gọi ghi cho lần chào nào | Đang xem lần chào cũ mà ghi cuộc gọi: ghi nhầm vào lần chào cũ | `listing-record.tsx` | fixed: ngăn lấy lần chào của dòng; E2 |
| P1 | evals | Ba tệp bài cũ dựng riêng chân hồ sơ | Chân không còn vẽ ngăn thì các bài ấy đỏ | bài ghi cuộc gọi | fixed: chân đứng một mình thì tự vẽ ngăn; E7 |
| P2 | contract | Tự gỡ một căn người khác vừa gỡ | Vừa có lời báo ở góc vừa có khung, AC-6 với AC-9 nói khác nhau | `inventory-grid.tsx` | fixed: một câu ở Notes |
| P2 | evals | Lời nhắn ở góc tắt khi khung hiện mà không có chiều đỏ | Bỏ chỗ tắt thì bài vẫn xanh | `inventory-grid.tsx` | fixed: dòng phá ở E8 |
| P2 | contract | Đóng ngăn sau khi xoay: bàn phím đi đâu | Nút cũ đã được vẽ lại, bàn phím rơi về đầu trang | `call-footer.tsx` | fixed: AC-4, E2, dòng phá ở E8 |
| P2 | design | Đóng khung căn bị gỡ: bàn phím đi đâu | Dòng không còn nên không có chỗ trả | `returnFocusToCell` | fixed: về vùng bảng; E4, dòng phá ở E8 |
| P2 | contract | Khung soạn căn mới mở bằng liên kết rồi bấm dự án | Cùng đường mất chữ với AC-5 mà chưa kê | `second-column.tsx` | fixed: AC-5, E3 |
| P2 | design | Việc đang mở ghi ở kho chung có thể sống qua lần đổi người | Người sau thấy ngăn tự mở | `call-mode-store.ts` | fixed: việc đang mở sống trong ngăn, hết cùng hồ sơ; dòng phá ở E8 |
