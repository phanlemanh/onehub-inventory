# Review findings: ho-so-va-cac-san-cua-toi (round 2)

## Trong hợp đồng

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Assertion âm-tính-một-mình (hình 4): chiều đỏ E2 'single-company sees a switch' ghim vào thông điệp không tồn tại (r1)**
  Người dùng thấy gì: Nếu người thuộc một sàn bỗng thấy nút đổi sàn, bài kiểm vẫn báo đỏ nhưng thông báo lỗi sẽ không nói rõ lý do. Người dùng không bị ảnh hưởng trực tiếp.
  Căn cứ: Chỉ ảnh hưởng độ rõ của thông báo khi bài kiểm đỏ, người dùng không mất gì và sửa sau rẻ.
  file: `tests/e2e-db/ho-so-va-cac-san-cua-toi.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Assertion âm-tính-một-mình (hình 4): kiểm 'long name cut' trống nghĩa khi không khớp phần tử nào và không thấy chỗ bị cắt ở phần tử cha (r1)**
  Người dùng thấy gì: Một tên sàn hoặc tên người rất dài có thể bị cắt bớt theo chiều dọc mà bài kiểm không phát hiện. Người dùng khi đó sẽ không đọc đủ tên.
  Căn cứ: Nếu xảy ra chỉ là hiển thị thiếu chữ ở tên rất dài, người dùng vẫn dùng được trang và tải lại không giúp, nhưng sửa phép đo sau là rẻ.
  file: `tests/e2e-db/ho-so-va-cac-san-cua-toi.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Đo CHỈ DẪN thay vì ĐẦU RA (hình 1): lối tắt «Cài đặt» được kiểm bằng cách grep mã nguồn layout.tsx (r1)**
  Người dùng thấy gì: Bài kiểm có thể đỏ oan khi định dạng mã đổi, hoặc xanh dù một mục menu trỏ sai. Người dùng vẫn được bài trình duyệt bảo vệ.
  Căn cứ: Rủi ro chỉ là báo động sai hoặc sót ở lớp kiểm phụ, lớp kiểm thật vẫn bắt được, sửa sau rẻ.
  file: `tests/ho-so-va-cac-san-cua-toi.test.tsx`
  severity: low
  Đề xuất: known-limits

- **Assert chuỗi có mặt thay vì QUAN HỆ (hình 3): nhãn AC-8 chỉ kiểm có mặt trong danh sách tiêu đề, không gắn vào chỗ, không đo metadata.title (r1)**
  Người dùng thấy gì: Tiêu đề thẻ trình duyệt của trang Các sàn của tôi chưa có bài kiểm riêng, nên nếu sai sẽ không ai báo. Người dùng có thể thấy tên thẻ sai.
  Căn cứ: Nếu sai thì chỉ là tên thẻ trình duyệt lệch, không mất dữ liệu hay chặn việc dùng, sửa sau rẻ.
  file: `tests/ho-so-va-cac-san-cua-toi.test.tsx`
  severity: low
  Đề xuất: known-limits

## Chưa adversarial-verify (refuter chết)

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
