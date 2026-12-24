---
slug: nap-tep-trang-thai-da-giao-dich
at: 2026-12-22T04:12:03Z
verdict: findings
p0: 2
p1: 8
p2: 4
---

# Gap probe — nap-tep-trang-thai-da-giao-dich

Một tác tử chưa dự buổi thiết kế đọc hợp đồng, thiết kế, phép đo và mã. Các dẫn chứng nặng đã được đọc lại trong mã trước khi sửa.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | contract | AC-1 gom câu theo dòng thành một hộp, còn bài đã ký của NT-C3 (Q11) ghim mỗi dòng một câu có ô gõ; AC-6 lại nói không bài cũ nào phải sửa. | Không cách làm nào đạt cả hai. | Bài Q11 giữ nguyên và xanh. | fixed: hộp gom đứng trên, câu từng dòng nằm trong phần đóng sẵn; đã thử, bài đọc được ô trong phần đóng |
| P0 | contract | Câu «Đã cọc» là Đang bán đã có sẵn trong từ điển, hay thêm ở Cài đặt, vẫn tự đưa căn lên Đang bán. | Sàn từng bấm một lần: tệp mới không hỏi ai, căn đã cọc gửi được cho khách. | E5 thêm hai sàn có sẵn câu ấy. | fixed: AC-4, design mục 4 bỏ qua câu ấy lúc đọc |
| P1 | design | «Đã bán» và «đã bán.» hôm nay là hai câu; bài đã ký ghim như vậy. | Trái «đúng một lần» mà phép đo vẫn xanh. | E3 đếm hộp với ba cách viết. | fixed: AC-2, gom ở màn |
| P1 | contract | Dòng tệp ghi sẵn Ngừng hẳn mất đường chọn trạng thái khác. | 40 dòng ý là Tạm ngừng chỉ còn ba lý do để bấm. | E1 thêm ca chọn Tạm ngừng. | fixed: AC-1, hộp có các nút trạng thái khác |
| P1 | contract | Nhận đề xuất bán trước rồi mới chọn lý do: không nói nguồn nào thắng. | Hộp nói căn ở Chưa đủ để rao trong khi Áp xong là Ngừng hẳn. | Bảng ca của E2. | fixed: AC-7 |
| P1 | contract | Ô lý do có chữ mà máy chưa đọc được thì hai hộp hỏi cùng một điều. | Trả lời khác nhau thì lý do tuỳ cách viết mã. | Ca ở E2. | fixed: AC-7 |
| P1 | contract | Danh sách chữ hẹp hơn chữ đã đếm, và không nói về ô nhiều phần. | «off market», «Đã cọc - gọi lại sau» vẫn được nhớ là Đang bán. | E5, E6 thêm các ca ấy. | fixed: định nghĩa theo phần và theo cụm; OOS-4 nêu cả «Đang bán, đã cọc» |
| P1 | contract | Trái quyết định 0057, vốn không cho lịch sử giữ chữ tự do. | Phiên sau dựa vào 0057 mà gỡ chữ gốc. | Trang quyết định mới. | fixed: Notes, Hỏi-4, danh sách tệp |
| P1 | contract | Bước che xét từng ô, yếu hơn luật cặp trùng sẵn có. | «nguyễn văn mẫu đã cọc» lọt vào lịch sử không sửa được. | E4 thêm cặp ấy ở hai lượt ghi. | fixed: AC-3, design mục 3 |
| P1 | contract | Sai mã luật sản phẩm: phần nội bộ không ra trang khách là SP-4. | Người duyệt tin nhầm luật nào được giữ. | Đọc lại tệp luật. | fixed: Notes |
| P2 | contract | «Đã bán» và «Đang giao dịch» không bao giờ đọc từ điển. | Bài nạp lần hai xanh dù bỏ luật mới. | E6 đọc riêng bảng từ điển cho từng chữ. | fixed: AC-5, E6 |
| P2 | evals | Bỏ sót hộp dán, bài lịch sử, và phép đếm không chạy hàm gom của màn. | Màn gom sai mà phép đếm vẫn ra 0. | E7, E9. | fixed: E7, E9, OOS-6; câu ở lịch sử đúng cho cả căn dán |
| P2 | evals | Bấm xong hộp biến mất nên không sửa được khi bấm nhầm. | 40 căn vào trạng thái cuối với lý do sai. | E1 thêm ca đổi lý do. | fixed: AC-1, hộp ở lại tới lúc Áp |
| P2 | design | Trên điện thoại dòng tạo lần chào có thể nằm sau «Xem cả…». | Người mở căn trên điện thoại không thấy chữ gốc ngay. | Đọc mã của phần lịch sử. | fixed: ghi vào giới hạn đã biết |
