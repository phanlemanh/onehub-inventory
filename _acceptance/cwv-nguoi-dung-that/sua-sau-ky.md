# Sửa sau chữ ký

Chủ kho đã ký Cổng Bằng chứng của hồ sơ này ngày 2026-12-18. Mọi thay đổi mã hay bài đo của hồ sơ sau chữ ký ghi ở
đây, và ghim lại cùng lượt.

## Gộp main trước khi gộp PR #344, 2026-12-19

| Chỗ | Người dùng thấy khác gì | Phép |
| --- | --- | --- |
| Lượt ghim lại `repin-20261218T234249Z-33479` bắt được hai ca cách ly bị nuốt: lúc gộp hàng 18c vào nhánh (`721a0fe7`, chưa từng đẩy), cách xử xung đột làm rơi hai dòng `end $$; rollback;` cuối ca 49 trong `db/tests/cach-ly.sql`, nên ca 49 (`go-thanh-vien-theo-san`) và ca 50 (`so-do-toc-do-theo-san`) không chạy và E4 đỏ «68/70 ca đạt». Đã sửa ở `29d02489`, quét trọn họ so với main (mọi dòng khác nhánh bỏ là thay có chủ ý), đo lại E4: 70/70 ca đạt, bản phá thử vẫn đỏ đúng ca | Không | G-1912-4 |
