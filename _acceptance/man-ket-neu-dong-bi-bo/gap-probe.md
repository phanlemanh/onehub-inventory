---
slug: man-ket-neu-dong-bi-bo
at: 2026-12-24T07:27:03Z
verdict: findings
p0: 2
p1: 6
p2: 4
---

# Phản biện context sạch — man-ket-neu-dong-bi-bo

Người phản biện đọc hồ sơ rồi đối chiếu với mã ở `a31396589`; không chạy bài nào. Máy đã đọc lại mã cho các phát hiện 1 tới 5, 7, 8, 9 trước khi
sửa. Phát hiện 6 dựa thêm trên ca «known limit» của dãy U ở `6764d33cc`.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | contract, evals, design | Sai lúc dữ liệu đổi: đổi trước khi bấm Áp thì máy đã dừng và cho xem trước lại | Người khác mở tin trước khi bấm Áp: không bao giờ tới màn kết có dòng bị bỏ | Chen việc đổi giữa lúc mở lần nạp và lúc ghi lô | fixed: AC-1, AC-6, bảng lý do; E1 và E4 chen đúng chỗ; thêm ca 409 |
| P0 | contract, evals, design | Trần «số câu lệnh không tăng» không làm được: máy tra từng mã | Lô 150 dòng bị bỏ thêm khoảng 300 câu; nạp lại tệp đã có tin thì tra lại mọi mã | Đếm câu lệnh ở lô 0, 2 và 150 dòng bị bỏ | fixed: màn gửi dòng đã hứa, máy chủ chỉ xét dòng ấy; AC-8 đổi thành trần đo được; E1 ca (7) |
| P1 | design, evals | Bản ghi có lý do của ô khác, không phải của dòng | Dòng có mã và diện tích: lý do đọc ra là của ô diện tích | Ca mã và diện tích, ca mã và ô lỗi | fixed: chỉ đọc lý do của ô mã căn; AC-3; E1 ca (3) |
| P1 | contract, evals | Dữ liệu đổi giữa lần ghi và lần gửi lại | Tin của dòng đã thêm bị xoá rồi mới «Thử lại»: màn nói căn đang có tin, sai | Ca xoá tin, ca hoàn tác trước khi gửi lại | fixed: AC-5 thu hẹp, câu cho lý do không gọi tên được; E1 ca (5) |
| P1 | design, contract | Không xét tin còn mở hay đã đóng | Dòng 1 trạng thái Rút, người khác mở tin: màn đổ cho dòng 1 | Hai ca trạng thái Rút | fixed: AC-2; E1 ca (2) |
| P1 | design, contract | Ví dụ hai mã một căn không còn xảy ra ở bản mới của dãy U | Dựng đúng ví dụ thì không mất dòng nào | Cảnh Quản trị sàn đặt dự án giữa hai lô | fixed: ví dụ và E1 ca (2) theo ca có thật của dãy U |
| P1 | contract, evals | «Hoàn tác» khi hộp kết quả còn mở | Thông báo tắt sau 4 giây lúc đang đọc; hay hoàn tác rồi mà hộp vẫn ghi đã thêm | Đóng hộp rồi mới có thông báo | fixed: AC-7; E2 ca (6) |
| P1 | contract, design | Phần đọc danh sách lỗi thì mất cả lô đã ghi đúng | Câu đọc lỗi ở lô ba: lô ba bị huỷ, «Thử lại» lỗi mãi | Phép phá cho phần đọc ném lỗi | fixed: AC-6, câu báo chưa đọc được; E1 ca (6) |
| P2 | design, contract | Còn lý do thứ năm: mã dạng ngày bị gỡ | «8-May» không khớp câu nào | Ca lý do lạ | fixed: câu cho lý do không gọi tên được; E1 ca (3) |
| P2 | design | Số dòng không khớp Excel khi có dòng trống hay gộp trang | «Dòng 9» là dòng 12 trong Excel | Nói rõ cách đếm | fixed: câu nói không tính dòng trống, thêm chữ về trang gộp; phần khớp số Excel để ngoài phạm vi |
| P2 | evals | Máy chủ giả của bài màn có thể lệch gói thật; phép chấm khuôn không chứng danh sách | Hai bài cùng xanh mà màn trống lý do | Dùng chung kiểu dữ liệu | fixed: E2 dùng kiểu của máy chủ; E5 ghi rõ chỉ canh bố cục |
| P2 | design | Chưa nói chụp danh sách đã hứa lúc nào | Bấm «Bỏ dòng» khi đang ghi thì dòng bị bỏ thật không hiện | Ca bấm khi đang ghi | fixed: chụp lúc bấm Áp; E2 ca (4). Dòng «ô giữ chữ gốc» vẫn lấy số xem trước, ghi ở Giới hạn |
