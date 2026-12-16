---
slug: cho-ten-mien-doi-ban
at: 2026-12-16T00:39:02Z
verdict: findings
p0: 1
p1: 4
p2: 0
---

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P0 | sổ | Hai dòng «chỉ đọc lại khi là bản cũ» và «tra commit bản cũ theo mã bản» ghi nguồn mục tiêu mà câu trích không quyết lựa chọn [cach-ly-don-nhan-dai#F1] | Người duyệt tưởng hai lựa chọn lõi đã có luật buộc nên không xem lối khác | Đọc riêng câu trích phải suy ra được lựa chọn | fixed: dòng đầu đổi sang một-lối (lời giao dặn lỗi khác đỏ ngay); dòng sau thành Hỏi-2 chờ chủ kho, kèm lối khác và giá |
| P1 | contract, evals | Không nói kết cục khi chính bản cũ có lỗi khác hay sai khuôn; không đo câu mất kết nối cùng commit khi không biết bản cũ | Lượt đưa bản để sửa lỗi của bản đang chạy vẫn đỏ giả mà mọi phép đo xanh; mã chờ nhầm khi không biết bản cũ | Tách ca của bản cũ khỏi ca của bản mới; E5 thành 12 ca | fixed: AC-3 kê lỗi theo từng bản (14 lỗi, E3 30 ca); AC-5 và E5 thêm câu mất kết nối cùng commit (12 ca); giới hạn nêu ở OOS-5 |
| P1 | contract, evals | Nhánh mất kết nối mãi không nói kết cục sau khi lùi; sổ tay gộp hai ca một hàng | Người trực đọc «đã lùi về bản cũ» và làm như bản cũ khoẻ, trong khi người dùng ở bản mất kết nối | Ghim dòng sau khi lùi; sổ tay có hàng riêng | fixed: AC-4 và E4 ghim dòng «lùi bản ĐỎ …»; AC-8 và E8 đòi hai hàng, hàng mất kết nối coi như sự cố |
| P1 | contract, design, evals | Không định nghĩa số giây là giờ thật hay số danh nghĩa | In số danh nghĩa mà mọi phép đo xanh, số dùng để xem lại trần sai | Ca máy chủ giả trả lời chậm biết trước | fixed: AC-1 định nghĩa giờ thật; E1 thêm ca chậm 120 ms mỗi lần đọc; E9 thêm chỗ phá «in số danh nghĩa» |
| P1 | contract, sổ | Câu về trần 30 giây trình như câu còn chờ trong khi sổ ghi đã đi theo khuyến nghị | Chủ kho để trống câu ấy vì nghĩ máy còn chờ, trần 30 giây vẫn vào lệnh đưa bản thật lên | Trạng thái mỗi câu hỏi khớp dòng sổ | fixed: câu về trần ghi rõ máy đã đi theo 30 giây, phủ quyết được tới trước khi gộp; Hỏi-1 và Hỏi-2 chờ chủ kho |
