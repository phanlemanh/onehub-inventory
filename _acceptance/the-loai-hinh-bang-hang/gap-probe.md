---
slug: the-loai-hinh-bang-hang
at: 2026-12-25T07:19:46Z
verdict: findings
p0: 3
p1: 2
p2: 0
---
# Phản biện context sạch — the-loai-hinh-bang-hang

Một tác tử mới đọc hồ sơ, phép đo, sổ quyết định và mã thật; không chạy bài nào. Năm điều dưới đây đều đã sửa trước khi trình; hai điều được đo
lại trên bản đang chạy.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P0 | sổ dòng 18, contract AC-5, evals E1d | Ghi «chỉ một lối» cho việc cột người dùng tắt thì tắt ở mọi thẻ, trong khi nhớ riêng từng thẻ vẫn là một lối sống | Chủ kho duyệt mà không biết mình có quyền chọn, rồi thấy tắt Phòng ngủ ở Nhà phố làm Căn hộ cũng mất cột ấy | Căn cứ đúng loại, hoặc nói ra ở câu hỏi | fixed: dòng 26 trỏ lời đã ký ở behaviors.md; Hỏi-1 nói rõ điều này; dòng 27 tách phần thật sự chỉ một lối |
| P0 | design §2, Hỏi-3 | Câu hỏi về hình không nói thẻ gọn thành nút rồi biến mất khi chật, cũng không nói số trên thẻ trái lời 27/11 | Chủ kho gật với ảnh bốn thẻ, tới lúc mở hồ sơ ở màn 1024 thì không thấy thẻ đâu | Tách câu hỏi, kèm ảnh của đúng cảnh ấy | fixed: tách thành Hỏi-3 (số căn) và Hỏi-4 (lúc chật, điện thoại); thêm hai ảnh ghép; E8 thêm ảnh thứ năm |
| P0 | design §5, contract AC-2 và AC-10 | Nói hàng này sửa mục «Tất cả hàng» vì hôm nay nó chỉ xét nơi và trạng thái, trái với «mọi hành vi cũ y như trước» | Dãy viết mã sửa một tệp không cần sửa và đổi việc của một mục đã ký | Đo mục ấy trên bản đang chạy | fixed: đo 25/12 thấy mục ấy vốn mở lại bảng từ đầu, bỏ cả lọc loại hình; bỏ tệp ấy khỏi vùng; dòng 28; E1d thử việc về ban đầu |
| P1 | contract AC-7, evals E2 và E3d | «Nhiều loại hình» dài 130 px, rộng hơn chữ dùng để tính ngưỡng, và không phép đo nào đòi chip hiện ra khi nút nhường chỗ | Lọc hai loại ở chỗ hẹp thì chữ bị cắt; hoặc nút nhường chỗ mà dải không nói gì, người dùng tưởng thiếu căn | Thêm ca hai loại, đòi tên loại đọc được trên trang | fixed: dòng 29; E2 và E3d thử không, một và hai loại; thêm câu đỏ cho ca không chỗ nào nói loại đang lọc |
| P1 | contract AC-10, evals E4 | Bước soát bài cũ chỉ so tên tệp, số ca và số câu khẳng định | Nới một câu khẳng định trong tệp có tên thì vẫn xanh | So đúng từng dòng cũ | fixed: rang/cau-doi.json ghi nguyên văn bảy chỗ được đổi và dòng thay; E4 đỏ khi có dòng ngoài danh sách; quét lại cả bộ bài cũ, thêm được hai chỗ còn sót |
