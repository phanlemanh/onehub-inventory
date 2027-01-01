---
slug: bai-kiem-da-gui-tren-linux
at: 2027-01-01T22:15:34Z
verdict: findings
p0: 0
p1: 4
p2: 4
---
## Findings
| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P1 | evals | Ngưỡng 150 giây của E3 không nói được CI có xanh hay không, vì máy GitHub chậm hơn khoảng 2,9 lần. | Một phần mất 110 giây ở máy chấm: E3 xanh, lên CI khoảng 319 giây thì bị cắt. | Ngưỡng = hạn chia cho hai hệ số chậm. | fixed: ngưỡng còn 69 giây; bài đọc lời đã đo thẳng trên CI, 210 giây trên hạn 480 |
| P1 | evals | Sau commit đã ghim, E1 chỉ canh các dòng của bản kê. | Một commit sau bỏ câu «trang không quá rộng», một luật axe hay nhân đôi sai số: E1 vẫn xanh. | So mọi dòng của tệp ở HEAD với commit đã ghim. | fixed: mất dòng nào cũng đỏ; thêm ba chiều đỏ |
| P1 | contract | Không nói tệp bài kiểm này nằm trong phạm vi mọi phép đo của ZL-8, và bảng bề rộng của ZL-8 chỉ là số của Mac. | Chủ kho tưởng ZL-8 chỉ cũ ở phép E10. | Nói rõ ở phần ngoài phạm vi. | fixed: OOS-2 |
| P1 | evals | `paths` của E3 và E4 thiếu mã của ngăn gửi ở Bảng hàng, dù 27 trên 37 trạng thái là ngăn ấy. | Ai đổi màu hay câu của ngăn: E3, E4 được coi là còn mới. | Thêm các đường dẫn. | fixed: thêm mã của ngăn, màu chung, khoá gói và hai tệp giúp đo |
| P2 | evals | Câu «hàng gộp sau không làm đỏ E1» sai, vì E1 đọc cả HEAD. | Hàng sau sửa một số của bảng Linux: E1 đỏ mà người đọc không hiểu vì sao. | Sửa câu. | fixed: nói rõ hàng sau sửa tệp này thì đọc và ghim lại |
| P2 | contract | Tổng giờ của việc soi tăng từ 300 lên 1.800 giây mỗi màu mà chỉ bài đọc lời có mặt trái. | Chủ kho tưởng phần soi không được thêm giờ. | Nêu con số. | fixed: bảng và Notes |
| P2 | contract | AC-1 và AC-2 nói rộng hơn phép đo về khổ, màu và hệ. | Người duyệt tin lỗi đã thử ở mọi khổ. | Ghi đúng khổ, màu, hệ. | fixed: AC-1 ghi khổ 414, AC-2 ghi Mac, 1440, màu sáng |
| P2 | rang | Lỗi khi xoá thư mục tạm che lỗi gốc; thiếu docker thì chỉ in «nullnull». | Vòng chấm đỏ mà không đọc được vì sao. | Ngắt một lượt giữa chừng, xem còn gì sót. | fixed: in lỗi gốc, thử xoá nhiều lần, dọn cả khi bị ngắt; đã thử ngắt: không còn thư mục hay tiến trình |
