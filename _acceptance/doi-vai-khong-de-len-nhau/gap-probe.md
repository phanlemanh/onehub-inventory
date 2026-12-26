---
slug: doi-vai-khong-de-len-nhau
at: 2026-12-25T10:11:44Z
verdict: findings
p0: 0
p1: 5
p2: 5
---

# Phản biện context sạch — doi-vai-khong-de-len-nhau

Người phản biện là một tác tử mới, chỉ được giao tệp: hợp đồng, bài đo, câu trên thẻ, sổ quyết định và mã ở `2493d1062`. Chỉ đọc,
không chạy gì. Người soạn đã đối chiếu lại các điểm nặng trong mã trước khi sửa.

Các dòng ghi «lượt hai» và «lượt ba» là của phiên Soát trước vòng chấm, mỗi lượt đọc sau khi các dòng trước đã sửa xong.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P1 | contract | AC-2 không nói tới danh sách và hộp mở lại sau khi bị từ chối | Đóng hộp thì danh sách còn vai vừa bị bỏ; mở lại rồi lưu thì lại bị từ chối | Dòng và hộp mở lại hiện bộ vai mới, không tải trang | fixed: AC-2 và E2 thêm hai điều ấy, và nói bộ vai đã thấy là lúc hộp hiện ra |
| P1 | evals | E6 không kể members-http.test.ts | Bài dùng cơ sở dữ liệu giả đỏ ngoài dự tính | Kể tên tệp và điều phải thêm | fixed: E6 kể tên tệp |
| P2 | contract | Quản trị vừa mất quyền có thể nhận 404 hay 409 thay vì 403 | Câu báo sai lý do | Hỏi lại quyền sau khi có khoá, trước khi so | fixed: Notes và E6 có ca ấy |
| P2 | card | Câu cũ của thẻ mở từ trước bảo thử lại, trong khi thử lại không được | Người dùng bấm mãi | Nói rõ phải tải lại trang | fixed: OOS-1 và thẻ nói rõ |
| P1 | contract | Lượt hai: bấm lại vì mất câu trả lời, hoặc mở lại hộp trước khi danh sách đọc lại xong, thì bị báo về chính lần lưu của mình | Người bấm tưởng có người chen vào | Bộ vai muốn lưu đã có thì trả thành công, không ghi; hộp mở lại hiện bộ vai vừa lưu | fixed: AC-5, E2 và E5 |
| P1 | evals | Lượt hai: bài đếm chỗ gọi vẫn xanh khi một cửa khác tự đọc bộ vai hiện tại làm «đã thấy» | Phép so luôn đúng nên lỗi còn nguyên | Đếm cả bậc trên và đòi «đã thấy» lấy từ yêu cầu | fixed: AC-7 và E7 |
| P2 | contract | Lượt hai: cửa mời lại không giữ khoá thành viên | Vai mới mời có thể bị đè nếu trùng đúng khe | Ghi vào giới hạn | fixed: OOS-5 và thẻ nói rõ |
| P2 | contract | Lượt hai: bộ vai vừa cũ vừa làm mất quản trị cuối cùng thì chưa rõ báo câu nào | Hai người cài đặt hai kiểu | So bộ vai trước | fixed: AC-6 và E6 |
| P1 | contract | Lượt ba: bị từ chối rồi bấm «Lưu» ngay thì ô chọn đã là bộ vai mới, máy chủ trả thành công và màn nói đã đổi vai | Người bấm tin là vai mình muốn đã được thêm | Ca bấm lại khi chưa chọn gì: không gửi, hộp còn mở, không lời báo đã đổi | fixed: AC-2, E2; ca chưa bị từ chối giữ như hôm nay, ghi ở OOS-6 |
| P2 | evals | Lượt ba: E7 đếm theo chữ thì tính cả tệp bài members-http.test.ts | Bài đỏ ngay từ đầu dù mã chỉ có một chỗ gọi | Trừ tệp bài | fixed: E7 |

## Đã kiểm và đúng

Đường đè vai có thật như mô tả; hàm đổi vai chỉ có một chỗ gọi trong mã sản phẩm; bảng Vai × Màn khớp bảng quyền.
