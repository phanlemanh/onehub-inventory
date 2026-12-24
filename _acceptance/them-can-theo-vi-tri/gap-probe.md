---
slug: them-can-theo-vi-tri
at: 2026-12-22T01:52:01Z
verdict: findings
p0: 3
p1: 14
p2: 7
---

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | contract | Hỏi-2 khuyên bắt buộc dự án khi tạo tay mà không tiêu chí nào giữ, và không kể hồ sơ DT-5 bị đổi lời. | Bản làm cho để trống vẫn xanh hết. | Vế mới của AC-5, E18 hai chiều. | fixed: AC-5, E18, Notes khai `du-an-cho-khop` AC-9 và nhánh chọn khác |
| P0 | contract | AC-4 cho đổi dự án sau khi chọn căn danh mục, AC-6 lại khoá dự án, toà, căn. | Làm theo một bên thì phép đo bên kia đỏ. | Nói rõ cái gì khoá. | fixed: ba ô đổi được, chỉ dòng vị trí là chữ đọc; E5 đo cả hai |
| P0 | contract | Mã trùng giữa hai dự án: OOS-4 hứa một câu nói mà không tiêu chí hay phép đo nào giữ. | Tạo LK01-05 ở dự án B khi A đang chờ mã ấy: người dùng không biết vì sao không lưu được. | Ca ở E6 và E18. | fixed: AC-5, trạng thái trung-ma; đọc mã: cửa đã từ chối kèm tên dự án |
| P1 | contract | Rơi vế «gợi ý chia nhóm» của ngưỡng tối thiểu. | Gõ tên dự án không ra dòng dự án nào vẫn đạt. | So trọn tập dự án và toà. | fixed: AC-1, E1, E2 |
| P1 | contract | Chữ vừa là mã vừa là chữ tìm: không nói kết quả nào thắng. | Gợi ý lệch một phím che nhóm toà. | Ma trận thứ tự. | fixed: AC-2, design, E4 24 ô |
| P1 | contract | Mã thấp tầng vừa là căn chờ vừa ở danh mục dự án khác. | Tự chọn căn chờ, người dùng không thấy căn kia. | Ca ở E3. | fixed: AC-2, E3 |
| P1 | evals | Nửa giao diện của AC-2 không đo: tự chọn, Enter ở dòng thêm. | Cửa đổi tên trường mà bài đơn vị vẫn xanh. | E2e trên cửa thật. | fixed: E17 |
| P1 | evals | AC-5 không có phép đo qua màn. | Màn gửi sai toà và số căn mà bài gọi thẳng cửa vẫn xanh. | E2e tạo căn mới rồi tải lại. | fixed: E18; sửa lại covers của E2, E6, E7 |
| P1 | evals | E16 chạy chung lệnh E15 nên thiếu ca từ chối vẫn xanh. | Bỏ ca từ chối, lệnh vẫn thoát 0. | Lệnh riêng, đếm đủ ca. | fixed: E16 riêng, năm ca, có chiều đỏ |
| P1 | contract | «Đúng vị trí ấy» chưa có luật so chữ, và ra hai căn thì bỏ ngỏ. | Gõ «Toà S1.05» sinh căn chờ trùng. | Bảng cách viết. | fixed: AC-5 ghi luật, E6 bốn cách viết và ca hai căn |
| P1 | contract | Căn chờ đã có ở đúng vị trí mà mã khác chữ. | Hai căn chờ cho một vị trí, lách luật một tin mở. | Tra cả căn chờ. | fixed: AC-4, AC-5, design, E6, E15 |
| P1 | contract | Gõ tay ra căn đang có người giữ: AC-5 và AC-7 cùng khớp. | Người làm chọn ghi lần chào. | Nêu luật thắng. | fixed: AC-7 thắng, E7 và E16 |
| P1 | contract | Ba chỗ thêm căn không cùng hành vi mà không ai nói. | Người duyệt tưởng cả ba đều có lối chỉ vị trí. | Bảng chỗ × việc. | fixed: bảng «Chỗ nào có gì» |
| P1 | evals | Vai không đo đủ. | Quản trị sàn có nút thêm căn mà không bài nào đỏ. | Bốn vai × cửa và màn. | fixed: AC-9, E9 tám ô, E19 |
| P1 | evals | E9 khẳng định âm mà thiếu đối chứng dương. | Cửa trả rỗng cho mọi người vẫn xanh. | Sàn A nhận đủ bốn thứ. | fixed: E9, có chiều đỏ |
| P1 | contract | Ngưỡng «không còn chữ Mã căn» bị thu hẹp mà ghi là đạt. | Người duyệt tưởng đạt trọn. | Ghi phần chưa đạt. | fixed: Đường đo nói rõ hai chỗ còn chữ cũ; E8 kiểm chữ mờ và số lượt |
| P1 | contract | Chọn lối A hay B ở Hỏi-1 thì hợp đồng sai mà không báo. | Duyệt lối B là bỏ hai ngưỡng tối thiểu mà không biết. | Bảng nhánh. | fixed: bảng «Nếu chọn khác khuyến nghị» |
| P2 | contract | Danh sách bài cũ đổi hẹn tới kế hoạch, hạng T2 không ai duyệt. | Thêm dòng vào kế hoạch là E10 xanh. | Liệt ngay ở hợp đồng. | fixed: bảng «Bài cũ đổi», E10 đếm số bài |
| P2 | contract | Hỏi-3 không nói nhánh từ chối. | Chủ kho chọn làm luôn mà không biết phải mở gì. | Bảng nhánh. | fixed: cùng bảng |
| P2 | contract | Hạn 21/12 của ô cơ hội đã qua mà hợp đồng không nhắc. | Người duyệt không biết ngưỡng chết đã chạm. | Một câu trong Notes. | fixed: Notes, và nói trên thẻ |
| P2 | evals | Câu «còn nữa» và biên 8 căn không đo. | Màn im lặng khi còn căn. | Ca 8 và 9. | fixed: AC-1 có thứ tự xếp, E1, E2 |
| P2 | contract | Câu trả lời tới muộn và mất mạng không thuộc tiêu chí nào. | Hai câu hỏi về lệch thứ tự làm chọn nhầm căn. | Bài thả trả lời muộn. | fixed: AC-10, E11 |
| P2 | evals | Thiếu ca căn chờ đã khớp, đổi toà, người không có quyền. | Các vế ấy của AC-4, AC-6 hỏng không ai thấy. | Thêm ca. | fixed: E4, E5, E7 |
| P2 | evals | Phép đo trình duyệt không có chiều đỏ; số ảnh không đếm. | Thiếu ảnh vẫn chấm được. | Chiều đỏ có thông điệp; đếm ảnh. | fixed: E2, E5, E7, E11, E12, E17–E19 |
