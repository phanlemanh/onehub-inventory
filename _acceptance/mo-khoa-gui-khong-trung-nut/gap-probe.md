---
slug: mo-khoa-gui-khong-trung-nut
at: 2026-12-27T12:46:36Z
verdict: findings
p0: 0
p1: 4
p2: 1
---

# Phản biện context sạch — mo-khoa-gui-khong-trung-nut

Người phản biện chỉ đọc bốn tệp của hồ sơ và tệp bài học cũ, không mở mã, không chạy bài nào. Bản được đọc là bản trước các chỗ sửa ghi dưới đây.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P1 | sổ, Hỏi-1 | Giá của lối khuyên chỉ nêu chiều vô hại; thiếu người quen tìm nút thoát ở bên trái. Cùng dạng lỗi với [go-chu-khong-chon-nham#F1] | Chủ kho duyệt vì tưởng sai thói quen chỉ phải mở lại hộp | Ghi cả hai chiều và thứ tự phím Tab | fixed: đổi hẳn lối. Nút chính nay ở bên phải như quyết định 3/12, nút mở hộp sang trái; chiều nguy hiểm ấy chỉ còn ở lối thứ hai của Hỏi-1 và được nêu ở đó |
| P1 | contract AC-4, evals | Câu Then nói «bên phải» cho mọi hộp, trong khi trên điện thoại hộp khác xếp chồng; không đo chỗ thật của hộp khác | Sửa khung chung làm hộp khác đổi chỗ nút mà bài đơn vị vẫn xanh | Đo toạ độ một hộp khác ở 360 và một phép phá | fixed: AC-4 tách hai vế; E1 đo hộp «Lưu thành liên hệ»; E4 thêm phép «every dialog gets the new places» |
| P1 | contract AC-3 | Thiếu trạng thái không đọc được số hay bị từ chối | Chỗ trống nằm lại mãi như thiếu một nút | Thêm vào trục, AC-3 và bài | fixed: AC-3; E2 hỏi ở năm câu trả lời; E3 thêm phép «the room stays though no button will come». Hộp không có đường đọc lại khi đang mở |
| P1 | contract AC-2, evals | Không nhãn cross-layer, không đếm dòng trong cơ sở dữ liệu; AC-2 không có chiều đỏ | Đếm sai chỗ thì «không có lời gọi nào» xanh mà vẫn có dòng ghi | Đếm dòng thật; phép phá riêng | một phần: E1 dựng lại đúng lỗi ở ba khổ, E4 trả hai chỗ về như ZL-3 thì cả ba đỏ «a call nobody made is written down». Không thêm bài Postgres: hàng này không đổi máy chủ, mỗi lời gọi ghi một dòng đã được ZL-3 đo và ký |
| P2 | evals E5, contract | Chữ bị cắt chỉ xem ở ảnh 360 | Ở 320 chữ tràn mà mọi bài xanh | Đo bề rộng chữ ở mọi khổ; ảnh 320 | fixed: AC-1; E1 đo ở 63 ô; E5 thêm ảnh 320×580 |

Sau lượt phản biện, cách làm đổi theo điểm đầu và lời giám sát: lối giữ đúng quyết định 3/12 lên trước. Lối mới được phản biện lại ở mục dưới.

## Lượt hai — lối mới, 27/12

Người phản biện mới đọc hồ sơ, mã, bài và ảnh; chạy bài đơn vị, không mở trình duyệt. Không thấy khổ màn hay trạng thái nào để cú chạm lại trúng nút xác nhận. 0 P0, 3 P1, 7 P2; đều đã xử lý.

- **P1, giá trong Hỏi-1 sai và thiếu:** viết lại đủ hai chiều của cả hai lối.
- **P1, «chỉ trên điện thoại» không đúng với khoảng trống lúc đọc số:** thiết kế và hợp đồng nay ghi khoảng trống có ở mọi bề rộng.
- **P1, hai lời hứa về chỗ đứng không có bài đỏ:** E1 đo thêm nút mở ở bốn màn từ 640 và nút «Tìm trên Zalo» ở 360; E4 thêm hai phép phá.
- **P2, nút xác nhận quay lại đè lên «Đóng» khi cuộc bị khoá lần nữa:** đã chữa và thành tiêu chí riêng AC-5; hai ca đơn vị đỏ trước khi chữa, E8 giữ phép phá.
- **P2, ở bề rộng 320 chữ thường đã xuống hai dòng:** đã chữa; E1 đòi một dòng, E4 thêm một phép phá.
- **P2 còn lại, chữ trong hồ sơ:** bề rộng nút đóng chỉ hứa ở cỡ chữ thường, số bề cao tách theo phép đo, bề cao của ca chữ to, dòng sổ về khoảng trống, `paths` của E1 và E4.
