---
slug: cham-hai-lan-khong-doi-gia
at: 2026-12-25T22:08:54Z
verdict: findings
p0: 0
p1: 4
p2: 1
---

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P1 | contract, evals | Lời hứa giữ phím nói cho cả ba chỗ mà hai bảng giá không có tiêu chí hay phép đo | Giữ Enter ở «Lưu» của bảng gọi, câu hỏi mở rồi tắt, không ai biết dừng ở đâu | Ba điểm bắt đầu × hai lần và giữ 30 lần lặp | fixed: AC-3 thêm vế giữ phím và giá đã gõ còn nguyên, E1 thêm ma trận và phép phá |
| P1 | contract, evals, design | Chưa có ca bàn phím đóng lại giữa hai lần chạm | Chạm «Lưu», bàn phím đóng, bảng tụt xuống, lần chạm hai rơi ra nền và đóng bảng, mất giá đã gõ | Đổi chiều cao khung giữa hai lần chạm, cùng toạ độ | fixed: AC-4 thêm vế, E1 thêm ca ở 360 và 414; dựa vào câu hỏi của NQ-B, ghi ở Notes |
| P1 | decisions, contract | «Thôi» của bảng gọi đổi nghĩa mà sổ không ghi | Người duyệt tưởng không đổi gì rồi ký; bài đã ký có thể đỏ | Liệt kê bài đã ký bấm «Thôi» | fixed: rút lại, «Thôi» giữ y như hôm nay; đọc năm tệp bài đã ký, không bài nào bấm «Thôi» lúc câu hỏi giá đang mở |
| P1 | decisions, evals, design | Căn cứ chặn phím lặp chưa được đo | Bỏ chặn lặp mà bài vẫn xanh thì E2 trượt chiều đỏ | Giữ phím trên bản chỉ có focusCancel, ghim trạng thái đầu | fixed: E2 ghim trạng thái đầu «Đang bán», sổ và design viết lại thành điều phải đo trước khi viết mã |
| P2 | contract, decisions | OOS-1 không nêu khổ đã đo | Chế độ gọi mở được trên điện thoại thì lọt | Đo ở 360 và 414 | fixed: OOS-1 nêu 1024 và 1440; đọc mã, chế độ gọi cần vùng làm việc rộng từ 800, hẹp hơn thì mở bảng gọi, đã nằm trong AC-2 |
