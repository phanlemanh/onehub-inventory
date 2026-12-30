---
slug: ket-ban-va-nhan-tin-khach
at: 2026-12-24T08:52:00Z
verdict: findings
p0: 5
p1: 15
p2: 3
---

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P0 | contract | Khách mua thành chủ nhà thì Đầu chủ đọc cả chuyện mua, và Đầu khách mất khách vĩnh viễn | Đầu chủ ghi nhầm số của khách làm chủ nhà rồi gỡ; khách không bao giờ về lại Đầu khách | AC-1, AC-7 | Đã sửa: mỗi dòng mang phía của nó, mỗi bên đọc phần của mình; thành Hỏi-6 cho chủ kho |
| P0 | design | Giao tay của ZL-3 đưa cuộc với khách mua cho Đầu chủ | Trưởng nhóm giao người lạ cho Đầu chủ, hoá ra là khách mua | AC-6, AC-8 | Đã sửa: nhận ra là khách mua thì lần giao hết hiệu lực; giao mới bị từ chối |
| P0 | contract | Lời hứa «Đầu khách không biết P là chủ nhà» không đúng | Màn Liên hệ hôm nay đã nói «đang là chủ nhà của N căn» khi gỡ | AC-8 | Đã sửa: chỉ hứa Hộp thư không cho biết thêm; chỗ lộ cũ ghi ở Hạn chế đã biết |
| P1 | evals | «Từng là chủ nhà» không có ca đo và thủng khi gộp liên hệ | Chủ nhà cũ gộp vào khách, Đầu khách đọc được chuyện giá | AC-1, E1 | Đã sửa: thêm người từng là chủ nhà và người đã gộp |
| P1 | contract | Hỏi-1 nói «khách là của sàn» như đã chốt, và không nói Quản trị sàn sẽ đọc tin khách | Chủ kho duyệt mà không biết đã quyết hai điều ấy | Hỏi-1 | Đã sửa: hỏi thẳng khách của ai, nêu cả hai hệ quả |
| P1 | contract | Đổi số, đổi Zalo của sàn mà cửa trả lời vẫn mở | Đầu khách trả lời tới người của số cũ | AC-2, E2 | Đã sửa: khoá cả trả lời; gộp theo luật ZL-3 |
| P1 | contract | Hộp thư của Trưởng nhóm vừa «như trước» vừa «thêm khách» | Bản dựng đúng mà bài đỏ | AC-1, E1 | Đã sửa: chỉ Đầu chủ giữ như trước |
| P1 | contract | Đầu chủ vẫn thấy dòng báo sai hướng khi khách mua nhắn tới | Đầu chủ tốn lượt tìm chủ nhà cho một người khách | AC-6, E6 | Đã sửa: dòng báo thêm câu nhờ Trưởng nhóm |
| P1 | evals | Lần thử Zalo thật xanh cả khi điện thoại nhận hai lời mời | Nhật ký đủ sáu bước mà không ghi kết quả | AC-11, E11 | Đã sửa: ghi đạt hay không và số đếm từng bước |
| P1 | evals | Chiều đỏ của E4 không có thật; thẻ không nói phía khách có thể hết sạch lượt | Bỏ mức phía khách mà bài vẫn xanh | AC-4, E4, Hỏi-3 | Đã sửa cả hai |
| P1 | design | Tả phần dịch vụ chạm tới hẹp hơn thật | Chủ kho mở SP-1 trên một câu tả thiếu | Hỏi-5 | Đã sửa: thiết kế và Hỏi-5 trích nguyên văn điều chủ kho đã duyệt ở ZL-2 |
| P2 | contract | Lời mời đang chờ lúc khách đổi tay | Lời mời vẫn đi, khoá 30 ngày | AC-7, E7 | Đã sửa: huỷ cả lời mời và lần tìm đang chờ |
| P0 | contract | Lượt hai: luật phía coi mọi người không đang là chủ nhà là khách mua | Tin đã giữ của chủ nhà A thành phía khách mua, Đầu chủ mở ra thấy trống | AC-12, E12 | Đã sửa: bảng phía bốn dòng; người chưa nhận ra thì chưa có phía |
| P0 | contract | Lượt hai: khách bị ghi nhầm làm chủ nhà thì Đầu chủ đọc chuyện mua, gỡ ra thì Đầu khách vẫn thiếu tin | Khách nhắn «ngân sách 5 tỷ» đúng lúc bị ghi nhầm | AC-12, Hỏi-6 | Đã sửa: tin tới của người vừa bán vừa mua chỉ Trưởng nhóm đọc, tới khi gắn phía |
| P1 | contract | Lượt hai: «căn đã bán» coi như hết là chủ nhà, trái mã hiện nay | Đầu chủ mất cuộc với người bán đúng ngày chốt | AC-7 | Đã sửa: bỏ vế ấy; ghi hạn chế |
| P1 | contract | Lượt hai: «Chờ trả lời», «Xong», dòng giao còn dùng chung | Đầu chủ bấm Xong, câu hỏi của khách mua biến khỏi Đầu khách | AC-1, AC-12 | Đã sửa: tính riêng từng phía |
| P1 | contract | Lượt hai: luật gộp của ZL-3 không áp được cho khách mua | Kẻ mạo danh bị gộp vào khách, số của kẻ ấy mở được cửa gửi | AC-2, E2 | Đã sửa một lần, rồi đổi ngày 24/12 tối khi đọc ZL-3 mới: theo một luật khoá chung; xem `khop-zl3.md` và Hạn chế đã biết |
| P1 | contract | Lượt hai: Hỏi-1 không nói rõ là mở sớm hơn lời ngày 08/12, và gộp việc Quản trị sàn đọc | Chủ kho không có lối «của sàn mà Quản trị sàn không đọc» | Hỏi-1 | Đã sửa cả hai |
| P2 | contract | Lượt hai: câu cho P không rõ hiện ở đâu; người hai vai; số ca của E5 | Ba chỗ tài liệu lệch nhau | AC-8, E5 | Đã sửa |
| P2 | design | Lượt hai: lần giao tay bị huỷ hay tạm dừng | Người được giao mất cuộc mà không ai biết | AC-6, E7 | Đã sửa: tạm không áp dụng, màn nói vì sao |
| P1 | contract | Lượt ba (Soát, 24/12): Hỏi-7 thiếu hậu quả của gộp nhầm khách của hai Đầu khách | Một Đầu khách đọc hết tin và ghi chú về khách của người kia, chưa cần ai gửi tin | AC-7, E7 | Đã sửa: thêm vào Hỏi-7, Hạn chế đã biết và ca đo; nói rõ khoá gửi cũng không chặn được |
| P1 | contract | Lượt ba: hạn chế về cuộc khoá không lối mở sai một ca, thiếu một ca | Bảo người dùng gọi điện khi còn cách nhắn, và không báo trước một ca khoá hẳn | AC-2, E2 | Đã sửa: chạy lại trên hàm khoá, thêm câu nhắc ở chỗ thêm số cho khách đã từng gộp |
| P1 | contract | Lượt ba: AC-12 nói ngược AC-7 và AC-8 về Đầu khách của người vừa bán vừa mua | Đầu khách biết khách mình vừa thành chủ nhà | AC-12, E12 | Đã sửa: Đầu khách không thấy gì trong lúc ấy; Hỏi-6 nói thẳng |
