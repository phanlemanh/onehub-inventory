---
slug: canh-mot-khoi-mot-kieu
at: 2026-12-24T10:21:50Z
verdict: findings
p0: 6
p1: 10
p2: 0
---

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | contract AC-3, sổ | Chép riêng từng căn có tính là đã giữ lời nhắn không: đánh đổi của chủ kho, sổ ghi máy quyết bằng lập luận vòng tròn | Gửi riêng từng căn xong, đóng vẫn bị hỏi, chủ kho ký mà không biết | Một câu hai lối trên thẻ | fixed: dòng sổ mới dạng câu hỏi thay dòng cũ, lên thẻ thành Hỏi-n; E3 viết theo lối khuyên, đổi khi chủ kho chọn khác |
| P0 | contract AC-6, sổ | Câu trích chỉ nói nút gửi, không quyết việc quét mọi nút; «Gửi cho khách» không có dòng khai | Phép canh đỏ ngay trên mã hôm nay; NQ-C sửa nút như lỗi mà chưa ai hỏi | 31 + 15 + 0 = 46 | fixed: tách hai luật, căn cứ đổi sang câu giao của hàng, mỗi nút một dòng lý do, E6 ghim phép cộng (lượt hai: ba nút ghi nợ nhầm chuyển thành dòng lý do) |
| P1 | evals E12 | Ba bài chạy với Postgres không nằm trong phép đo; chỉ đếm số ca | Bài kẹt ở hộp hỏi, CI đỏ sau khi chấm; câu đòi 0 lần ghi bị gỡ mà vẫn xanh | Mười hai tệp, đếm cả câu khẳng định | fixed: E12 |
| P1 | contract AC-5, evals E5 | Phép canh xét theo tệp trong khi lời hứa là từng ô | Gỡ phép hỏi của phần ghi chủ nhà mà phần sửa còn thì vẫn xanh | Hai ca đỏ thêm | fixed: xét từng ô, giới hạn ghi trong design.md |
| P1 | evals E10 | «Hàng đã ký» không nói cổng nào | Duyệt phạm vi NQ-C là bộ kiểm đỏ, chặn chính hàng trả nợ | Đối chứng ở trạng thái mới duyệt | fixed: xong là signed-off hay machine-cleared |
| P0 | contract AC-2, AC-3 | Lượt hai: thiếu lối «việc khác mở đè lên hồ sơ» («Thêm căn», «Gửi cho khách», «Ghi cuộc gọi», lần chào khác) | Đang ghi chủ nhà, bấm «Thêm căn»: chữ mất, không hỏi, trong khi hợp đồng hứa gõ rồi rời là hỏi; năm nơi đã nối phép hỏi cũng mất | Bấm thử trên khối thật, có đối chứng × | fixed: AC-2, AC-3, E2 tới E5; sửa ở khung chung và có phép canh |
| P0 | sổ Hỏi-1, trang cổng | Lượt hai: chỉ nêu giá của lối kia, không nói lối khuyên cũng làm hẹp một câu đã ký (`ghi-cuoc-goi` AC-1) | Chủ kho chọn mà không biết mình đổi điều đã duyệt 12/12 | Mỗi lối một câu giá | fixed: trang, sổ, mục «Hành vi đã ký bị đổi» |
| P1 | contract, bảng nợ | Lượt hai: ba nút mờ ghi là nợ mà mã cho thấy không phải; ba chỗ NQ-C đã có sẵn ghi là mới thêm | NQ-C sửa thứ không hỏng, số đếm trên trang sai | Đọc cả 15 nút, so chữ hàng NQ-C | fixed: ba nút thành dòng lý do; bảng nợ đếm lại (lượt ba: 8 việc, 5 dòng máy giữ) |
| P1 | contract, Out of scope | Lượt hai: hồ sơ đang mở bị dựng lại khi đổi trạng thái lọc hay xoay điện thoại | Người dùng không rời mà chữ vẫn mất, không ai ghi lại | Bấm thử 22 nút quanh hồ sơ và đổi khổ | tách: hàng riêng NQ-E, AC-10 giữ hàng ấy có thật |
| P0 | contract, bảng «Hành vi đã ký bị đổi», trang cổng | Lượt ba: thiếu một điều đã ký cũng bị đổi (`ghi-cuoc-goi` AC-1: bấm «Ghi cuộc gọi» là vào ngay), và không nhắc việc chủ kho đã quyết ngày 16/12 cho chỗ sửa chủ nhà | Chủ kho duyệt mà không biết mình đổi điều ấy; việc 16/12 bị mở hai lần | Mỗi điều đã ký một dòng, trước và sau | fixed: bảng có sáu hồ sơ, trang cổng nói cả hai |
| P1 | contract AC-9, bảng nợ | Lượt ba: sót nơi thứ ba viết ngày kiểu riêng, danh sách lần nạp gần đây hiện «2026-12-24» | Bộ kiểm đỏ ngay trên mã hôm nay, hoặc phép canh không bắt được kiểu này | 3 dòng nợ ngày, thêm một ca đỏ | fixed: AC-9, E9, bảng nợ |
| P1 | contract AC-2, evals E2 | Lượt ba: bấm «Sửa» ở chủ nhà khác lấy số trước rồi mới tới câu hỏi; «Ghi chủ nhà» không làm mất gì mà bị bắt hỏi; báo xoá dữ liệu của người khác đóng nhầm khung đang sửa | «Ở lại» vẫn để lại dấu xem số; hỏi thừa một lần; chữ mất vì việc của người khác | Đếm số lần lấy số ở mỗi lựa chọn | fixed: AC-2, thiết kế điểm 3, bốn ca ở E2 |
| P1 | design.md, evals E5 | Lượt ba: phép canh dò theo tên gốc của biến và theo lời gọi trực tiếp | Hai ô giá chốt, ngày chốt lọt; hộp thoại đã tắt câu hỏi lọt; lối mở truyền hàm theo tên hay đổi tên khi xuất lại lọt | Đếm đủ 56 ô, chia bốn phần cộng lại phải khớp | fixed: lần theo trọn đường thuộc tính, bốn cách mở, ca đỏ cho từng cách |
| P1 | evals E7 | Lượt ba: ba màn chỉ mở được khi đã đăng nhập mà bài đo dùng sàn mẫu | Phép đo không tìm thấy nút nào ở ba màn, hoặc bị nới cho xanh | Sáu màn, mỗi màn ít nhất một nút | fixed: đo trong bài có đăng nhập, cần Postgres |
| P1 | design.md, evals E3 | Lượt ba: bỏ lời nhắn rồi thì lần bấm sau lại hỏi về câu đã bỏ; con trỏ không về được ô lời nhắn ở đáy ngăn | Hỏi hai lần cho một lần bỏ; «Ở lại» xong phải tìm lại ô | Hai ca thêm | fixed: thiết kế điểm 1 và 4, E3 |
| P0 | contract AC-8, Hỏi-3, trang cổng | Lượt bốn: phép so thiết lập khối chung trùng đặc tả 0038 của design assembly mà chủ kho đã duyệt ngày 20/12, và luật ngoại lệ hai bên khác nhau; phép kê màn cùng khối trùng trang đề nghị gửi kit. Hồ sơ không nhắc cả hai | Chủ kho duyệt cho dựng lần hai việc mình đã giao công cụ chung, với hai luật chọi nhau | Đọc bản chính mới của hai kho công cụ | fixed: chủ kho chọn bỏ phép so khỏi hàng; Hỏi-3 viết lại, NQ-D nhận từ công cụ |

Kèm theo: thêm lối mở căn khác trên lưới cho ngăn gửi khách, đo con trỏ trở về ở E2 và E3, và nói rõ hạn 27/12 của phần tách NQ-D.
