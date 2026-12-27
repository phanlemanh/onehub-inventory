---
slug: hom-nay-dung-khung-chung
at: 2026-12-27T21:28:25Z
verdict: findings
p0: 5
p1: 9
p2: 0
---

<!-- Người đọc: phiên Soát, một phiên khác với phiên soạn, không dự phần soạn. Đọc hai lượt: 18:04Z (bản nháp trên cây làm việc) và 21:28Z
     (đỉnh 71323a9ab), nhắc lại các chỗ còn sót lúc 19:11Z ngày 27/12/2026; lượt cuối gật nội dung, kèm bốn chỗ phải sửa trước khi đổi
     trạng thái. Khác khuôn của kit ở một điểm: Soát đọc cả mã, vì mã đã có lúc ấy; Soát không chạy gì. Soát không ghi hạng: người soạn xếp
     «phải sửa trước khi đo» và «phải sửa trước khi đổi trạng thái» là P0, còn lại là P1. -->

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P0 | contract | Khung nổi tìm chỗ lùi bằng thanh công cụ của lưới; Hôm nay không có thanh ấy nên danh sách không lùi, và không phép đo nào hỏi | Khung che nút «Ghi cuộc gọi», «Nhắn» ở cuối dòng, trái AC-1 và AC-8 | E7: mép phải của nút cuối mỗi dòng ở bên trái mép khung, đo trong trình duyệt | fixed: chỗ lùi nhận cả hộp của danh sách không phải lưới; AC-1 ghi rõ câu mép nút; E7 đo |
| P0 | contract | Bảng bài phải đổi thiếu hẳn các bài trình duyệt đã ký, trong đó ba chỗ không bảng nào nhắc | Bài đã ký đổi mà không ai đồng ý; hai bài đỏ khi chạy trọn bộ có đăng nhập | bai-cu-phai-doi.md đối với từng tệp đổi trong diff | fixed: bảng đủ 15 ca trình duyệt và các ca có đăng nhập; hai tệp của ZL-5 đổi sau khi ghép ZL-5, ghi sẵn trong bảng |
| P0 | contract | AC-3 nói căn «ở nguyên chỗ» sau cuộc gọi có người nghe, sai khi căn mang dấu của ZL-5 | «Đã nói chuyện» mở lượt hỏi mới nên dấu mất và căn đổi chỗ; phép đo đúng chữ hợp đồng thì đỏ trên mã đúng | E3: ca căn mang dấu «đã trả lời» | fixed: AC-3 ý hai viết lại theo luật xếp có sẵn; thêm ca |
| P0 | contract | Bảng việc cũ nói điện thoại «giữ nguyên» trong khi ngăn đáy của căn Đang bán có thêm ba kết quả | Người duyệt tin điện thoại không đổi | E2A: ngăn đáy đưa đúng các kết quả của hồ sơ, ở ba trạng thái | fixed: dòng 6, dòng 15, AC-7 và bảng câu bị thay nói rõ; thêm ca |
| P0 | contract, evals | AC-9 và E9 nói hai cách về ba vai không có Hôm nay | Hai phép đo không thể cùng xanh, hoặc hồ sơ lộ cho vai không được xem mà vẫn xanh | E9: 0 hồ sơ, 0 giá, 0 tên và số chủ nhà, kể cả khi địa chỉ có mã căn | fixed: AC-9 tách người có và không có Hôm nay; E9 đo ở thứ máy chủ gửi về |
| P1 | contract | AC-3 chưa tả ca có người nghe mà căn vẫn ở danh sách; câu báo chọn theo dòng kế thay vì theo kết quả cuộc gọi | Màn báo «vẫn ở danh sách để gọi lại» dù chủ nhà đã trả lời | E3: câu «để gọi lại» chỉ có khi không ai nghe | fixed: AC-3 ý hai; mã chọn câu theo kết quả. Riêng ca «Cọc bể» Soát nêu thì căn rời cả hai khung, Soát kiểm lại ở lượt 21:28Z và đồng ý |
| P1 | contract | AC-8 thiếu vùng hẹp nhất của Hôm nay và vùng của Bảng hàng khi mở cột thứ hai | Khung mở đè gần hết danh sách ở cửa sổ 768 mà mọi phép đo vẫn xanh | E7 ở vùng 656, 431, 655 | fixed: AC-8 và E7 thêm các vùng ấy, số đo trong trình duyệt |
| P1 | contract | Bảng việc cũ chưa đối với hồ sơ ngan-goi-hoi-truoc-khi-bo: con trỏ về ô thiếu, giá điền sẵn, giá gõ rồi «Không nghe máy», mất mạng, phạm vi của phím, câu báo | Người dùng mất một việc cũ mà không ai nói | Đối từng dòng của bảng với tiêu chí giữ nó | fixed: các dòng 1, 2, 3, 7, 8, 18 và bốn dòng của bảng câu bị thay |
| P1 | contract | Chưa nói cuộc gọi mở ở điện thoại rồi trang tải lại khi cửa sổ đã từ 768 thì ra dáng nào | Ngăn đáy có lớp mờ mở trên máy tính | E5: tải lại ở 1024 | fixed: AC-7 nói mở trong hồ sơ của căn; E5 đo |
| P1 | contract | AC-4 kể «Trước», «Sau» cho cả ô nhắn, và thiếu lối «Thôi» | Phép đo hỏi một nút không có, hoặc bỏ sót một lối mất chữ | E4 | fixed: AC-4 và Coverage |
| P1 | evals | E7 không ghi cửa sổ 768 cho axe và cuộn ngang; E12 thiếu khổ 414 | Một khổ của AC-12 không ai đo mà phép đo vẫn xanh | E7 | fixed: E7 đo sáng tối ở cả năm khổ, có 768 và 414; E12 nói rõ 414 do E7 đo |
| P1 | design | Khuôn họ Trang chủ còn dạy dựng ngăn ở bên phải | Phiên sau dựng lại đúng cái ngăn vừa gỡ | E11 | fixed: design/patterns/trang-chu.md; E11 quét mọi trang luật |
| P1 | design | Sổ màn của Hôm nay thiếu bốn trạng thái mới của khung | Trạng thái mới không ai duyệt, ảnh không ai chụp | Lưới sổ màn; chung-minh-man.md | fixed: design/screens/today.yaml và chung-minh-man.md |
| P1 | evals | Bảng cặp của hồ sơ the-loai-hinh-bang-hang trỏ vào ghi-cuoc-goi.spec.ts theo số dòng, bài này nay đổi | Một hồ sơ đã ký đỏ vì hàng này | Chạy bộ so của hồ sơ ấy | rejected: bộ so ấy đã đỏ sẵn 4 428 dòng về tệp của các hàng khác và chỉ đứng được trên nhánh của chính nó; ghi ở bai-cu-phai-doi.md |
