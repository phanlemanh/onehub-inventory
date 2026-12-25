---
slug: cot-gia-hieu-phay-nghin
at: 2026-12-25T03:05:21Z
verdict: findings
p0: 2
p1: 13
p2: 1
claims_input: ok
---

# Phản biện độc lập — cot-gia-hieu-phay-nghin

Người phản biện là một phiên khác, không viết hợp đồng hay bản thử. Phiên ấy đọc hợp đồng, thiết kế, phép đo và cả mã, rồi tự viết bài quét chạy trên
bản thử: bốn lượt đọc mã, 25/12, rồi một lượt đọc thẻ và câu chữ. Lượt bốn không còn lỗi nặng, không tìm ra nhóm ô nào ngoài ba nhóm của AC-4. Mức P0 và P1 dưới đây do người soạn xếp lại: ca
ghi sai một giá mà không hỏi là P0. Chưa ai chạy cơ sở dữ liệu, trình duyệt thật hay tệp thật của sàn.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P1 | contract | Lượt 1: AC-1 chỏi AC-5, vì hôm nay ba cách viết đã lệch cả ở nhóm AC-5 | Không nhớ gì, cột «Giá/m2», năm ô 120.000.000 và một ô «4,65 tỷ» | E2b | fixed: AC-5 giữ y như trước ở từng cách viết, OOS-6 nêu chỗ còn lệch |
| P1 | design | Lượt 1: bản thử đổi cả cột «Đơn giá» và cột nhớ Đồng | «Đơn giá», năm ô 46.500.000.000 và một ô «4,65 tỷ»: từ ghi sang hỏi | E2b | fixed: chỉ chạm cột có đơn vị nhớ và tiêu đề trơn; ca ghim ở E2b |
| P1 | contract | Lượt 1: giá chốt 75 cạnh giá chào viết phẩy đi từ hỏi sang ghi 75 tỷ | Nhớ Triệu, giá chào đủ đồng, giá chốt 75 | E1d | fixed: thêm AC-8 và E1d |
| P1 | contract | Lượt 1: Hỏi-1 và Hỏi-2 thiếu ba điều chủ kho cần biết | Nhớ mỗi m² thì hỏi tới 500 triệu; chỉ tệp đầu được chặn; số đếm từ tệp thuần một loại | Hỏi-1 | fixed: cả ba nằm ở Hỏi-1 |
| P1 | contract | Lượt 1: lối thoát một lần bấm có chạy nhưng khó thấy | Ô Đơn vị giá đang hiện sẵn «Đồng, viết đủ số», người nạp không biết phải chọn lại | E5 | fixed: thêm AC-6, Hỏi-3, E5 |
| P1 | contract | Lượt 1: câu «không phải nới phép đo» chưa đúng | Hai ca E2 đã ký đỏ, có ô đi từ hỏi sang ghi | E2 | fixed: Notes nói rõ là mở phép đo đã ký, có số |
| P1 | contract | Lượt 2: AC-8 hỏi thừa 29/29 ô giá chốt 4,65 đang đọc đúng | Nhớ Triệu, giá chào đủ đồng, giá chốt 4,65 | E1d | fixed: AC-8 so với giá chào ở giữa; còn 0 ô hỏi thừa ở giá ghi đúng |
| P1 | contract | Lượt 2: AC-6 hứa chọn «Đồng» thì hết hỏi, sai với ô nhỏ và ô xa | Bốn căn 4,65 tới 5 tỷ và một ô 15.000.000 | E5 | fixed: AC-6 chỉ đếm số từ 1 triệu, ô xa vẫn hỏi; E5 có ca ấy |
| P1 | contract | Lượt 3: AC-2 và AC-3 không giữ khi giá chào ghi theo tỷ | Chào 4,65 ; 4,7 ; 4,8, chốt 4.600.000: vẫn ghi 4,6 triệu | E1b | fixed: giá chào theo tỷ cũng mang đơn vị nhớ; E1b thêm ca |
| P1 | contract | Lượt 3: mốc 100 triệu che mốc 500 triệu ở cột chốt toàn số nhỏ | Nhớ mỗi m², chốt 75 ; 78 ; 350.000.000: ghi 350 triệu | E1c | fixed: E1c thêm ca |
| P0 | contract | Lượt 3: ô đang hỏi «xa các giá khác» thành ghi, và ghi sai | Nhớ Triệu, năm ô 75 và một ô 465.000.000 cạnh giá chào 4,8 tỷ: ghi 465 triệu | E1d | fixed: ô còn lại so với giá chào; E1d thêm ca |
| P1 | contract | Lượt 3: ô lỗi công thức ở cột chào làm đổi cột bên cạnh | Cột chào có #N/A, cột «Giá chốt (ĐVT: tỷ)» lẫn 6550 | E2b | fixed: ô lỗi không tính vào cách đọc; E2b thêm ca |
| P0 | contract | Lượt 4: ô xa giá chào quá 5 lần vẫn được ghi khi cột còn đủ năm giá | Nhớ Triệu, giá chào quanh 9,9 tỷ, ô chốt «1,2 tỷ» từ hỏi thành ghi | E2 | fixed: AC-4 đòi so với giá chào; E2 thêm cụm lệch |
| P1 | contract | Lượt 4: tiêu đề thuế, phí vẫn lọt ở số nhỏ | Cột «Số tiền thuế đã gồm phí», ô 4 thành 4 tỷ | E2b | fixed: định nghĩa tiêu đề trơn loại chúng; E2b thêm ca |
| P2 | contract, evals | Bốn lượt: mười mục nhẹ về câu chữ và ca thiếu | Khoá mới bị lược đồ từ chối; cột lẫn cách viết; Hỏi-2 nói quá về mốc 500 triệu | E1, E2, E4 | fixed: đã sửa ở hợp đồng và phép đo |
| P1 | contract | Lượt 5: câu ở Xem trước bảo chọn «Đồng» cả khi cột là giá mỗi m² | Nhớ mỗi m², sáu ô từ 45.000.000 tới 120.000.000: làm theo câu thì ghi 6/6 thành giá cả căn | E5 | fixed: câu chỉ dành cho cột giá cả căn; E5 thêm ca |
