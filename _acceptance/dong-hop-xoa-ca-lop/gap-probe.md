---
slug: dong-hop-xoa-ca-lop
at: 2026-12-17T22:05:00Z
verdict: findings
p0: 3
p1: 2
p2: 0
---
## Findings
| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | design | Trục cách đóng thiếu lúc «đóng khi hộp đang hỏi máy chủ»; fate không có «đang hỏi»; 8 ô «sau câu trả lời × mất, đã xoá × hỏi được» không thể có mà vẫn tính là ô chạy, trong đó có ô gốc mà E1, E7d, E10 gọi tên | Trưởng nhóm bấm «Thôi» khi phép hỏi còn đang đi: không ô nào đo, lưới có thể báo sai mà bảng xanh; thợ S3 gặp 8 ô không thể có thì số ghim đỏ hay phải dựng cảnh giả | Thêm lúc «đang hỏi»; xếp 8 ô vào ô không thể có lý do; đếm lại; đặt lại ô gốc | fixed: trục cách đóng 13 (ba lúc × bốn cách + chờ trong hộp), fate thêm `checking`, bảng 225 ô / 64 không thể / 161 chạy (design D4, AC-5, AC-7, E5, E7); ô gốc nay là cả họ «… · mất · đã xoá · hết người · …»; e2e «đóng lúc đang hỏi» ở E17 |
| P0 | contract | Dòng sổ d-4 ghi nguồn mục-tiêu nhưng câu trích 0056 chỉ buộc bảng, không buộc lối một hàm closeOutcome [xoa-du-lieu-khong-sot#F1] [cach-ly-don-nhan-dai#F1] | Chủ kho tưởng lối một hàm do luật buộc nên không xem lối khác | Dòng sổ mới nguồn một-lối, nêu lối khác và vì sao chết | fixed: dòng mới supersedes d-20261217T214735Z-4, nguồn một-lối (lối «giữ đường đóng riêng + bảng» chết vì bốn lần cùng họ lỗi); design D2 nêu lối khác |
| P0 | contract | Dòng sổ d-7 máy tự chọn lời mới «Chưa xoá tên và số của liên hệ này.» và luật nói/không nói, nguồn trích không buộc hai điều ấy | Lời mới ra người dùng mà chủ kho chưa duyệt; thấy ở ảnh E11 thì phải mở lại hợp đồng sát 21/12 | Lời mới thành câu hỏi ten-va-chu; luật đổi sang một-lối | fixed: dòng mới supersedes d-20261217T214735Z-7 (luật, nguồn một-lối) và Hỏi-3 (lời, chỉ-người) lên thẻ |
| P1 | contract | Mục Đường đo trỏ sai mã eval; ngưỡng «mỗi ô đỏ khi bỏ sửa» chỉ đo cả bảng đỏ và ô gốc đỏ | Chủ kho ký theo mã sai; ô hành vi không đổi vẫn xanh trên main mà không ai nói ngưỡng bị thu hẹp | Sửa mã; nói rõ ngưỡng áp cho ô nào; E7d in ô xanh trên main kèm lý do | fixed: Đường đo trỏ E7, E7d, E1–E5, E8, E9, E10, E14, E15, E17, E18; E7d đòi mọi ô chạy đỏ trên main trừ `GIONG_MAIN` kê sẵn có lý do, ô xanh không lý do làm phép đo đỏ |
| P1 | contract | AC-4, AC-5 đi qua máy chủ mà không nhãn cross-layer; vế tải lại trang của AC-5 chỉ đo ở E15 (gắn AC-3) | Bỏ E15 thì AC-5 mất thước; lời từ chối thật lệch máy chủ giả thì ô treo xanh trong jsdom mà im trên trình duyệt | Gắn cross-layer; tách bài AC-5; thêm e2e AC-4 | fixed: AC-4, AC-5 gắn (cross-layer); E17 (AC-5, «chưa rõ» + tải lại + đóng lúc đang hỏi), E18 (AC-4, đóng lúc treo rồi máy chủ thật trả bản mới); E15 chỉ còn AC-3 |
