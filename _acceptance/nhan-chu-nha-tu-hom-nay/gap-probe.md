---
slug: nhan-chu-nha-tu-hom-nay
at: 2026-12-24T07:37:14Z
verdict: findings
p0: 2
p1: 8
p2: 0
---

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P0 | contract | AC-7 đòi D thấy «Chưa đi» khi vừa mất căn, AC-5 và AC-8 đòi D hết thấy căn; ca mất mạng sau khi tin đã tới máy chủ bị ghi là chưa đi | Hai phép đo không thể cùng xanh; D gửi lại và chủ nhà nhận hai tin | E7 đo từng ca theo bảng viết trước | fixed: AC-7 tách tám ca; mất căn thì việc rời màn kèm lời báo; mất mạng tách trước và sau khi tới máy chủ |
| P1 | contract | Lần thử Zalo thật dùng lại cặp số đã nhắn nhau, nên không thử tin đầu tiên cho người bạn chưa nhắn bao giờ | E12 xanh mà đường chính hỏng khi dùng thật | E12 đỏ khi thiếu bước xác nhận hai số chưa từng nhắn | fixed: AC-12, Notes, E12 đòi một số mới |
| P1 | design | Không nói khi một căn có nhiều lần hỏi trong lượt | Chủ nhà thứ nhất đã trả lời mà dòng vẫn ghi đang chờ người thứ hai | E6 thêm hai ca, E7 thêm ca gửi lại ở Hộp thư | fixed: luật gộp ở design, AC-6, AC-7 |
| P1 | contract | «Đã có cuộc» và «chưa là bạn» chồng nhau; hồ sơ nới câu của lộ trình mà không nói | Người mới được mời có cuộc trống lại hiện ô viết | E2 đo bảng chín ô | fixed: bảng ở AC-2; chỗ khác lộ trình ghi ở Đường đo và trên thẻ |
| P1 | contract | Hộp thư và hai hồ sơ có đổi mà không có trạng thái, ảnh hay ô quyền | Dòng việc kế cắt mất tên chủ nhà mà mọi phép đo vẫn xanh | E11, E11U chụp cả các mặt ấy | fixed: screens thêm inventory, contacts; bảng trạng thái thêm sáu dòng; bản mẫu có màn Hộp thư |
| P0 | contract | Vòng soát 2: mời xong, chủ nhà đồng ý mà ngăn đứng mãi ở «Đã mời» vì chỉ được tìm một lần | Đường chính của lối b không bao giờ tới ô viết | E2 đo trọn đường mời, nhận lời, tìm lại, gửi | fixed: «Tìm trên Zalo» có ở ô «Chưa là bạn» và «Đã mời» |
| P1 | contract | Vòng soát 2: «đã là bạn» là điều biết ở lần tìm trước, có thể đã cũ | Tin đầu tiên đi khi là bạn với số cũ của sàn, số vừa đổi, hay bạn của sàn khác | E2 thêm ba ca từ chối ở cơ sở dữ liệu và ca huỷ kết bạn | fixed: AC-2 ghi theo lần tìm gần nhất |
| P1 | contract | Vòng soát 2: «Mở Hộp thư» với Trưởng nhóm nói trái nhau giữa AC-10 và bảng vai | Dựng xong một trong hai phép đo đỏ | E10 thêm ca Trưởng nhóm | fixed: người giữ căn và Trưởng nhóm có nút, Quản trị sàn và người được giao thì không |
| P1 | contract | Vòng soát 3: AC-8 và E8 cấm mọi vai khác đọc tin, trái luật đọc của ZL-3 vào trước | Mã đúng làm E8 đỏ, câu trên thẻ thành sai | E8 so tập người đọc với luật chung của cuộc | fixed: AC-8 tách Hôm nay và Hộp thư; người khác không gửi lại được tin hỏi về căn của D |
| P1 | contract | Vòng soát 4: «D gửi lại» vẫn đúng chữ khi C đã sang người khác mà D còn đọc được cuộc | D ghi vào căn không còn giữ, còn E được bảo để D gửi | E7 ca căn đổi người và ca chưa ai giữ | fixed: xét theo người đang giữ căn lúc bấm |
