# Review findings: can-cho-khop-muon-du-an (round 1)

## Trong hợp đồng

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Hình dạng 3 (quan hệ giữa các giá trị, đo yếu): đích của muon-du-an lấy từ một tập mà mọi căn đều có cùng một dự án và cùng một phân khu**
  Người dùng thấy gì: Bài kiểm tra hiện chưa phân biệt được việc căn chờ khớp lấy tên dự án từ đúng căn đã khớp hay từ một căn khác cùng dự án. Với dữ liệu mẫu hiện tại, người dùng vẫn thấy tên dự án và phân khu đúng trong Bảng hàng.
  Căn cứ: Người dùng không bị ảnh hưởng vì tên hiển thị vẫn đúng, chỉ là bài kiểm tra chưa đủ chặt để bắt một lỗi có thể xảy ra về sau. Sửa phải thêm dữ liệu mẫu nên tốn công hơn lợi ích lúc này, và ghi lại như một giới hạn đã biết là đủ.
  file: `tests/db/can-cho-khop-muon-du-an.db.test.ts`
  severity: low
  Đề xuất: known-limits

## Chưa adversarial-verify (refuter chết)

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
