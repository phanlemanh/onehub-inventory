---
slug: canh-mot-khoi-mot-kieu
at: 2026-12-24T08:59:32Z
verdict: findings
p0: 2
p1: 3
p2: 0
---

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | contract AC-3, sổ | Chép riêng từng căn có tính là đã giữ lời nhắn không: đánh đổi của chủ kho, sổ ghi máy quyết bằng lập luận vòng tròn | Gửi riêng từng căn xong, đóng vẫn bị hỏi, chủ kho ký mà không biết | Một câu hai lối trên thẻ | fixed: dòng sổ mới dạng câu hỏi thay dòng cũ, lên thẻ thành Hỏi-n; E3 viết theo lối khuyên, đổi khi chủ kho chọn khác |
| P0 | contract AC-6, sổ | Câu trích chỉ nói nút gửi, không quyết việc quét mọi nút; «Gửi cho khách» không có dòng khai | Phép canh đỏ ngay trên mã hôm nay; NQ-C sửa nút như lỗi mà chưa ai hỏi | 31 + 13 + 2 = 46 | fixed: tách hai luật, căn cứ đổi sang câu giao của hàng, 13 dòng lý do, E6 ghim phép cộng |
| P1 | evals E12 | Ba bài chạy với Postgres không nằm trong phép đo; chỉ đếm số ca | Bài kẹt ở hộp hỏi, CI đỏ sau khi chấm; câu đòi 0 lần ghi bị gỡ mà vẫn xanh | Mười hai tệp, đếm cả câu khẳng định | fixed: E12 |
| P1 | contract AC-5, evals E5 | Phép canh xét theo tệp trong khi lời hứa là từng ô | Gỡ phép hỏi của phần ghi chủ nhà mà phần sửa còn thì vẫn xanh | Hai ca đỏ thêm | fixed: xét từng ô, giới hạn ghi trong design.md |
| P1 | evals E10 | «Hàng đã ký» không nói cổng nào | Duyệt phạm vi NQ-C là bộ kiểm đỏ, chặn chính hàng trả nợ | Đối chứng ở trạng thái mới duyệt | fixed: xong là signed-off hay machine-cleared |

Kèm theo: thêm lối mở căn khác trên lưới cho ngăn gửi khách, đo con trỏ trở về ở E2 và E3, và nói rõ hạn 27/12 của phần tách NQ-D.
