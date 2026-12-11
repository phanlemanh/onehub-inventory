---
slug: nap-tep-ghep-cot-theo-chuan
at: 2026-12-11T10:00:00Z
verdict: findings
p0: 1
p1: 4
p2: 0
---

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | contract | Dòng sổ d-10 máy quyết gói cả «Ngân hàng», «Xác nhận chủ nhà» vào cột chủ nhà; câu trích chỉ liên quan, không quyết; thiết kế hứa lấy lại cột bị gói trong khi máy chủ chặn | Cột «Xác nhận chủ nhà» ghi ngày hay độ tươi của tin bị bỏ hẳn ở mọi lần nhập, phép đếm ô mất vẫn xanh vì loại trừ đúng các ô ấy | Thay d-10 bằng dòng mới; thiết kế và AC-7 nói cùng một điều; E1 có ca đối chứng | fixed + human-gate1: dòng sổ mới thay d-10 — giữ đúng bộ nhận ra của hàng 11, bỏ hai cụm máy tự thêm; «Ngân hàng» thành trường riêng; «Xác nhận chủ nhà» bị luật hàng 11 bắt theo chữ «chủ nhà» nên thành Hỏi-4 (khuyên giữ luật); AC-7, thiết kế (lời hứa lấy lại chỉ còn cho cột số thứ tự) và E1 ca (15) sửa theo |
| P1 | evals | Ma trận E1 thiếu phần tử của các trục Coverage: cột rỗng, hai cột cùng trường, màu ở ô khác, gạch một ô, 20 trường sẵn, nhãn sàn và nhãn chuẩn | Dòng chỉ có ô giá gạch bị tính là gạch ngang rồi đánh Đã bán; hai cột cùng Giá bán đè nhau mà không ca nào đỏ | Ma trận đủ viết trước, đối chứng âm ra không dấu | fixed: E1 thêm ca (18)–(24), ma trận ghi rõ 24 ca, số assert bằng số ca |
| P1 | evals | Tệp có dấu dòng dựng tay bằng fflate đúng khuôn bộ đọc chờ; Coverage không có trục cách ghi màu (theme kèm tint, indexed) [nap-tep-doc-dung-hinh-dang#F2] | Tệp thật tô màu theme kèm tint; bộ đọc không thấy màu hay gộp bốn màu làm một, nhóm màu rỗng hay sai số dòng | Tệp lưu bằng trình ghi thật có ba cách ghi màu; trục cách ghi màu | fixed một phần: thêm trục cách ghi màu vào Coverage và ca (24) bốn cách ghi ra bốn dấu; deferred: máy này không có trình ghi bảng tính để đi vòng qua tệp thật — tệp thật của chủ kho là phép thử ở phiên nghiệm thu; ghi trên thẻ Cổng Phạm vi |
| P1 | contract | AC-3 (tên lấy từ trang khác) đi qua máy chủ mà không gắn cross-layer, không eval lớp máy chủ | Màn hiện tên mượn, máy chủ tạo trường riêng tên «11.5» hay đoán khác màn | Gắn cross-layer; E4 có ca qua cửa thật đọc bằng SQL, kèm đối chứng | fixed: AC-3 gắn (cross-layer); E4 thêm ca (e) và đối chứng trang khác số cột |
| P1 | evals | E8 hỏi điều không có trong đầu vào: «như mẫu của chủ kho», màu đúng màu tệp, số đúng | Bộ chấm thấy số nào cũng hợp lý nên đạt | Thêm bảng chữ từ đáp án vào steps, bỏ vế không có đầu vào | fixed: bỏ vế «như mẫu»; steps mở dap-an.json để so số dòng vàng, số dòng gập, màu và số dòng từng dấu |
