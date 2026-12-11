---
slug: hom-nay
at: 2026-12-09T00:16:00Z
verdict: findings
p0: 0
p1: 7
p2: 3
---

# Phản biện context sạch — hom-nay (lần hai)

Một phiên đọc riêng, chỉ đọc bản thiết kế, hợp đồng, tiêu chí, sổ quyết định, bài học từ hồ sơ trước và ô cơ hội, sau khi
chủ kho chốt hướng Trang chủ ngày 2026-12-09. Lượt này soi phần đổi (AC-1, AC-2, AC-10, AC-11, AC-12, Đường đo, Hỏi-6,
Hỏi-9 đến Hỏi-11, các ô E1U, E2, E10, E10e, E11 đến E12U, mục 3.1 và 3.6–3.9 của bản thiết kế, dòng sổ 27–38). Lần một
(2026-12-08, 2 P0 và 3 P1, xử đủ) nằm ở commit 930ed28d của nhánh.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P1 | evals | Ca phạm vi của E2 chạy ở tầng DB, gọi thẳng hàm đọc; chỗ đọc địa chỉ và thân yêu cầu là trang, và ca thiếu đối chứng dương | Trang truyền mã người khác vào hàm luật nay nhận một tập người giữ; bài DB vẫn xanh, Đầu chủ A thấy căn của B cùng sàn | Ca e2e-db bằng phiên của A mang mã của B, B có căn đủ điều kiện; đối chứng: phiên B thấy căn ấy | fixed: ca chuyển sang E2c (e2e-db, paths có page.tsx) với đối chứng pham-vi-doi-chung-b, bài phá thử ghép theo |
| P1 | contract | «Đường đo» còn đọc nhóm khuôn «hom-nay» trong khi AC-10 đã đổi sang «trang-chu» | Ngưỡng sống duy nhất của ô cơ hội đếm theo tên nhóm không còn, Cổng Giá trị đọc là chưa đạt dù AC-10 xanh | Sửa «Đường đo»; E10 ghim dòng --dem có nhóm trang-chu với một màn today | fixed: «Đường đo» và E10 đổi sang trang-chu, E10 ghim dòng đếm |
| P1 | contract + evals | AC-11 chỉ hứa dấu khi mở hay tải lại; E11U đòi dời chỗ ngay sau «Gọi», và dữ liệu mẫu không nói căn nào được mở số | Bản làm đúng chữ AC-11 trượt E11U; nếu căn mở số vốn đứng cuối thì E11U xanh mà không có sắp hai phần | AC-11 nói thời điểm dời chỗ; ca e2e-db ba căn 30 · 20 · 12 ngày ghim thứ tự | fixed: AC-11 thêm thời điểm dời chỗ và giới hạn máy tính; E11b ghim hai thứ tự ở 360 và thứ tự không đổi ở 1440; E11U nêu căn |
| P1 | evals | Bài phá thử «hai định nghĩa» ghép với bài hàm thuần; ca khớp khung không ghim dữ liệu làm hai định nghĩa lệch | Dòng kết quả đếm bằng một câu riêng ở tầng đọc, dữ liệu mẫu cho hai số trùng, mọi ô xanh | Ca e2e-db với căn mốc rỗng, mốc 16:59/17:00 UTC, căn không Đang bán; M = số dòng = số ghim | fixed: E12b ghim bốn căn ấy, bài phá thử ghép với hang-tuoi-khop-khung |
| P1 | evals | Bốn ô của dòng kết quả đo ở hàm thuần trong khi lời hứa là chữ trên màn; ca đổi cùng lúc chỉ thử «Giữ giá», lối không đổi N | Màn vẽ «Hàng tươi 0/0 căn» khi N = 0, hay giữ N cũ sau «Đã cọc»; mọi ô xanh | Đo bốn ô ở chữ đã vẽ; thêm chuỗi dòng kết quả trước và sau cho năm lối ghi | fixed: E12c đo chữ đã vẽ khớp nguyên chuỗi; E12b thêm hang-tuoi-nam-loi-ghi (hằng 5); AC-12 nói lối nào giảm N |
| P1 | contract (sổ) | Dòng sổ «không chặn Giữ giá khi chưa mở số» ghi một-lối, mà lối «hỏi lại một câu khi chưa có vết» vẫn sống | Chủ kho ký tưởng không còn lối khác, trong khi lựa chọn quyết độ tin của «Đã xác nhận với chủ nhà» | Dòng chỉ-người thay dòng cũ, thành Hỏi-12 | human-gate1: thành Hỏi-12 (dòng sổ d-20261209T001606Z-39 thay d-20261209T000444Z-32) |
| P1 | contract | Hỏi-9 và số đối chứng dựa vào vết mở số, nhưng trên máy tính «Ghi cuộc gọi» không mở số; thẻ câu hỏi không nêu | Chủ kho duyệt Hỏi-9 theo lợi ích không có trên máy tính và đọc tỉ lệ thấp thành «bấm cho sạch» | Hỏi-9 nêu giới hạn; ca 1440 ghim «Ghi cuộc gọi» rồi K không đổi thứ tự; «Đường đo» ghi giới hạn | fixed: Hỏi-9 và «Đường đo» nêu giới hạn, số đối chứng là cận dưới và bỏ có tên khỏi ô đo; E11b thêm ghi-cuoc-goi-1440-khong-dau |
| P2 | evals | Ô «vết của sàn khác» và ca «dấu không mang số» xanh được mà không cần mã đúng | Hàm đọc vết lọc người mà quên sàn, hay cửa đọc trả kèm tên chủ nhà; dữ liệu mẫu không làm lộ | Một người thuộc hai sàn, vết sàn B mang mã căn sàn A; chủ nhà mẫu «[Tên]», «0900 000 0xx» vắng trong dữ liệu và DOM | fixed: E11 nêu dữ liệu của ô sàn khác và đối chứng dương; E11b thêm dau-khong-mang-so-dom; hai bài phá thử mới |
| P2 | contract + evals | Bảng «Vai × Màn» cho Trưởng nhóm có nút đáy hồ sơ khi chính họ giữ căn, trái E8; vai không phải Đầu chủ không có ô tầng màn | Làm theo bảng thì E8 đỏ, làm theo E8 thì trái bảng; Trưởng nhóm thấy «Hàng tươi 3/3 căn» cạnh câu «dành cho Đầu chủ» | Chốt một nghĩa; thêm ô E9 cho ba vai không phải Đầu chủ | fixed: bảng theo vai Đầu chủ (dòng sổ d-20261209T001606Z-40); AC-12 nói người không có vai Đầu chủ không thấy dòng; E9 thêm khong-dau-chu-man-3-o |
| P2 | evals | E10e chỉ dò chữ của luật «danh sách khai chỉ số»; AC-10 nêu một chiều, thiết kế nêu hai chiều | Nhóm khuôn chép câu luật mà màn không khai cặp «Gọi chỉnh giá» ↔ «Hàng tươi»; E10e vẫn xanh | Bài đọc hai bảng khai báo trỏ nhau đủ hai chiều | fixed: AC-10 nêu hai chiều và cặp đầu tiên; E10e đọc hai bảng, bài phá thử pha-thu-khai-mot-chieu |
