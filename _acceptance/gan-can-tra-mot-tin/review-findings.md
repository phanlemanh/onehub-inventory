# Review findings: gan-can-tra-mot-tin (round 2)

## Trong hợp đồng

Không có finding nào.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Hình dạng 5 — tuyên quét LỚP («mỗi/every liên kết LA được thêm đều được gọi tên») nhưng bài chỉ có điểm-case toContain, không có danh sách đầy đủ viết trước**
  Người dùng thấy gì: Phép kiểm tra thử phá quyền gắn căn mới nêu tên một phần các trường hợp bị mở thêm, chưa nêu hết. Người dùng không thấy khác biệt nào; rủi ro chỉ là một lỗi quyền sau này có thể lọt qua bài kiểm tra này mà không bị báo.
  Căn cứ: Không ảnh hưởng người dùng hiện tại và không mất hay lộ dữ liệu, vì bài kiểm tra chiều xanh vẫn đối chiếu đủ ma trận quyền; chỉ làm lưới bảo vệ cho các lần sửa sau mỏng hơn nên ghi nhận là đủ.
  file: `tests/db/gan-can-tra-mot-tin.db.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp nhưng chỉ có điểm-case): ca phá «without the keeper each link a list agent gains is named» chỉ ghim một tập con bằng toContain (r1)**
  Người dùng thấy gì: Bài thử tự kiểm tra bộ dò quyền chỉ ghi nhận một phần các quyền bị mở thêm. Người dùng không thấy gì khác đi, nhưng nếu bộ dò sau này bỏ sót vài ô quyền thì bài thử vẫn có thể báo là ổn.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu hiện tại, chỉ làm lưới an toàn của bài thử lỏng hơn một chút; ca phá chính của bảng quyền vẫn được so đầy đủ, và siết lại sau rất rẻ.
  file: `tests/db/gan-can-tra-mot-tin.db.test.ts`
  severity: medium
  Đề xuất: known-limits

## Chưa adversarial-verify (refuter chết)

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
