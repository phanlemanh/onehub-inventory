# Hoàn tác không gỡ lần khớp mà bước xem trước đã tạo

Đo ngày 24/12/2026 trên Mini M6-01, cùng một ca của `tests/db/can-moi-nap-tu-khop.db.test.ts` («a match the preview of the undone file made
stays»), chạy trên hai cây.

Các bước: một tệp nói dự án tạo ra căn, danh mục chưa có căn ấy nên căn chờ; danh mục có thêm căn; xem trước một tệp sau có mã ấy; nạp tệp
sau; hoàn tác tệp sau.

| Cây | Sau khi xem trước | Sau khi hoàn tác tệp sau |
| --- | --- | --- |
| Hàng này, `1461bc064` | đã khớp | vẫn khớp, dự án còn, một lần chào mở |
| Nhánh chính, `6173efabe` | đã khớp | vẫn khớp, dự án còn, một lần chào mở |

Hai cây như nhau: hành vi có từ trước hàng này.
