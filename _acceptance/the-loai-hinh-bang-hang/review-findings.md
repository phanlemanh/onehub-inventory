# Review findings: the-loai-hinh-bang-hang (round 1)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **The type filter rewrites the pure rules that the shared block state-menu.tsx already exports, so one rule now lives in two places**
  Người dùng thấy gì: Hôm nay người dùng chưa thấy khác biệt rõ, nhưng nút loại hình và nút trạng thái nằm cạnh nhau được làm riêng. Sau này sửa một bên mà quên bên kia thì hai nút có thể đếm hoặc ghi số không giống nhau.
  Căn cứ: Không mất hay lộ dữ liệu và chưa gây sai gì cho người dùng; rủi ro là hai nút lệch nhau ở lần sửa sau, gom lại lúc đó vẫn được.
  file: `src/modules/listings/ui/type-scope.ts`
  severity: medium
  Đề xuất: known-limits

- **The user-facing word «Tất cả» is hard-coded in the pure rule file instead of a copy file**
  Người dùng thấy gì: Người dùng vẫn thấy đúng chữ «Tất cả». Chỉ là khi muốn đổi cách gọi thì phải sửa thêm một chỗ, dễ bị sót.
  Căn cứ: Không ảnh hưởng gì tới người dùng hiện nay, không chạm dữ liệu, dời chữ sau này rất rẻ.
  file: `src/modules/listings/ui/type-scope.ts`
  severity: low
  Đề xuất: known-limits

- **inventory-grid.tsx passes the 800-line limit because the column-choice state was added inside the component**
  Người dùng thấy gì: Người dùng không thấy khác biệt nào. Phần mã của Bảng hàng dài quá mức quy ước nên lần sửa sau khó đọc và dễ sót hơn.
  Căn cứ: Chỉ là chuyện bảo trì, không chạm dữ liệu hay hành vi, tách ra lúc sửa tiếp vẫn được.
  file: `src/modules/listings/ui/inventory-grid.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 3 (assert «có mặt» thay cho quan hệ): lối bỏ lọc của bảng rỗng được đo bằng «có một nút bất kỳ»**
  Người dùng thấy gì: Nếu sau này nút bỏ lọc ở bảng không còn dòng khớp bị mất, bài kiểm tự động vẫn báo đạt. Khi đó người dùng có thể kẹt ở bảng trống mà không thấy lối thoát rõ ràng.
  Căn cứ: Hiện chưa thấy sản phẩm sai và người dùng vẫn bỏ lọc được bằng dải lọc hay thẻ Tất cả; đây là lỗ hổng của phép kiểm, người duyệt nên biết vế này chưa được đo thật.
  file: `tests/e2e-db/the-loai-hinh-bang-hang.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình): «cột thứ hai không có số» không có đối chứng dương, không thông điệp ghim**
  Người dùng thấy gì: Nếu cột bên trái vô tình hiện thêm số đếm, bài kiểm tự động có thể không phát hiện. Người dùng sẽ thấy con số thừa mà không ai được báo trước.
  Căn cứ: Hậu quả nhẹ, chỉ là thông tin thừa trên màn, không mất hay lộ dữ liệu; làm phép kiểm chặt hơn sau cũng rẻ.
  file: `tests/e2e/the-loai-hinh-bang-hang.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình): phép «không chữ nào bị cắt thêm» không có chiều đỏ và không nhìn thấy chữ của bốn thẻ**
  Người dùng thấy gì: Nếu tên trên bốn thẻ loại hình bị cắt cụt ở một khổ màn nào đó, bài kiểm tự động không nhận ra. Người dùng có thể không đọc trọn được mình đang lọc loại nào.
  Căn cứ: Chưa thấy chữ nào bị cắt thật và không chạm dữ liệu, nhưng vế này của dòng công cụ chưa được máy đo, người duyệt nên xem ảnh các khổ màn trước khi đồng ý.
  file: `tests/e2e/the-loai-hinh-bang-hang-buoc.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2 (số đo viết tay đúng khuôn bên đọc): chiều đỏ của lần vẽ đầu và của khung sửa trôi được dựng bằng cách sửa tay đối tượng đã đọc**
  Người dùng thấy gì: Nếu lúc mở trang các cột chớp sai, hoặc khung sửa ô bị trôi, chưa chắc bài kiểm tự động bắt được. Người dùng có thể gặp mà không ai được báo trước.
  Căn cứ: Chưa thấy sản phẩm sai; đây là độ tin của phép kiểm, không mất hay lộ dữ liệu và bổ sung sau được.
  file: `tests/e2e/the-loai-hinh-bang-hang.spec.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình): «không câu hỏi nào hiện» khi bấm thẻ không có đối chứng dương**
  Người dùng thấy gì: Nếu sau này bấm thẻ loại hình lại bật lên một câu hỏi làm ngắt việc đang gõ, bài kiểm tự động có thể không nhận ra.
  Căn cứ: Hậu quả nhẹ vì người dùng đóng được hộp hỏi, còn việc mất chữ đang gõ đã có phép kiểm riêng; bổ sung sau rẻ.
  file: `tests/e2e/the-loai-hinh-bang-hang.spec.ts`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
