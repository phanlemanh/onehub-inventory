# Hai dòng khác chỗ cùng chỉ một căn danh mục

Chạy ngày 24/12/2026 trên Mini M6-01, qua cửa thật (xem trước, mở, ghi lượt), mã `3f430a8ae`. Mỗi ô 24 lượt, mỗi lượt một căn danh mục mới,
hai cách viết thay nhau đứng trước. A và B là hai chỗ, x là căn hai dòng cùng chỉ. Bài dò không vào nhánh; ca giữ lại nằm ở E3.

| Các dòng của tệp | Khác phân khu | Khác nguồn dự án |
| --- | --- | --- |
| A x · B x | dòng 1: 24 | dòng 1: 24 |
| A căn khác · B x · A x | dòng 3: 24 | dòng 3: 24 |
| A x (căn mới) · B x (căn đã chờ) | căn mới: 24 | căn mới: 24 |
| A x (chờ, sinh sau) · B x (chờ, sinh trước) | căn sinh sau: 24 | căn sinh sau: 24 |

192/192 lượt cho cùng một kết quả ở mỗi ô: tất định. Chỗ xuất hiện trước trong lượt được khớp trọn trước, kể cả khi căn ở chỗ kia sàn có từ
lâu hơn. Lượt nào căn danh mục cũng có đúng một lần chào mở.
