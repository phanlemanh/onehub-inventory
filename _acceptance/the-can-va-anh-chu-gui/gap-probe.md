---
slug: the-can-va-anh-chu-gui
at: 2026-12-24T14:02:50Z
verdict: findings
p0: 1
p1: 6
p2: 1
---

## Findings

Một người soát đọc hồ sơ với mắt mới, chỉ đọc, không chạy lệnh. Mọi dòng đã sửa trong hồ sơ trước khi trình; chưa dòng nào được chạy thử vì chưa có mã. Bản đã sửa chưa được soát lần hai.

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | contract | Người cùng giữ căn của một chủ nhà: chỗ nói xem được ảnh, chỗ nói không | Làm đúng luật ZL-2 thì bài đo đỏ, hoặc chủ kho tưởng chỉ một người xem được | E4: E xem được, F và bốn người khác không | Theo luật ZL-2; nói rõ trên trang cổng |
| P1 | design | «Gửi lại» tin có thẻ khi căn đã khác; căn thôi gửi được sau lúc bấm | Thẻ mới đè thẻ đang chọn, hoặc tin chào giá vẫn đi khi căn vừa bán | E3: mười ô, và ô viết đang có chữ và thẻ khác | Một luật: căn khác thứ đã xem thì không đi; thêm hai trạng thái |
| P1 | design | Ai giữ ràng buộc «một tin một ảnh» khi hoàn tác lần gỡ | Căn có hai ảnh của một tin, hay lỗi không có câu | E5: hoàn tác và thêm lại cùng lúc | Khoá nguồn trung tính ở ảnh, `listings` giữ ràng buộc và câu từ chối |
| P1 | design | Dấu của nhóm khi ảnh ở nhiều căn, đã sang «Gửi được», hay bị cố ý bỏ lại | Màn nói sai ngăn; người sau lấy nhầm ảnh giấy tờ | E5: bảng dấu viết trước | Dấu không nói ngăn; nút cả nhóm chỉ có khi chưa ảnh nào vào; thêm hai trạng thái |
| P1 | decisions | Ảnh «Gửi được» ở lại mà không ai biết là ảnh nào | Ảnh của người đã đòi xoá còn mãi | E8: từ hộp xoá tới đúng ảnh | Hộp xoá cho thấy từng ảnh trước khi bấm |
| P1 | decisions | «Không tự chép ảnh» có giá là mất ảnh mà chủ kho chưa được nghe | Sáng hôm sau mọi ảnh đều «không còn» mà nghiệm thu vẫn xanh | E10: ảnh mất trước 24 giờ là đỏ | Nêu thẳng trên trang cổng; mất trước 24 giờ thì chủ kho quyết lại |
| P1 | design | Ảnh lớn trên bản thật | Ảnh trên 4,5 MB bị nền chạy chặn, như Quỹ hàng từng gặp | E4, E7: ảnh 19 MB; E10: ảnh trên 5 MB | Trả ảnh theo dòng chảy |
| P2 | contract | Số đo một tuần lẫn với mốc 27/12; nguồn của số «Zalo không còn giữ ảnh» | Không kết luận được | E7: dấu giờ đúng một lần | Tách hai mốc; khai dấu giờ ở mô hình |
