---
slug: bai-man-sinh-chay-song-song
at: 2026-12-22T23:35:52Z
verdict: findings
p0: 2
p1: 3
p2: 0
---

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | design | Sổ ghi máy tự loại lối tách bốn tệp, trong khi lối ấy đã chạy thật và một dòng khác lại đưa nó cho người chọn; cùng dạng [nap-tep-co-khong-giu-chu#F1] | Chủ kho đổi một lối đã chứng lấy một lối mới thử liệt kê mà không biết | Hai lối nằm trong một câu hỏi, kèm bằng chứng và giá của từng lối | đã sửa: dòng sổ mới thay hai dòng cũ; điều 4 ở Context; Hỏi-1 trên thẻ |
| P0 | contract | Hợp đồng thêm điều kiện «máy yên» vào mức 24 phút mà không nói đây là thu hẹp | Chủ kho ký là đạt nhưng lượt chấm thật vẫn trên 24 phút | Một câu hỏi riêng; số lúc đang tải nằm ở đầu hợp đồng | đã sửa: Hỏi-2 trên thẻ; điều 2 ở Context; AC-4 in kèm giờ của lượt chấm |
| P1 | contract | Không nói ước lạc quan, giá hai giờ khe, hạn 27/12 và các lối khi trượt | Trượt sát hạn, chủ kho phải quyết gấp mà không biết trước | Điều 1 nêu đủ bốn ý; lượt thử trên mini có mức dừng | đã sửa: điều 1 ở Context; mục «Các bước và chỗ dừng» |
| P1 | evals | Bấm giờ trước lượt chấm còn ba kẽ: bỏ cả bộ lượt rồi đo lại, cây chưa commit, cả bốn lượt cùng thiếu bài | Nộp bộ lượt đẹp hoặc bộ đo thiếu 400 bài mà vẫn xanh | Sổ lượt chỉ thêm, đọc từ lịch sử git; phiếu ghi cây sạch; so với danh sách bài của commit | đã sửa: E3, E4 và ba chiều đỏ mới |
| P1 | evals | Không nêu sổ có bao nhiêu màn, bao nhiêu không được phủ; câu lộ trình đổi mà không nói sửa ở đâu | Một màn rơi khỏi danh sách được phủ mà bài gác vẫn xanh | Đọc màn thẳng từ sổ; ghim 15 màn; chiều đỏ bỏ một màn | đã sửa: AC-1, E1; lộ trình do giám sát sửa ở phiên giữ nó. Chiều đỏ ở khối giao màn không cần: khối chỉ có một bài nên không thể bị xé |
