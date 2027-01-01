---
slug: gui-can-qua-zalo-cua-san
at: 2026-12-24T15:14:00Z
verdict: findings
p0: 0
p1: 16
p2: 11
---

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P1 | contract | Không nói lời nhắn đã sửa ra sao khi gửi xong hay đổi khách | Lời có tên khách này sang máy khách kia | AC-2, E2 | Đã sửa: lời về câu có sẵn; đổi khách thì có «Lấy lại lời vừa viết» |
| P1 | design | Bấm lại sau khi mất câu trả lời có thể thành tin thứ hai nếu căn vừa đổi giá | Khách nhận hai tin | AC-6, E6 | Đã sửa: xét mã lần bấm trước, rồi mới so chữ; giữ mã khi đóng ngăn |
| P1 | contract | Đòi nói đúng căn nào đổi, mà câu hỏi của dịch vụ không cho biết | Mười căn, một căn đổi, người gửi không biết căn nào | AC-3, E3 | Đã sửa: cơ sở dữ liệu ghi vào tin, không trả cho dịch vụ |
| P1 | evals | Chỉ thử đổi giá và phần từ danh mục | Quên hướng hay nội thất trong dấu mà bài vẫn xanh | AC-3, E3 | Đã sửa: thử từng cột, đếm đủ số cột |
| P1 | design | Chữ và dấu của căn có thể đọc ở hai lúc | Giá đổi xen giữa, khách nhận giá cũ mà cả hai lần so đều qua | AC-3, E3 | Đã sửa: khoá căn, đọc một lần; thêm ca hai giao dịch |
| P1 | contract | «Gửi lại» khi căn đã đổi đưa Đầu khách vào ngõ cụt | Màn bảo kèm lại căn, mà Đầu khách không có nút ấy | AC-3, E3 | Đã sửa: «Soạn lại» mở ngăn với đúng khách và căn |
| P1 | evals | Đính chính dòng trên, 30/12: ghi «Đã sửa» mà mới đúng một nửa. Nút «Soạn lại» có, nhưng Bảng hàng không đọc địa chỉ của nút; bài kiểm chỉ so địa chỉ, không bấm | Đầu khách bấm «Soạn lại», tới Bảng hàng, không ngăn nào mở, phải tích và chọn khách lại từ đầu | AC-3, E3 | Đã sửa: ngăn mở với đúng khách và các căn còn gửi được; thêm bài bấm thật và tám phép phá vào E3; bộ định tuyến cũng quên địa chỉ ấy, nên trang làm mới không đưa nó trở lại |
| P1 | ledger | Mở sẵn lối Zalo khi chưa có ảnh được coi là chủ kho đã chọn | Khách thôi nhận ảnh mà chủ kho không được hỏi | Hỏi-3 | Đã sửa: thành câu hỏi, nói rõ mất gì |
| P1 | evals | Bài cho phép nhật ký chứa chữ của tin; không bài nào kiểm mục trình đơn, lọc, sắp xếp | Lộ lời nhắn ở nhật ký; quên mục «Đã gửi» | AC-1, AC-7 | Đã sửa cả hai |
| P1 | contract | Bảng Vai × Màn ghi Quản trị sàn không mở được Bảng hàng; «chưa nối» và «đã ngắt» khác nhau | Khoá nhầm Quản trị sàn khỏi Bảng hàng | AC-6, AC-8 | Đã sửa theo mã hôm nay |
| P2 | ledger | Hỏi-5 nói quá thời gian chờ; Hỏi-4 thiếu một hậu quả | Chủ kho quyết trên con số sai | Hỏi-4, Hỏi-5 | Đã sửa: nhiều nhất khoảng một phút; căn trong link cũ vẫn không xoá được |
| P2 | contract | Giờ khách trả lời và một ca của Đã gửi chưa rõ | Dòng «Chưa đi» có giờ trả lời, số đo hai tuần sai | AC-7, E7 | Đã sửa |
| P2 | contract | Căn bị xoá chưa có câu; câu từ chối nói «trong một link»; tin đang gửi chưa giữ căn | Xoá căn đúng lúc tin đang đi | AC-3, AC-8 | Đã sửa |
| P1 | ledger | Lượt hai (Soát, 24/12): Hỏi-5 nói sai về ZL-7; câu ấy ở ZL-7 do máy tự quyết | Chủ kho nói «không cho» mà ZL-7 vẫn dựng | Hỏi-5 | Đã sửa: lời đáp áp cho cả hai hàng, thẻ nói thẳng |
| P1 | contract | Lượt hai: AC-3 đòi ca xoá căn lúc tin chờ, AC-8 lại cấm xoá lúc ấy | Bài đỏ oan | AC-3, E3 | Đã sửa: trong lúc chờ, lệnh xoá bị từ chối |
| P1 | design | Lượt hai: mã lần bấm chưa gắn với khách và nội dung | Màn báo «Đã chuyển» cho người chưa nhận | AC-6, E6 | Đã sửa: đổi khách, căn, lời là mã mới; máy chủ từ chối mã cũ với khách khác |
| P1 | contract | Lượt hai: quên lớp đo mà hàng DT-10 đã giao cho hàng này | Lối ra ngoài mới không có bài đo rò rỉ | AC-1, E1 | Đã sửa: thêm vào AC-1, E1 và Ghi chú |
| P1 | contract | Lượt hai: bảng giả định thiếu bốn dòng về ZL-7 | Đầu khách bị cửa của ZL-7 từ chối vì không giữ căn | Giả định | Đã sửa |
| P1 | evals | Lượt hai: `paths` thiếu tệp mà bài đọc | Đổi mã mà bằng chứng cũ vẫn được dùng | E1, E2, E3, E6, E7 | Đã sửa |
| P2 | contract | Lượt hai: tám điểm nhỏ (làm tròn, khe 20 giây, chữ tự gõ ở ô Toà, ảnh mẫu hiện tên Zalo, câu lộ trình, câu từ chối xoá, phía của tin, khoá dòng) | Mỗi điểm một chỗ hiểu lệch | AC-3, AC-8, design | Đã sửa cả tám |
| P1 | design | Lượt ba (Soát, 24/12): chưa nói khi nào mã lần bấm hết hiệu lực | Gửi lại với giá mới mà khách không nhận, hoặc khách nhận hai tin giống nhau | AC-6, E6 | Đã sửa: mã gắn với bộ khách, căn, lời và chỉ giữ khi chưa biết kết cục |
