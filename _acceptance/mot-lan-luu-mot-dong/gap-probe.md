---
slug: mot-lan-luu-mot-dong
at: 2026-12-28T22:31:00Z
verdict: findings
p0: 3
p1: 7
p2: 2
---

Một tác tử tươi đọc hồ sơ và mã, không thấy hội thoại. Máy soạn kiểm lại các mục nặng trên mã trước khi sửa.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | design | Một cuộc gọi thật có thể bị coi là lần gửi lại | Rời ra, gọi lại thật, ghi như cũ: màn báo đã lưu mà không ghi | Bấm lại sau khi rời | fixed: AC-2 hỏi kèm giờ, bảng dòng 3, E3, E4 |
| P0 | design, evals | Lần đầu còn đang gửi chưa có luật | Đóng lúc đang lưu, mở lại, lưu như cũ: hai cuộc | Lần đầu treo rồi mới có kết cục | fixed: AC-2, bảng dòng 3, E3 |
| P0 | contract | Lối «Gọi chỉnh giá» hứa điều không đúng | Màn bảo bấm lại ở lối không tạo cuộc gọi | Câu trên lối ấy | fixed: lối này không đổi gì, E3. Đổi 29/12: lối này nay ghi cuộc gọi (quyết định 0110) và được bảo vệ như ba chỗ kia, sổ `d-20261229T063109Z-21` |
| P1 | contract | Căn đã đổi thì kết quả cũ không chọn lại được | Màn nói không có gì để lưu, người dùng không biết cuộc đã ghi | Hạ giá, đọc lại trang, mở lại | fixed: AC-4, bảng dòng 5, E3, E4 |
| P1 | design | Đổi chữ rồi trả về như cũ chưa có luật | Có thể thành hai cuộc | Đổi, bị nhắc, trả về, lưu | fixed: AC-4, bảng dòng 2, E3 |
| P1 | contract | AC-3, AC-4, AC-8 cãi nhau | Cùng một ca, một tiêu chí đòi hỏi, một tiêu chí cấm hỏi | Đọc chữ | fixed: AC-3 nói rõ trang chưa tải lại; AC-4 không hỏi thêm |
| P1 | contract | Nói «Chưa lưu» khi có thể đã lưu | Lần đầu chưa rõ, bấm lại lúc mất mạng | Câu trên màn | fixed: AC-9, E3 |
| P1 | contract | Kê thiếu hai hành vi đã ký | Chủ kho duyệt mà không biết | Bảng «Hành vi đã ký bị đổi» | fixed: thêm hai dòng, AC-7 |
| P1 | design | Thiếu tệp; đảo thứ tự kiểm của máy chủ | Trang cũ nhận câu trả lời khác hôm nay | Yêu cầu không mang mã | fixed: kê đủ tệp, giữ nguyên thứ tự khi không thấy mã, E1 |
| P1 | evals | Có ca không làm được ở ngăn kết quả | Ca bị bỏ im lặng | Bảng chỗ ghi và phần nội dung | fixed: hợp đồng nói ngăn có gì, E3 khai ô không có thật, E4 |
| P2 | design | Lùi bản thì trang đang mở không lưu được cuộc gọi | Máy chủ cũ từ chối trường lạ | Trang mới, máy chủ cũ | fixed: mã đi ở phần đầu của yêu cầu, AC-10 |
| P2 | contract | Nói kỹ về lỗi chưa chữa ở cửa khác | Kho công khai | Đọc chữ | fixed: rút còn tên phần việc |
