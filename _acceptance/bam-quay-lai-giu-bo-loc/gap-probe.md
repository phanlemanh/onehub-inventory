---
slug: bam-quay-lai-giu-bo-loc
at: 2026-12-26T23:16:00Z
verdict: findings
p0: 2
p1: 6
p2: 1
---

Một tác tử tươi đọc hồ sơ và mã, không thấy hội thoại, không chạy gì. Máy soạn xét từng mục trên mã rồi sửa hồ sơ.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | contract, design | AC-7 đòi giữ chữ, AC-10 lại dựng lưới mới khi bấm mục «Bảng hàng» | Lọc, mở hồ sơ, gõ dở, bấm mục ấy: hôm nay còn chữ, sau hàng này mất mà không hỏi | `grid-visit.tsx`, `record-panel.tsx` | fixed: AC-10 hỏi trước bằng câu hỏi có sẵn của hồ sơ; E12 |
| P0 | evals, design | «Tất cả hàng» có hai đường mã, hồ sơ coi là một | Đang lọc theo dự án thì đường ấy có thêm một bước quay lại; luật mới dựng lưới mới nên mất cách sắp xếp | `use-geo-place.ts`, `second-column.tsx` | fixed: Coverage, design.md, E4, E5 tách hai đường; mục lọc tại chỗ báo địa chỉ của nó cho `GridVisits` |
| P1 | contract | Mở hồ sơ cũng thêm một bước quay lại, chưa kê | Mở hồ sơ, đổi bộ lọc, quay lại để đóng hồ sơ: luật mới bỏ mất bộ lọc vừa chọn | `record-panel.tsx` | fixed: lưới giữ như đang thấy, E5; phần địa chỉ lệch khai giới hạn ở Notes |
| P1 | design | Chưa nói đọc địa chỉ từ nguồn nào | Đọc `window.location` lúc đang chuyển thì thấy địa chỉ cũ | bản cài của Next | fixed: đọc bằng `useSearchParams`; dòng phá ở E8 |
| P1 | design | Bấm mục đang sáng sau khi đã quay lại: bản máy chủ không đổi nên khối không đưa bản mới | Danh sách vẫn lọc sau khi bấm | `inventory-grid.tsx:350` | fixed: khối nghe cả tín hiệu bấm lại; E5 |
| P1 | evals | Ca gõ dở rồi ghi cuộc gọi ở 1440 không bấm được như đã viết | Ca dừng ở câu hỏi bỏ thay đổi | `tests/mot-khoi-mot-kieu/page.test.tsx` | fixed: E5 tách cách làm theo khổ |
| P1 | design | Bài `tests/inventory-page.test.tsx` chưa nêu | Năm chỗ tìm lưới trong cây trang sẽ đỏ | bài ấy | fixed: khối nhận lưới làm phần tử con, bài giữ nguyên |
| P1 | evals | Căn chờ khớp: chưa nói sang màn nào | Sang trang cài đặt cạnh rồi quay lại có thể hiện lọc cũ | `company-layer/page.tsx` | fixed: E1 đo cả hai nơi đến |
| P2 | design | Tính cả ô lọc của cột thì phím gõ nhanh rồi xoá có thể bị hiểu là sang địa chỉ khác | Lưới dựng lại lúc đang gõ | `grid-visit.tsx` | fixed: E6 thêm ca đơn vị, E5 thêm ca gõ nhanh |
