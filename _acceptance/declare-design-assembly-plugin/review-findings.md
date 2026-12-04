# Review findings: declare-design-assembly-plugin (round 1)

## Trong hợp đồng

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **New marketplace entry is not pinned, unlike the existing delivery-loop entry**
  Người dùng thấy gì: Mọi người mở kho sẽ nhận bản mới nhất của plugin design-assembly tại thời điểm đó, không phải một bản cố định. Nếu kho của plugin đổi nội dung, cả đội nhận thay đổi ngay mà không qua duyệt.
  Căn cứ: Chủ kho đã chủ động chấp nhận chỗ hụt này ở Cổng 1, kho nguồn công khai và người dùng không mất dữ liệu; có thể ghim lại sau với chi phí thấp.
  file: `.claude/settings.json`
  severity: low
  Đề xuất: known-limits

- **Wiki log entry names a branch instead of the PR**
  Người dùng thấy gì: Dòng nhật ký trong wiki trỏ tới tên nhánh thay vì số PR, nên sau khi nhánh bị xoá người đọc sẽ không lần lại được thay đổi này từ nhật ký.
  Căn cứ: Chỉ ảnh hưởng người đọc nhật ký về sau, không mất dữ liệu và không ảnh hưởng người dùng sản phẩm; số PR vẫn có trong tài liệu thiết kế và hợp đồng, sửa sau rất rẻ.
  file: `wiki/log/2026-12-02-04-khai-plugin-design-assembly-cho-c-i-qua.md`
  severity: low
  Đề xuất: known-limits

- **again(): fail() calls process.exit inside try/finally, so the temporary clone is never removed**
  Người dùng thấy gì: Mỗi lần chấm bản kiểm cho kết quả đỏ, máy chấm để lại vài thư mục tạm không dọn; người dùng sản phẩm không bị ảnh hưởng, chỉ tốn chỗ trên máy chấm.
  Căn cứ: Chỉ là rác tạm trên máy chấm, không mất dữ liệu, không đổi kết luận và tự xoá được; chi phí sửa nhỏ nhưng hậu quả cũng gần như không có.
  file: `_acceptance/declare-design-assembly-plugin/rang/do.mjs`
  severity: low
  Đề xuất: wont-fix

## Chưa adversarial-verify (refuter chết)

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
