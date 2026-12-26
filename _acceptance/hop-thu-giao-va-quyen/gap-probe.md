---
slug: hop-thu-giao-va-quyen
at: 2026-12-24T07:44:57Z
verdict: findings
p0: 2
p1: 9
p2: 1
---

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P1 | contract | Gắn người lạ vào liên hệ đã có chỉ bằng số người ấy tự khai | Người mạo danh chủ nhà nhận giá và tin sàn gửi cho chủ nhà thật | E7 thêm ca tìm ra người khác, không ai, hai liên hệ, gọi thẳng cửa | fixed: AC-7 chỉ gắn khi «Tìm trên Zalo» ra đúng người; AC-9 đếm đúng một lời gọi tra |
| P1 | design | Lần giao tay hết hiệu lực theo so giờ, trái nhau giữa AC-4, AC-7, AC-10 | Một Đầu chủ nhận căn trống là huỷ mất lần giao của Trưởng nhóm; người vừa lưu liên hệ mất luôn cuộc | E4, E5 đỏ khi nhận căn hay đổi người giữ làm mất lần giao | fixed: bỏ so giờ; chỉ Trưởng nhóm hay Quản trị sàn bỏ được lần giao |
| P1 | contract | Người giữ căn bị khoá mà căn còn đứng tên họ thì không ai được báo | Chủ nhà nhắn tới trong lúc chờ bàn giao, không ai thấy | E1, E5 thêm ca, đỏ khi tính theo cột người giữ còn trống | fixed: AC-1, AC-5 và bảng ở design dùng một định nghĩa «không ai đang làm việc thấy được» |
| P1 | design | Người được giao có thêm quyền tìm và kết bạn trái phạm vi ZL-4; khung căn cạnh cuộc bỏ trống | Người không giữ căn gửi lời mời bằng lượt chung của sàn | E2 tách cột giữ căn và được giao tay, đo tập căn hiện ra | fixed: bảng quyền tách hai cột, thêm dòng «Căn cạnh cuộc»; Hỏi-2 nói rõ |
| P2 | contract | Số đo dùng thật lấy từ dòng giao nên không đếm được cuộc bị bỏ quên, và không có mức đạt | Máy báo 0 cuộc bị bỏ quên trong khi có năm cuộc | Đếm từ giờ tin tới, giờ trả lời và giờ bấm «Xong» | fixed: Đường đo đổi nguồn; nói rõ là số theo dõi, chưa đặt mức đạt |
| P0 | contract | Vòng soát 2: số tự khai chưa có trong sàn, lưu thành liên hệ mới, sau đó thành chủ nhà của một căn | Kẻ mạo danh thành chủ nhà trên máy và nhận giá của căn | E7 ca mạo danh, đáp án 0 lời gọi tới X, chạy cả dưới vai API | fixed: AC-7 tách liên hệ tự khai và liên hệ đã kiểm; khoá gửi tới khi tìm ra đúng người |
| P1 | contract | Vòng soát 2: «mất sau 30 ngày» chưa rõ và chỉ đo là không đọc được | Tin của người lạ còn nguyên trong cơ sở dữ liệu mà thẻ nói đã mất | E6 tìm chuỗi đánh dấu trong bản đổ cơ sở dữ liệu | fixed: AC-6 chọn nghĩa xoá thật, tính theo từng dòng |
| P1 | contract | Vòng soát 2: Trưởng nhóm, Quản trị sàn mất quyền; Đầu chủ thành Trưởng nhóm mà còn đứng tên căn | Người đã bị khoá vẫn đọc tin toàn sàn; một cuộc nằm hai chỗ | E1, E5 thêm ca | fixed: AC-1 định nghĩa người phụ trách; AC-5 thêm hai vai ấy |
| P1 | evals | Vòng soát 2: phép đo quyền gộp người lạ với chủ nhà, dừng ở dòng việc đã ghi, chỉ có chiều đỏ quá chặt | Hàm kiểm lúc gửi còn chặn, hay mở quá rộng, mà phép đo vẫn xanh | E2 tách cột, đếm ở Zalo giả, thêm chiều đỏ quá rộng | fixed: E2 |
| P0 | contract | Vòng soát 3: số của chủ nhà đã gắn người Zalo khác, hay nằm ở hai liên hệ, thì không bị khoá gửi, và màn khuyên gộp | Làm theo lời màn là gộp kẻ mạo danh vào chủ nhà thật | E7 thêm ca gộp và hai ca khoá | fixed: AC-7 khoá cả hai ca; gộp hay sửa số không đổi được tự khai thành đã kiểm |
| P1 | contract | Vòng soát 3: tìm ra người khác thì gỡ liên hệ, nên tin quá 30 ngày bị xoá ngay; E6 tính sai ngày | Một lần bấm tìm làm mất tin mà không ai được báo | E7 ca đã lưu 40 ngày; E6 sửa mốc ngày 31, 33, 51 | fixed: tìm ra người khác không gỡ và không xoá gì |
| P1 | contract | Vòng soát 4: gộp một liên hệ đã kiểm bằng số khác vào chủ nhà chưa có kết cục | X nhận được tin gửi cho A mà chưa ai kiểm số của A | E7 ca gộp liên hệ đã kiểm | fixed: khoá gửi, giữ bên nào cũng vậy, tới khi số có từ trước khi gộp của bên đứng tên căn tìm ra đúng X (vòng soát 5: số mang sang và chiều giữ X từng còn hở); chủ nhà đổi tài khoản Zalo ghi ở Out of scope |
