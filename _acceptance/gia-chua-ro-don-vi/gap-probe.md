---
slug: gia-chua-ro-don-vi
at: 2026-12-26T01:58:50Z
verdict: findings
p0: 3
p1: 9
p2: 3
claims_input: ok
---

# Phản biện độc lập — gia-chua-ro-don-vi

Một phiên khác, không viết bản nháp, đọc hợp đồng, phép đo và mã. Mười hai điều. Lượt hai, một phiên thứ ba soi bản đã sửa và chạy bài đơn vị: bốn điều vừa, ba điều nhẹ, không điều nặng. Ở lượt một, ba điều nhẹ về câu chữ và số đo đã sửa, không kê ở bảng.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P0 | contract | Ô «thực nhận» ở chế độ gọi đổi giá theo từng phím: chữa bộ đọc xong thì giá của mấy phím trước, thấp hơn 1.000 lần, có thể bị gửi. | xem bên trái | E1 | fixed: Thêm ô ấy vào AC-1, đòi bỏ giá vừa tính; phép đo gõ từng phím. |
| P0 | contract | Câu hỏi cả ô lẻ (AC-6) chạm cột giá thuê, trái câu đã ký. | xem bên trái | E3c | fixed: AC-6 trừ tiêu đề giá thuê; thêm ca ấy vào phép đo. |
| P0 | contract | Chọn «Triệu» mà hỏi `8,000` (AC-7) chạm cột tự nói là giá thuê, và mở một câu đã ký chưa nêu tên. | xem bên trái | E3d | fixed: AC-7 chỉ còn ở tiêu đề trơn; Hỏi-4 nêu tên câu đã ký phải mở. |
| P1 | contract | Cột `4,650 ; 4,700 ; 5,2` sẽ bị hỏi oan ô `5,2`. | xem bên trái | E3b | fixed: AC-5 chỉ áp khi mọi số nhỏ viết kiểu ấy. |
| P1 | contract | Giá chốt không đọc được hôm nay chỉ báo «Cần giá chốt», và hộp đổi trạng thái bị bỏ sót. | xem bên trái | E1 | fixed: AC-1 kê đủ ba ô giá chốt và đòi câu «Chưa hiểu». |
| P1 | contract | Câu «hồ sơ căn là nơi duy nhất lưu luôn» chỉ đúng với giá chào. | xem bên trái | — | fixed: Nói rõ giá chào; giá chốt để ngoài phạm vi (OOS-6). |
| P1 | contract | Số có «đ» hay «VND» theo sau rơi giữa hai tiêu chí. | xem bên trái | E1b | fixed: Đưa vào định nghĩa ô lẫn dấu. |
| P1 | evals | Phép đo có thể xanh khi một ô nhập trong tệp bị bỏ sót. | xem bên trái | E1 | fixed: Kê theo ô nhập, không theo tệp. |
| P2 | contract | Giá sàn cũng đổi theo mà không ai nói. | xem bên trái | E1 | fixed: Thêm vào AC-1. |
| P1 | contract | Lượt hai: Tệp thuê viết `8,000` dưới «Giá» mất lối duy nhất đọc đúng cả cột là chọn «Triệu». | xem bên trái | E3f | fixed: AC-10: một câu cho cả cột; giá phải trả ghi ở Hỏi-3, Hỏi-4 |
| P1 | contract | Lượt hai: Tệp thuê viết `8.000` rồi chọn «Triệu» vẫn ghi 8 tỷ mà bản nháp không nói. | xem bên trái | — | fixed: nêu rõ ở OOS-2, để ngoài phạm vi |
| P1 | contract | Lượt hai: Luật ô đứng lẻ trái tiêu đề «Giá (đồng)» và trái câu đã ký khi chọn «Đồng». | xem bên trái | E3c | fixed: AC-6 chỉ còn ở tiêu đề trơn, lần nạp đầu |
| P1 | contract | Lượt hai: Bỏ giá ở ô «thực nhận» rồi thì cuộc gọi vẫn được gửi mà không có giá, không câu nào hiện. | xem bên trái | E1 | fixed: AC-1 cấm gửi; thiết kế thêm call-mode-rules.ts |
| P2 | contract | Lượt hai: Ô lẫn dấu có «đ» khi nạp tệp chưa có phép đo; lý do hỏi của cột có ô ghi «tỷ» viết chưa đúng; nhớ Triệu mỗi m² chưa ai nhắc. | xem bên trái | E3, E3b | fixed: E3 thêm cách viết có «đ»; AC-5 viết lại; OOS-2 thêm ca nhớ mỗi m² |
| P2 | contract | Lượt ba: cột lẫn căn bán và căn thuê, một nút cho cả cột làm căn thuê thành 8 tỷ mà người bấm không biết; chưa nói đơn vị hay câu trả lời thắng. | `4,650 ; 8,000 ; 5,200` | E3f | fixed: câu hỏi nêu số giá và khoảng giá; câu riêng thắng nút chung; đơn vị chọn sau thắng |
