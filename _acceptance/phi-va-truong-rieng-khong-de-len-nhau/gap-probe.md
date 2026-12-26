---
slug: phi-va-truong-rieng-khong-de-len-nhau
at: 2026-12-25T10:11:44Z
verdict: findings
p0: 4
p1: 7
p2: 4
---

# Phản biện context sạch — phi-va-truong-rieng-khong-de-len-nhau

Người phản biện là một tác tử mới, chỉ được giao tệp: hợp đồng, bài đo, câu trên thẻ, sổ quyết định và mã ở `2493d1062`. Chỉ đọc,
không chạy gì. Người soạn đã đối chiếu lại các điểm nặng trong mã trước khi sửa.

Các dòng ghi «lượt hai» là của phiên Soát trước vòng chấm, đọc sau khi bảng trên đã sửa xong.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | contract | Bài thứ ba phải đổi: luu-song-song của lich-su-muc-thue-phi đòi hai lần lưu cùng dựa trên một mức đều được nhận | Chủ kho duyệt trên câu «hai bài» là sai; AC-5 và E8 không thể cùng xanh | Kê câu cũ, câu mới, và giữ phép đo thứ tự giờ | fixed: Context, thẻ, Hỏi-1 và E8 kê đủ ba bài; bài mới giữ chiều đỏ luu-song-song: thu-tu |
| P0 | contract | Máy chủ đọc mức rồi đọc dấu bản bằng hai câu; một lần lưu chen giữa thì màn giữ mức cũ kèm dấu mới | Lần lưu sau qua được phép so và xoá khoản người kia, mọi bài vẫn xanh | Mức và dấu bản cùng một lần lưu; chen một lần lưu giữa hai câu đọc | fixed: AC-1 thêm điều ấy; E1 thêm ca phi-doc-mot-ban |
| P0 | contract | AC-6 không nói lưu lại lần hai thì sao | Màn tự lấy dấu bản mới khi bị từ chối, lần bấm thứ hai đè trong im lặng | Chưa chọn mà lưu lại thì vẫn bị từ chối | fixed: AC-6 định nghĩa hai nút theo màn khách; E7 thêm ca và chiều đỏ «lưu lại lần hai đã đè» |
| P1 | contract | Phép kiểm khoản chạy trước phép so | Khoản người khác vừa bỏ thì người lưu nhận câu báo khoản sai | So bản trước khi kiểm khoản | fixed: AC-1 và E1 có ca ấy |
| P1 | contract | Hai người cùng chọn dự án cho một căn chờ khớp cũng đè nhau, không dòng nào nhắc | Người duyệt tưởng đã phủ hết | Thêm giới hạn hoặc tiêu chí | fixed: OOS-1 và thẻ nêu tên |
| P1 | decisions | Câu «hai hồ sơ trước hoãn trạng thái này» dễ hiểu sai thành hồ sơ của hai màn này | Hồ sơ của hai màn ghi trạng thái ấy là đạt, dẫn bài của Bảng hàng | Viết lại theo sự thật | fixed: sổ và Notes viết lại |
| P2 | evals | E3 nói lấy hàm dựng gói của hộp «Sửa», nhưng hôm nay chưa có hàm ấy | Bài gõ tay gói gửi, không đo màn | Tách hàm và buộc hộp gọi nó | fixed: E3 nói rõ |
| P2 | evals | E9 chưa định nghĩa một cửa là gì; một lối gọi phục vụ bốn phần | Phần mới lọt qua bài quét | Cửa là lối gọi ghép với phần | fixed: AC-8 và E9 định nghĩa |
| P2 | card | Câu đầu thẻ nói người lưu sau được báo, nhưng đổi tên thì lưu luôn, không báo | Chủ kho hiểu sai | Sửa câu đầu | fixed: thẻ sửa |
| P2 | contract | Câu mới của bài đổi tên đứng một mình không đo danh sách còn đủ | Bỏ E3 thì mất sự bảo vệ của bài cũ | Nói rõ hai bài đi cùng nhau | fixed: Context nói rõ |
| P0 | contract | Lượt hai: «Giữ bản của tôi» không bao giờ lưu được khi người kia vừa bỏ khoản mình còn giữ | Máy chủ báo khoản không còn, bảo tải lại trang; tải lại là mất phần đang gõ | Khoản bị bỏ thì vào lại như khoản mới | fixed: AC-6 và E7 thêm ca; chạy thử trên Postgres thấy «Phí môi giới» cũng vướng |
| P1 | evals | Lượt hai: E1 đòi số bản mức chỉ tăng một ở cả sàn chưa có mức | Lần lưu đầu của sàn ấy ghi hai bản; bài đỏ trên mã đúng | Tăng một hoặc tăng hai theo sàn | fixed: E1 sửa |
| P1 | evals | Lượt hai: ca phi-doc-mot-ban không có chiều đỏ | Lỗi đọc hai câu còn mà bài xanh | Bản đọc hai câu phải làm ca đỏ có tên | fixed: E1 thêm chiều đỏ và exit 2 |
| P1 | contract | Lượt hai: ba câu mới nói chưa đủ điều kiện để chặt hơn | Bài 1 đứng một mình không chặt hơn; bài 3 có thể hết đo thứ tự giờ | Nói cả cặp; nói lúc đọc dấu bản | fixed: Context sửa cả ba bài |
| P1 | contract | Lượt hai: bấm lại vì mất câu trả lời thì bị báo người khác vừa sửa | Người bấm tưởng có người chen vào | Thứ muốn lưu đã có thì trả thành công, không ghi | fixed: AC-7 và E8 |

## Đã kiểm và đúng

Ba đường đè có thật như mô tả; máy chủ giữ danh sách cũ khi không nhận danh sách; bảng Vai × Màn khớp bảng quyền; các hồ sơ được dẫn đều đã ký.
