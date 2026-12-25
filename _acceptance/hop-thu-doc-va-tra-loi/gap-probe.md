---
slug: hop-thu-doc-va-tra-loi
at: 2026-12-24T03:18:00Z
verdict: findings
p0: 2
p1: 23
p2: 3
---

## Findings

Người soát đọc hồ sơ với mắt mới, chỉ đọc, không chạy lệnh. Hai mươi dòng đầu soát bản nháp đầu tiên; tám dòng cuối soát phần đổi sau khi chủ kho chọn dáng màn. Mọi dòng đã xử lý trong hồ sơ trước khi trình; chưa dòng nào được chạy thử vì chưa có mã.

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | contract | Căn đổi người giữa lúc bấm và lúc tin đi | Tin vẫn đi dưới tên người không còn giữ căn | E3: chuyển căn, gỡ chủ nhà, khoá người bấm, mỗi ca 0 lời gọi | Xét lại quyền lúc cho làm; câu hỏi hẹp nêu ở Hỏi-4 |
| P1 | giao thức | Hạn cho làm đếm lại mỗi lần cho lại | Tin đi ở giây 70 trong khi màn nói «Chưa rõ» từ giây 60 | E5: mất liền sáu lời cho làm | Hạn tính từ lần cho đầu |
| P1 | giao thức | Một tin hỏng làm hỏng cả gói | Mọi sàn mất Zalo vì một tin dài | E1: tin dài, tin sai khuôn, kênh khác còn nối | Tin đi lời gọi riêng, xét từng tin |
| P1 | giao thức | Sản phẩm không biết tài khoản đang nối | Nối số mới mà cuộc cũ vẫn mở nút «Gửi» | E8: số khác, chưa ai nhắn | Dịch vụ báo `account` ngay khi nối |
| P1 | giao thức | Dòng «mất kết nối» không có nguồn giờ | Dịch vụ chết thì không biết giờ; đứt vài giây cũng báo | E1: tắt 5 phút và đứt 2 giây | Lấy giờ sản phẩm đã giữ, ngưỡng 60 giây, một câu trên danh sách |
| P1 | design | Đầu chủ không đọc được trạng thái kênh | Màn lỗi, hoặc mở quá nhiều dữ liệu của kênh | E8 chạy bằng phiên Đầu chủ | Cửa hẹp nêu trong thiết kế |
| P1 | giao thức | Người Zalo đã gắn liên hệ khác, một số ở hai liên hệ | Cuộc của người này bị kéo sang người kia | E2: hai ca mới | Đã gắn thì không tự chuyển |
| P1 | decisions | Tự ghi chủ nhà là thấy trọn lịch sử | Đọc được ghi chú của đồng nghiệp ở căn khác | E3: kết quả theo lời chủ kho | Thành Hỏi-3 |
| P1 | contract | Cuộc không còn ai thấy | Tin nằm lại, không ai biết | E3: gỡ chủ nhà, xoá căn | Nêu luật ở AC-3; báo cho người khác là của ZL-3 |
| P1 | design | Quyền cho gộp và xoá | Gộp xong cuộc mất | E9: gộp bằng phiên Trưởng nhóm, mở bằng phiên Đầu chủ | Nêu ở Hỏi-4 |
| P1 | contract | Tin cũ quay lại sau khi xoá theo yêu cầu | Người đã xoá lại có trong kho | E9: nối lại, trả tin cũ, vẫn 0 dòng | Mốc giờ xoá gần nhất chặn tin cũ |
| P1 | contract | Ai chạy việc xoá theo hạn | Dịch vụ chết thì số nằm lại | E9: dịch vụ chết sau khi đặt việc | Sửa lời hứa: quá hạn là không đọc được, xoá ở lần gọi kế |
| P1 | contract | Tên Zalo: hai chỗ nói ngược nhau | Bài đo đỏ khi làm đúng | E9 đổ dữ liệu ngay khi tra xong | Hộp thư không hỏi tên |
| P1 | contract | «Chưa đi» và từ chối: tự mâu thuẫn | Nới bài đo thì lọt ca thật | E5: lỗi 5xx, câu không đọc được | Sửa lời AC-5 |
| P1 | contract | Tin bù vào trễ xếp theo giờ nào | Tin nằm trong «Đã xong», không ai thấy | E6: tin gửi trước lúc «Xong» | Tính theo lúc vào sản phẩm |
| P1 | evals | Lần thử thật không có bước đếm lời gọi | Bài đo luôn xanh | E11: `send-called`, `no-author-name` | Thêm hai bước |
| P1 | decisions | Câu hỏi về dáng màn còn chữ giữ chỗ | Chủ kho duyệt câu trống | Đọc lại sổ | Đã điền |
| P2 | design | Sửa số không đụng cuộc đã gắn | Nhắn giá nhà cho người lạ | E2: sửa số | Khoá gửi tới khi tìm lại |
| P2 | design | Bảng trạng thái thiếu, lý do «chưa đi» chung chung | Báo sai cho Quản trị sàn | E10: mỗi lý do một câu | Thêm bốn trạng thái, năm lý do |
| P2 | giao thức | Tin bù chưa có luật lọc | Tin của chính số sàn hiện như của chủ nhà | E1: hai ca lọc | Nêu luật lọc |
| P0 | contract | Enter ở ngăn ghi chú và lúc nút «Gửi» tắt | Ghi chú nội bộ tới chủ nhà | E4: Enter ở ngăn ghi chú, ở mỗi trạng thái khoá | Enter làm đúng việc của nút đang hiện |
| P1 | contract | «Chờ trả lời» bỏ sót tin chưa đi, giữ cả cuộc đã xong | Chủ nhà chờ mà cuộc rời thẻ | E10: bảng năm ca | Một luật ở cả ba chỗ |
| P1 | design | «Đã gửi» đã ẩn từ hàng 16a, bản nháp nói còn | Mở lại mục đã bỏ | E10: mục của bốn vai | Sửa lời, thêm phép đo |
| P1 | contract | Ô tìm dò cả căn người khác giữ | Lộ ai là chủ căn ấy | E2: gõ mã căn E giữ | Chỉ dò căn mình giữ |
| P1 | design | Lần tìm có kết cục không có câu | Bấm tìm rồi người ấy biến mất | E2, E10: mỗi kết cục một câu | Thêm bốn trạng thái |
| P1 | evals | Ghép dấu ở Safari báo khác Chrome | Gửi mất tin viết dở | E4: keyCode 229 | Thêm ca |
| P1 | contract | Chữ đang viết còn nguyên mà chưa nói giữ ở đâu | Nháp nằm lại trên máy | E12: soi bộ nhớ trình duyệt | Giữ trong App Shell, không ghi xuống máy |
| P1 | contract | Trần lượt tìm chưa có số | Số Zalo của sàn bị tra không giới hạn | E2: lượt thứ 101 | Mặc định 100 một ngày |
