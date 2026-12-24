---
slug: the-can-va-anh-chu-gui
at: 2026-12-24T14:18:30Z
verdict: findings
p0: 1
p1: 13
p2: 5
---

## Findings

Một người soát đọc hồ sơ với mắt mới, chỉ đọc, không chạy lệnh. Mọi dòng đã sửa trong hồ sơ trước khi trình; chưa dòng nào được chạy thử vì chưa có mã. Tám dòng đầu là lần một; mười một dòng sau là lần hai, do một người soát khác đọc bản đã sửa. Bản sửa sau lần hai chưa ai khác soát lại.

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
| P1 | contract | Hỏi-3: lý do bác lối B nói khách đang xem mất ảnh, mà trang khách đã bỏ | Chủ kho chọn dựa trên câu sai | soát lại trang | Nói đúng giá của cả hai lối |
| P1 | design | «Hoàn tác được trong 30 ngày» sai: màn chỉ cho hoàn tác ngay lúc gỡ | Chủ kho tưởng lấy lại được ảnh cả tháng | soát lại trang | Sửa câu ở trang, thiết kế, hợp đồng |
| P1 | contract | Khả năng lỡ mốc 27/12 không được nói ra | Chủ kho duyệt mà tưởng kịp mốc | soát lại trang | Nói thẳng ở Hỏi-1 và Rủi ro |
| P1 | contract | Dấu của ảnh lộ mã căn người khác giữ, trái AC-12 của ZL-2 | E đọc được mã căn D giữ | E5: 0 lần thấy ở E | Người không giữ căn chỉ thấy «một căn khác» |
| P1 | design | So thẻ sau lúc bấm chưa có đường làm: chỗ ấy không có phiên người | Tin chờ gửi vẫn đi với giá cũ | E3: đổi từng cột của căn | So dấu của căn trong cơ sở dữ liệu; nói câu hỏi hẹp trên trang |
| P1 | contract | Hộp xoá ở màn Liên hệ không khai màn, trạng thái, quyền đọc | Trưởng nhóm thấy hộp trống mà vẫn bấm xoá | E8, E9: phiên T | Thêm màn, ba trạng thái, hàm đọc hẹp |
| P1 | evals | Trần ảnh lớn chỉ có ở nền chạy thật, bài đo chạy tại máy | Xanh hết mà ảnh lớn không mở được | E10: hai bước ảnh lớn trên bản thử | AC-10 đòi thử trên bản thử |
| P2 | design | Hai lý do chặn thiếu câu: đổi người giữ, gỡ chủ nhà | Bài đo đòi câu không có | E3 | Viết đủ bốn lý do |
| P2 | design | Căn khoá trong menu vừa không bấm được vừa ghi mở hồ sơ | Người dựng làm sai một bên | E9 | Dòng không bấm được |
| P2 | design | Di trú thiếu chỗ cho lời kèm ảnh | Tin ảnh có lời bị cơ sở dữ liệu từ chối | E4: lời kèm | Cột riêng cho lời kèm |
| P2 | evals | Không bài đo nào đọc thẳng bảng ảnh từ sàn khác hay vai dịch vụ | Lộ dữ liệu giữa hai sàn mà vẫn xanh | E5: 0 dòng | Thêm vào E5 |
