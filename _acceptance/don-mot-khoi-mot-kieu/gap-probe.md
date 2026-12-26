---
slug: don-mot-khoi-mot-kieu
at: 2026-12-24T14:20:00Z
verdict: findings
p0: 3
p1: 5
p2: 4
---

Một tác tử tươi đọc hồ sơ và mã, không thấy hội thoại. Máy soạn kiểm lại từng mục trên mã trước khi sửa.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | contract | Câu ở màn trống Đã gửi gọi một nút không có ở Bảng hàng | Người dùng tìm «Gửi căn», không thấy | So tên nút trong câu với nút thật | fixed: AC-4 ghi trọn câu với «Gửi cho khách», E3 |
| P0 | contract | Thêm «…» ở Đăng nhập đảo câu đã ký mà không kê | Chủ kho duyệt mà không biết | Bảng «Hành vi đã ký bị đổi» | fixed: thêm dòng |
| P0 | contract | Còn nhóm chọn một nằm ngoài bảng | Chủ kho tưởng đã hết | Bảng «Màn cùng khối» | fixed: kê đủ, mỗi nơi giữ có lý do |
| P1 | design, evals | Ba bài cũ sẽ đỏ chưa nêu | Vỡ ở cuối lượt chấm | Trọn bộ bài | fixed: design.md, E10 |
| P1 | contract, evals | Giá sàn thiếu trong trạng thái Gọi | Gõ giá sàn rồi đóng là mất | 32 ô | fixed: AC-6, E5 |
| P1 | contract | Khung chờ hứa đúng bố cục, khối chỉ vẽ dòng chờ chung | Đo 1 px đỏ | Mép trên khung | fixed: AC-10 nói đúng mức, E9 |
| P1 | design | Khối hành động dòng chưa nhận ba mục cùng một quyền | Trùng khoá, lạc con trỏ | Ca menu | fixed: design.md, AC-11, E9 |
| P1 | evals | Đo ngày bằng chuỗi khác chuỗi máy chủ trả | Bài xanh mà màn hiện dấu trống | Chuỗi từ Postgres | fixed: E7, design.md |
| P2 | contract | Hai câu đã ký nữa bị đổi chưa kê | Như dòng hai | Bảng | fixed: thêm hai dòng |
| P2 | evals | Kết quả gọi dựng ở hai nơi, chỉ đo một | Nơi kia vỡ hàng ở 360 | Hai lối vào | fixed: AC-1, E1, E2 |
| P2 | contract | Vai xem mà không gửi chỉ có ở sàn mẫu | Hiểu nhầm có vai ấy | — | fixed: bỏ khỏi AC-4, ghi ở design.md |
| P2 | contract | Tách NQ-F thì NQ-C chưa trả «cùng chỗ lưu» | Tưởng hàng đã trọn | Câu ở Hỏi-1 | fixed: Notes, trang cổng |
