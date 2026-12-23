---
slug: gia-so-tran-dung-don-vi
at: 2026-12-23T22:59:47Z
verdict: findings
p0: 3
p1: 2
p2: 0
claims_input: ok
---

# Phản biện context sạch — gia-so-tran-dung-don-vi

Người phản biện chỉ đọc bản thiết kế, hợp đồng, bộ đo, sổ quyết định, luật sản phẩm và bài học hồ sơ trước. Không đọc mã.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P0 | contract, evals | Tiêu đề giá thuê có chữ «nghìn» rơi vào luật nhân 1.000 | «Giá thuê (nghìn đồng)», ô 25.000.000: hôm nay 25 triệu, sau hàng này 25 tỷ, không hỏi | Mọi chữ thuê × cách viết «nghìn» | fixed: AC-2 loại tiêu đề thuê; E1b thêm ca và chiều đỏ; ca không có chữ thuê nêu ở Hỏi-1 |
| P0 | contract, decisions | Chọn «Đồng» ở cột mỗi m² với ô tự ghi đơn vị: AC-3 và AC-6 cho hai đáp án, sổ ghi máy quyết | Cột «Giá/m2», ô «75 triệu», người chọn «Đồng»: 75 triệu thành giá cả căn | Ca chọn «Đồng» × «Giá/m2» × «75 triệu» | fixed: AC-3 thắng, thành một vế của Hỏi-2; E1f thêm ca |
| P0 | decisions, contract | Mốc 100 triệu ghi là máy suy ra, nhưng câu trích chỉ đỡ phép nhân ở cột nghìn | Cột tiền thuế ô 232.500.000 thành giá căn; «Giá thuê (triệu)» ô 25.000.000 đang đúng thành câu hỏi | Ca tiền thuế lớn; ca thuê ghi triệu | fixed: hai mốc thành Hỏi-3; AC-5 hỏi mọi số trần; AC-4 giữ giá thuê như hôm nay |
| P1 | contract, evals | Không ghi luật nào thắng khi một ô khớp hai tiêu chí | Người chọn «Tỷ», cột «Giá (nghìn đồng)», ô 4.650.000: AC-1 đòi hỏi, AC-2 đòi 4,65 tỷ | Bảng chéo người chọn × tiêu đề × ô | fixed: câu thứ tự ở Context, luật 0–6 ở thiết kế; E1 thêm bảng chéo và chiều đỏ |
| P1 | evals | Chiều đỏ của E4 có thể không đỏ khi mọi lượt cùng một kiểu viết | Bản tính theo từng lượt vẫn ghi 4,65 tỷ ở cả hai lượt, E4 xanh trên bản hỏng | Tệp có một số lớn chỉ ở lượt cuối | fixed: E4 thêm tệp B, bản phá chạy trên tệp B |
