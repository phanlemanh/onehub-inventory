# Giá có phần lẻ đồng: lỗi cũ hỏng tới đâu

Đo ngày 25/12/2026 trên máy M6-01, Postgres riêng, đi qua cửa nạp thật. Tệp 202 dòng, tức hai lượt ghi; dự án đang nhớ «Triệu mỗi m²»; chỉ dòng 4 có một ô `4650000000.5`, mọi ô khác là `4700000000`.

| Bản mã | Ô lẻ ở | Lượt ghi 1 | Lượt ghi 2 | Căn được tạo | Giá của dòng 4 |
| --- | --- | --- | --- | --- | --- |
| `be101fbc0`, trước khi sửa | giá chào | 500, lỗi máy chủ | 409, thiếu lượt trước | 0 trên 202 | không có |
| `be101fbc0`, trước khi sửa | giá chốt | 200 | 200 | 202 trên 202 | giữ `4650000000.5` |
| `ee9e953e9`, đã sửa | giá chào | 200 | 200 | 202 trên 202 | `4650000001` |
| `ee9e953e9`, đã sửa | giá chốt | 200 | 200 | 202 trên 202 | `4650000001` |

- **Giá chào lẻ:** một ô làm hỏng cả lượt ghi chứa nó, các lượt sau bị từ chối, lần nạp nằm lại ở trạng thái đang mở.
- **Giá chốt lẻ:** không báo lỗi, nhưng lần nạp giữ một giá lẻ đồng.
- Bản cũ ở đây là cây `ee9e953e9` với riêng `cell-readers.ts` của `be101fbc0`, tức đúng một chỗ sửa mã khác nhau.
- Lỗi này chỉ có trên nhánh của hàng, chưa vào `main`.
- Cả tệp Postgres của hàng (E4, E4b) trên `ee9e953e9`: thoát 0, 5 ca xanh. Đây là lượt thử, không phải vòng chấm.
