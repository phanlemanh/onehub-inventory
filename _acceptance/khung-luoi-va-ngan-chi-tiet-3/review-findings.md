# Review findings: khung-luoi-va-ngan-chi-tiet-3 (vòng 2)

## Trong hợp đồng

Không có finding nào ở vòng này.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **AC-2b's list of required buttons leaves out the views button, though its comment says every button must be there**
  Người dùng thấy gì: If the «Góc nhìn» button vanished from a changed view's toolbar, this one check would not notice. Users see nothing wrong today; the same button is already checked on the other toolbar test.
  Căn cứ: Nothing is broken for users now and another check already covers this button, so the cost of fixing outweighs the small chance of a missed regression.
  file: `tests/e2e-db/khung-luoi-3.spec.ts`
  severity: low
  Đề xuất: wont-fix

- **Negative-only assertion with a handwritten fixture (shapes 4 and 2): the photo card's 'no building tile' check looks for a selector the real tile never had**
  Người dùng thấy gì: On the phone, a listing that has a photo should show the photo and no grey building square. The test that guards this could miss the grey square coming back, so that case is only weakly protected.
  Căn cứ: The owner already accepted this half as a known limit, and no listing in the sample data has a photo, so users cannot meet the problem today; a wrong card would be fixed by reloading after a later fix.
  file: `tests/khung-luoi-3.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **An e2e assertion in behavior.spec.ts can no longer fail: it still looks for the count in the toolbar, which this change emptied (r1 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng không thấy gì khác đi. Chỉ là một bài kiểm tra ở màn báo lỗi không còn bắt được trường hợp số dòng bỗng hiện lại sai chỗ.
  Căn cứ: Không ảnh hưởng người dùng hôm nay, không mất dữ liệu, chỉ làm lưới an toàn mỏng đi; sửa sau rẻ vì chỉ đổi một dòng kiểm tra.
  file: `tests/e2e/behavior.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Quick edit leaves the status dialog open on a 409 conflict, unlike the grid, so the move can be re-sent from stale state (r1)**
  Người dùng thấy gì: Khi hai người cùng đổi trạng thái một căn và bị xung đột, hộp đổi trạng thái ở sửa nhanh vẫn mở với trạng thái cũ. Bấm lại có thể gửi một thay đổi dựa trên thông tin đã lỗi thời.
  Căn cứ: Chỉ xảy ra khi hai người sửa cùng lúc, người dùng đóng hộp và tải lại là thoát, nhưng bấm lại có thể ghi đè nhầm nên nên xử lý trong một việc riêng.
  file: `src/modules/listings/ui/record-parts/quick-edit.tsx`
  severity: low
  Đề xuất: new-contract

- **Shape 2 (fixture viết tay đúng khuôn bên đọc, không round-trip qua writer): mốc ho-so-can-khuon.moc.json sửa tay 91 → 69 (r1)**
  Người dùng thấy gì: Người dùng không thấy lỗi. Chỉ là một con số chuẩn dùng để so khuôn trang hồ sơ căn được sửa tay, nên bài so khuôn có thể khớp với số không được đo thật.
  Căn cứ: Không ảnh hưởng người dùng và không mất dữ liệu; rủi ro chỉ là bài kiểm tra kém tin cậy, chụp lại mốc sau là rẻ.
  file: `tests/e2e/ho-so-can-khuon.moc.json`
  severity: medium
  Đề xuất: known-limits

## Chưa adversarial-verify (refuter chết)

Không có.

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
