# Review findings: go-thanh-vien (round 2)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Hình dạng 5 (tuyên quét LỚP nhưng chỉ có một phần): ma trận cột trỏ tới người chỉ lấy cột có khoá ngoài**
  Người dùng thấy gì: Hôm nay gỡ thành viên vẫn chạy đúng. Nhưng nếu sau này có người thêm một loại dữ liệu mới gắn với một người mà không khai báo liên kết, phép kiểm sẽ không báo, và có thể sót một chỗ còn đứng tên người đã gỡ.
  Căn cứ: Chưa có người dùng nào bị ảnh hưởng, chỉ là lưới an toàn cho tương lai còn hở; sửa sau vẫn rẻ và không mất dữ liệu.
  file: `tests/db/go-thanh-vien-scene.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (khẳng định hai chuỗi khác nhau trong khi lời hứa là QUAN HỆ chữ đầu khác) kèm hình dạng 1 (đo hằng số của chính bài thay vì hộp đã vẽ)**
  Người dùng thấy gì: Phép kiểm chưa chắc bắt được trường hợp nút mở hộp và nút xác nhận gỡ lại bắt đầu bằng cùng một chữ. Nếu có người sửa nhãn sai, người dùng có thể thấy hai nút na ná nhau và bấm nhầm.
  Căn cứ: Hậu quả nhẹ, chỉ là nhãn nút dễ nhầm, không mất hay lộ dữ liệu, và gỡ vẫn cần một bước xác nhận nữa; sửa phép kiểm sau rất rẻ.
  file: `src/app/(app)/settings/members/remove-dialog.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (số ca qua không ghim bằng số ca đã định): E7 xanh khi bộ lọc hai nhánh chỉ khớp một nhánh**
  Người dùng thấy gì: Một ca kiểm quyền riêng của mục Gỡ có thể bị bỏ đi mà bài chấm vẫn báo xanh. Người dùng không thấy khác biệt hôm nay, nhưng sau này nút Gỡ có thể hiện nhầm cho vai không có quyền mà không ai biết.
  Căn cứ: Hôm nay nút vẫn đúng quyền và còn các phép kiểm khác chặn ở tầng dữ liệu; rủi ro chỉ xuất hiện nếu ca bị xoá về sau, và sửa lại rẻ.
  file: `_acceptance/go-thanh-vien/rang/chay.sh`
  severity: low
  Đề xuất: known-limits

- **The remove dialog's confirm button word is hard-coded instead of coming from labels.yaml, unlike the lock dialog (r1 · tệp đã đổi)**
  Người dùng thấy gì: Chữ trên nút xác nhận gỡ được viết cứng thay vì lấy từ bảng nhãn chung. Người dùng thấy đúng chữ «Gỡ», nhưng sau này đổi cách gọi thì phải sửa riêng chỗ này.
  Căn cứ: Người dùng không thấy khác biệt nào, chỉ lệch quy ước đặt nhãn; sửa sau rẻ và không mất dữ liệu.
  file: `src/app/(app)/settings/members/copy.ts`
  severity: low
  Đề xuất: known-limits

- **Unlock lost its double-press guard when it moved from a button into the «…» menu (r1 · tệp đã đổi)**
  Người dùng thấy gì: Chọn «Mở khoá» hai lần nhanh trong menu có thể hiện thông báo rằng người khác vừa đổi dòng này, dù chính quản trị đã mở khoá thành công.
  Căn cứ: Dữ liệu vẫn đúng và chỉ có một thông báo gây hiểu nhầm; tải lại trang là hết, nên nhẹ.
  file: `src/app/(app)/settings/members/member-dialogs.tsx`
  severity: low
  Đề xuất: known-limits

- **Unlock from the row menu no longer blocks a second request while the first is still running (r1 · tệp đã đổi)**
  Người dùng thấy gì: Bấm «Mở khoá» lần nữa khi lần đầu còn đang chạy sẽ làm hiện cảnh báo sai là người khác đã đổi dòng này, trong khi việc mở khoá đã thành công.
  Căn cứ: Không mất hay lộ dữ liệu, chỉ một thông báo sai thoáng qua; người dùng tải lại là thấy đúng.
  file: `src/app/(app)/settings/members/member-dialogs.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 3 (chuỗi có mặt thay cho quan hệ): bài FramedList hứa «nút cùng dòng với tên, nhãn xuống dòng dưới» nhưng chỉ kiểm tên class (r1)**
  Người dùng thấy gì: Trên màn hẹp, nút «…» của dòng thành viên có thể rơi xuống dòng dưới mà bài kiểm tự động không phát hiện. Hiện chỉ người xem ảnh mới thấy.
  Căn cứ: Chỉ ảnh hưởng cách bày trên màn nhỏ, không mất dữ liệu và người dùng vẫn bấm được; sửa sau bằng một phép đo vị trí.
  file: `tests/framed-list.test.tsx`
  severity: medium
  Đề xuất: known-limits

## Chưa adversarial-verify (refuter chết)

Không có.

⚠ Cụm ngoài vùng phủ: 2/3 lỗi rơi vào file không bộ đo nào phủ (tests/db/go-thanh-vien-scene.ts, _acceptance/go-thanh-vien/rang/chay.sh) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
