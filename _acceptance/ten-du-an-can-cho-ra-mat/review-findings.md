# Review findings: ten-du-an-can-cho-ra-mat (round 1)

## Trong hợp đồng

Không có finding nào map được vào AC.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **A screen now sets its own column reading length, outside the design width rule, and the design ledger was not updated**
  Người dùng thấy gì: Cột Dự án ở Bảng hàng rộng hơn luật chung của các lưới, còn sổ thiết kế vẫn ghi luật cũ. Lưới «Căn chờ khớp» ở Cài đặt có thể cắt các tên dự án dài giống nhau ở phần đầu.
  Căn cứ: Hậu quả nhẹ: chỉ là cách hiển thị tên dài, không mất hay lộ dữ liệu, người dùng vẫn đọc được tên đầy đủ, và sửa gọn sau khi ra mắt.
  file: `src/modules/listings/ui/inventory-grid.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 1 (đo khai báo thay vì đầu ra): E11 hứa «cột Dự án vẫn là cột chữ» nhưng không đọc cột mà Bảng hàng thật dựng ra**
  Người dùng thấy gì: Nếu sau này ai đó đổi cột Dự án ở Bảng hàng sang kiểu khác, bài kiểm tra vẫn xanh và không báo. Người dùng khi đó sẽ thấy cột Dự án hiển thị lệch kiểu mà không có cảnh báo.
  Căn cứ: Rủi ro nhẹ và chỉ xảy ra khi có người sửa sau này: không ảnh hưởng dữ liệu, lỗi hiển thị dễ thấy và dễ đảo lại, nên ghi nhận rồi ra mắt.
  file: `tests/ten-du-an-cot.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm tính một mình): E9 chỉ đòi «không in dòng lệch» và exit 0, không có dấu hiệu dương là Bảng hàng đã được chấm**
  Người dùng thấy gì: Phép kiểm tra khuôn của Bảng hàng có thể báo xanh dù không thật sự chấm Bảng hàng. Người dùng không bị ảnh hưởng trực tiếp, chỉ là một lớp kiểm tra giao diện kém chắc hơn.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu, và lượt này phép đo vẫn có chạy thật trên tệp đó, nên chi phí sửa không đáng so với hậu quả.
  file: `_acceptance/ten-du-an-can-cho-ra-mat/evals.yaml`
  severity: low
  Đề xuất: wont-fix

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
