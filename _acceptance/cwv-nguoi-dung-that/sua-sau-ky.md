# Sửa sau chữ ký

Chủ kho đã ký Cổng Bằng chứng của hồ sơ này ngày 2026-12-18. Mọi thay đổi mã hay bài đo của hồ sơ sau chữ ký ghi ở
đây, và ghim lại cùng lượt.

## Gộp main trước khi gộp PR #344, 2026-12-19

| Chỗ | Người dùng thấy khác gì | Phép |
| --- | --- | --- |
| Lượt ghim lại `repin-20261218T234249Z-33479` bắt được hai ca cách ly bị nuốt: lúc gộp hàng 18c vào nhánh (`721a0fe7`, chưa từng đẩy), cách xử xung đột làm rơi hai dòng `end $$; rollback;` cuối ca 49 trong `db/tests/cach-ly.sql`, nên ca 49 (`go-thanh-vien-theo-san`) và ca 50 (`so-do-toc-do-theo-san`) không chạy và E4 đỏ «68/70 ca đạt». Đã sửa ở `29d02489`, quét trọn họ so với main (mọi dòng khác nhánh bỏ là thay có chủ ý), đo lại E4: 70/70 ca đạt, bản phá thử vẫn đỏ đúng ca | Không | G-1912-4 |
| CI trọn `50434409229` trên `1998abd1` đỏ ở `e2e-db-phan (cach-ly-bai-db)`: 14 bài trong 7 tệp `tests/db`, cùng một họ — hành động `recordWebVitals` và bảng `web_vital_samples` chưa có tên trong bốn sổ cửa dùng chung (cửa API theo bảng quyền, cửa cơ sở dữ liệu theo bảng quyền, danh sách cửa của người bị khoá hay bị gỡ, danh sách bảng quét khi xoá dữ liệu người). Đã ghi 20a vào cả bốn sổ; mã sản phẩm không đổi; `web_vital_samples` ghi là bảng không giữ dữ liệu người (051 không có cột nào trỏ tới người). Lượt ghim lại không bắt được vì làn chỉ chạy bài của hồ sơ, không chạy trọn `tests/db` — đã báo kit | Không | G-1912-20 |
| CI trọn `50450772313` trên `8b42e069` (sau khi gộp main có BH-2, #353) đỏ ở ba bài AC-5 của `tests/e2e-db/cwv-nguoi-dung-that.spec.ts`: BH-2 cho lưới hiện mã căn trọn («S1.01-0501»), bài vẫn tìm dòng theo số căn trần nên hết giờ. Sửa ở `83393f63` theo cách BH-2 sửa `bang-hang-that` (`sampleCodeOfUpi` của `ma-can-mau.ts`); trong 20a chỉ chỗ này đọc lưới theo số căn. Spec nằm trong `paths` của E1/E5 nên ghim lại 20a: `repin-20261219T064834Z-93223` xanh | Không | G-1912-36 |
