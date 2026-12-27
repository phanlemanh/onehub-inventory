---
slug: nap-tep-che-so-ngan
at: 2026-12-26T00:40:00Z
verdict: findings
p0: 3
p1: 10
p2: 4
---

# Phản biện context sạch

Tác tử đọc hợp đồng, mã và bài đã ký ở `9796466ff`, thử biểu thức bằng `node -e`, không chạy bài kiểm nào. Người soạn đối chiếu lại (b3) trong mã và đo lại luật đã sửa trên 141 tệp mẫu. Phiên soát đọc lại bản sửa lần hai: 0 nặng, 4 vừa, 7 nhẹ, đã xử hết; năm dòng cuối của bảng.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | contract | Bài đã ký (b3) đòi «12345678» đi nguyên | Mã đúng hợp đồng mà bài cũ đỏ | E7 | fixed: khai ở Context và AC-7, duyệt cùng thẻ |
| P0 | contract | AC-1 che cả ngày và mã căn, trái AC-2, AC-3 | «09/10/2026» bị che | E1 | fixed: bảng sáu dạng được đi |
| P0 | contract | Chữ O, I trong tên cột không được đếm | «Sđt O243825OO12» đi nguyên | E6 | fixed: AC-6 đếm như ô |
| P1 | contract | O, I đứng liền nhau không được đếm | «38250OO» đi nguyên | E3 | fixed: đếm cả chuỗi |
| P1 | contract | Số trùng dạng ngày thật | «1900-12-12» đi nguyên | - | fixed: kê ở Còn hở 3 |
| P1 | contract | Số chia nhóm bốn chữ số được tính là giá | Ba số «3825-0000»… đi nguyên | E5 | fixed: AC-4 chỉ nhận nhóm ba chữ số |
| P1 | evals | Phép phá của E8 không đỏ được | Đòi năm giá trị không đổi thêm cột | E8 | fixed: đòi bảy; đã thử trên luật nháp |
| P1 | evals | E7 so từng ô lẻ nên không thấy lỗi ở mức cột | «3.200.000.000» lộ trong cột tròn nghìn | E7 | fixed: so cả cột |
| P1 | contract | Giá trị có ích bị che mà không nói | «100.000 m2», «120,5 m2 4,65 tỷ» | E1 | fixed: D2 đến D5; phần còn lại kê ở Còn hở |
| P2 | contract | Che số trước hay sau khi cắt 60 ký tự | Lộ thêm chữ, hay sót đầu số | E6 | fixed: AC-6, Notes |
| P2 | evals | «Ngày có thật» hiểu hai cách | «31.02.2012» làm bài đỏ trên mã đúng | E2 | fixed: chỉ xét khoảng, ghi ở D1 |
| P2 | contract | Mã căn chưa có mẫu; Còn hở thiếu đơn vị đứng trước và chữ giống số khác | - | E3 | fixed: D5, Còn hở 2 và 5 |
| P1 | contract | Trần 8 chữ số để lọt số di động gõ chữ O trong tên cột | «Sđt O9I2345678» đi nguyên | E6 | fixed: từ 7 chữ số trở lên |
| P1 | evals | Luật nháp đã đo khác luật AC-4 viết | Giá kèm «LH 38250012» vẫn đi | E5 | fixed: sửa luật nháp, đo lại, thêm các ô ấy vào E5 |
| P1 | contract | Một ô «22.000.000 đ» làm mất cả cột giá | Ba giá tròn nghìn bị che oan | E4 | fixed: ô thuộc D1 đến D5 không tính vào điều kiện của cột |
| P1 | evals | E9 đòi câu trái hợp đồng | Ontology chỉ kể một dạng | E9 | fixed: kê đủ sáu dạng |
| P2 | contract | Bảy điểm nhẹ của lượt đọc hai: số tách bằng đơn vị, mã có nhóm ba chữ số, số bắt đầu bằng 0, dấu nối và chữ thường trong tên cột, commit để so, paths, phép phá của điều kiện 000 | - | E5, E6, E7 | fixed: sửa hoặc kê ở Còn hở |
