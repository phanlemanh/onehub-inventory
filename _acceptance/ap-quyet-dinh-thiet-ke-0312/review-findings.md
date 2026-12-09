# Review findings: ap-quyet-dinh-thiet-ke-0312

## Trong hợp đồng

(không có)

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **A third-party plugin source is turned on for every session in this repo, with no version pin**
  Người dùng thấy gì: Công cụ thiết kế của bên thứ ba được nạp cho mọi phiên làm việc ở kho này và có thể đổi hành vi mà kho không hay biết. Người dùng cuối của sản phẩm không bị ảnh hưởng.
  Căn cứ: Chỉ ảnh hưởng người làm việc với kho, không chạm dữ liệu hay màn của người dùng, và có thể ghim phiên bản sau bất cứ lúc nào với chi phí rất nhỏ.
  file: `.claude/settings.json`
  severity: medium
  Đề xuất: known-limits

- **The shared missing-field message is exported but unused; two screens copy its markup**
  Người dùng thấy gì: Người dùng vẫn thấy câu báo thiếu đúng chỗ ở mọi màn. Chỉ là cùng một câu đang được viết ở ba nơi, nên sau này đổi kiểu hiển thị dễ sót.
  Căn cứ: Không ảnh hưởng người dùng hiện tại, không mất dữ liệu; gom lại sau cũng rẻ và không gấp.
  file: `src/components/candidate/form-dialog.tsx`
  severity: low
  Đề xuất: known-limits

- **Login: the 'code too short' error never clears, so it shows on a fresh code step before anything is pressed**
  Người dùng thấy gì: Sau khi bấm đăng nhập với mã thiếu số rồi xin mã mới hoặc quay lại đổi email, ô mã mới hiện ngay câu báo lỗi đỏ dù chưa gõ gì. Người dùng thấy hơi khó hiểu nhưng vẫn đăng nhập được bình thường.
  Căn cứ: Chỉ gây bối rối nhẹ, không mất dữ liệu và không chặn đăng nhập; tải lại hay gõ mã là hết, sửa sau rẻ.
  file: `src/app/login/login-form.tsx`
  severity: low
  Đề xuất: new-contract

- **Assertion âm-tính-một-mình (hình 4): «chân khung chỉ chứa nút» đếm phần tử không phải nút = 0 mà không đối chứng dương**
  Người dùng thấy gì: Bài kiểm chân khung ở bước xem trước có thể vẫn xanh dù chân khung trống hoặc sai chỗ, nên một lỗi giao diện sau này có thể lọt qua. Màn hiện tại người dùng thấy không bị ảnh hưởng.
  Căn cứ: Không có hậu quả cho người dùng hôm nay, chỉ làm lưới an toàn yếu hơn; thêm một dòng kiểm đối chứng sau này là rẻ.
  file: `tests/e2e-db/nhap-excel.spec.ts`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
