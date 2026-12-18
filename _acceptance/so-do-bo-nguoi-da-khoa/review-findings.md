# Review findings: so-do-bo-nguoi-da-khoa (round 2)

## Trong hợp đồng

(không có — hai finding trong AC-4 của round 1, «bộ quét không thấy tên người lưu trong từng sàn» và «loại tên người không có đối chứng dương», đã sửa ở f406ba3d và round 2 không tìm lại)

## Ngoài hợp đồng — người quyết ở Gate 2

Hai mục dưới mang sang từ round 1 (round 2 không phát hiện mới). Cả hai đã được bổ sung ca kiểm ở f406ba3d; máy đề xuất ghi vào hạn chế đã biết để người xác nhận.

- **Biên «khoá đúng lúc hết kỳ» không có ca kiểm**
  Người dùng thấy gì: Người bị khoá đúng khoảnh khắc kỳ kết thúc có thể bị tính hoặc không tính vào tỉ lệ mà không ca kiểm nào báo nếu cách tính đổi đi.
  Căn cứ: Đã thêm sàn F ở f406ba3d — người khoá đúng lúc hết kỳ vẫn tính, người khoá sớm hơn một phần nghìn giây thì không; đổi tạm >= thành > trong lệnh thì ca đỏ với 'khoa dung luc het ky'. Không mất hay lộ dữ liệu.
  file: `tools/so-do/so-do.mjs`
  severity: low
  Đề xuất: known-limits

- **Kỳ hôm nay của sàn có người bị khoá trong kỳ chưa được khẳng định**
  Người dùng thấy gì: Tỉ lệ hôm nay của sàn có người bị khoá trong kỳ có thể lệch mà không ca kiểm nào báo.
  Căn cứ: Đã thêm khẳng định sàn E kỳ hôm nay in 0 / 1 ở f406ba3d; lệnh chỉ đọc nên không mất dữ liệu.
  file: `tests/db/so-do-bo-nguoi-da-khoa.db.test.ts`
  severity: low
  Đề xuất: known-limits
