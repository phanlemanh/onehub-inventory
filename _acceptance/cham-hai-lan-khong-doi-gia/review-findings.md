# Review findings: cham-hai-lan-khong-doi-gia — round 1

## Trong hợp đồng

- **Bảng gọi: Enter ở ô «Giá mới» với giá lệch quá 20% vừa mở câu hỏi vừa tự bấm «Thôi», bật ngay hộp «Bỏ thay đổi?»** — `src/modules/listings/ui/record-parts/call-result.tsx:447` · high · AC: AC-3
  Lỗi mới do diff này gây ra; mã ở 888fbeecc không bị.  Cơ chế: `onKeyDown` của ô giá gọi `save()` khi gõ Enter mà không gọi `e.preventDefault()`. Khối hỏi mới có `autoFocus` ở «Thôi» (dòng 523). React vẽ câu hỏi và chuyển tiêu điểm sang «Thôi» ngay trong lúc xử lý keydown, nên trình duyệt gửi keypress của chính phím ấy tới «Thôi» và sinh ra một click. `press.guard` không chặn được: keydown xảy ra ở ô giá, ngoài vùng guard, còn click có `detail` 0 nên `onClickCapture` coi là phím hợp lệ và cho qua. `close()` chạy, rồi hộp «Bỏ thay đổi?» hiện lên.  Đã tái hiện: đóng gói CallResultPanel thật bằng esbuild, chạy trong Chromium (trang trần, không có CSS, không phải cả ứng dụng), giá cũ 3 tỷ, gõ «1 tỷ», nhấn Enter đúng một lần trong ô giá: - 888fbeecc: keydown:INPUT, keypress:INPUT; câu hỏi mở, không có hộp nào khác. - HEAD: keydown:INPUT, keypress:BUTTON «Thôi», click:BUTTON «Thôi»; hộp «Bỏ thay đổi?» mở, tiêu điểm ở «Ở lại». - Đối chứng: Enter khi tiêu điểm ở «Lưu» thì HEAD chạy đúng, tiêu điểm ở «Thôi», không có hộp thừa.  Hậu quả: người gõ giá rồi nhấn Enter để lưu thì lần nào giá lệch nhiều cũng bị hỏi bỏ thay đổi, thay vì đọc câu hỏi về giá. Không có lần ghi nào, giá đã gõ còn nếu chọn «Ở lại», nhưng nó phá lời hứa của hàng: lần bấm mở câu hỏi không bao giờ là lần trả lời nó.  Bài đo không bắt được: tests/e2e/cham-hai-lan-khong-doi-gia.spec.ts dòng 338 chỉ đo điểm bắt đầu `typed` cho bảng «Đổi giá», còn bảng gọi chỉ đo từ `save`; bài đơn vị cũng chỉ bắt đầu từ «Lưu».  Cách sửa: gọi `e.preventDefault()` cho Enter ở ô giá trước khi `save()`, như `onKeyDown` của PriceSheet trong quick-edit.tsx, và thêm điểm bắt đầu `typed` cho hai chỗ mở bảng gọi trong bài e2e.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **gridKeys chép lại cách trả tiêu điểm về lưới đã có ở data-region.tsx, và module listings dựa vào DOM bên trong của component dùng chung**
  Người dùng thấy gì: Hôm nay người dùng không thấy gì khác. Nếu sau này khung lưới được sửa, bàn phím có thể không còn quay về đúng ô sau khi đóng hộp «Đã bán» hay «Ngừng hẳn».
  Căn cứ: Chưa gây hại cho người dùng, không mất hay lộ dữ liệu, và gom lại về một chỗ sau này tốn ít công.
  file: `src/modules/listings/ui/listing-cell-edit.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 - tuyên quét LỚP nhưng chỉ có điểm-case: «kết quả cuộc gọi không phải Hạ giá» thiếu nhánh sold-here**
  Người dùng thấy gì: Người dùng hôm nay không gặp gì. Nếu sau này kết quả gọi «đã bán tại sàn» bỗng đòi bấm «Lưu» hai lần hay hỏi lại giá, bài kiểm tự động sẽ không báo.
  Căn cứ: Đây là lỗ hổng của bài kiểm chứ chưa phải lỗi sản phẩm, không mất hay lộ dữ liệu, và bổ sung sau rất rẻ.
  file: `tests/cham-hai-lan-khong-doi-gia.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 - assertion âm-tính-một-mình: «the keyboard goes between two taps» của bảng gọi không chứng minh lần chạm đầu đã mở câu hỏi**
  Người dùng thấy gì: Người dùng hôm nay không gặp gì được chỉ ra. Riêng tình huống bàn phím đóng lại giữa hai lần chạm ở bảng ghi cuộc gọi chưa được bài kiểm chứng minh chắc chắn.
  Căn cứ: Đây là điểm yếu của bài kiểm chứ chưa phải lỗi sản phẩm, và siết lại sau tốn ít công.
  file: `tests/e2e/cham-hai-lan-khong-doi-gia.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 - assertion âm-tính-một-mình: «sold · tapped twice» chỉ kiểm không đổi gì, không đối chứng dương và không phép phá nào nhắm tới**
  Người dùng thấy gì: Người dùng hôm nay không gặp gì được chỉ ra. Bài kiểm chạm hai lần vào «Đã bán» có thể vẫn báo đạt dù lần chạm không hề tới nút.
  Căn cứ: Đây là điểm yếu của bài kiểm chứ chưa phải lỗi sản phẩm, và thêm đối chứng sau này rất rẻ.
  file: `tests/e2e/cham-hai-lan-khong-doi-gia.spec.ts`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
