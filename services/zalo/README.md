# Dịch vụ nối Zalo

Giữ kết nối Zalo của từng sàn và báo trạng thái về sản phẩm. Dịch vụ chỉ gọi ra: không mở cổng nào, không có chuỗi nối cơ
sở dữ liệu. Nó chỉ gửi một tin khi sản phẩm giao đúng một việc do một người bấm.

- Chạy: `node src/main.ts` (Node 24, không có bước dựng).
- Biến môi trường: khai ở `.env.example` của kho. Dịch vụ thiếu biến nào thì dừng và nói tên biến ấy.
- Chìa phiên của mỗi sàn là một tệp mã hoá trong `ZALO_DATA_DIR`. Đừng chép thư mục ấy để chạy hai nơi.
- Thư viện `zca-js` chỉ được nhập ở `src/zalo-adapter.ts`; `tests/zalo-khong-gui.test.ts` giữ điều đó, và giữ cho chỉ
  bảng việc `src/task-table.ts` được gọi lệnh gửi.
