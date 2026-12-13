# Review findings: khung-luoi-va-ngan-chi-tiet-3 (round 3)

## Trong hợp đồng

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Dev indicator is turned off only for the plain e2e suite. The DB browser suite still has the badge over the same call-save button at 1024**
  Người dùng thấy gì: Chỉ ảnh hưởng người chạy bài kiểm tự động có cơ sở dữ liệu: nhãn báo của môi trường dev có thể che nút Lưu cuộc gọi và làm bài kiểm đỏ giả. Người dùng thật không thấy gì.
  Căn cứ: Không chạm người dùng thật và không mất dữ liệu; chỉ làm bài kiểm nội bộ đỏ giả, chạy lại hoặc sửa sau đều rẻ.
  file: `playwright.db.config.ts`
  severity: medium
  Đề xuất: wont-fix

- **New env var E2E_DEV_INDICATOR is read in next.config.ts but not documented in .env.example**
  Người dùng thấy gì: Người đọc cấu hình sẽ không biết có một công tắc chỉ dùng cho bài kiểm tự động. Người dùng sản phẩm không bị ảnh hưởng.
  Căn cứ: Chỉ là thiếu ghi chú cho người làm, không có hậu quả với người dùng, thêm lúc nào cũng được.
  file: `next.config.ts`
  severity: low
  Đề xuất: wont-fix

- **useScrollEdge không chạy lại khi lưới được gắn mới mà density và status không đổi, nên dải 12 px và vệt mờ D2 bị mất**
  Người dùng thấy gì: Trong hai tình huống hiếm (sàn đang trống vừa thêm căn đầu tiên, hoặc xoay máy tính bảng qua khổ rộng), bảng có thể thiếu dải cuộn ngang và vệt mờ cạnh phải, thanh cuộn đè lên dòng cuối. Dữ liệu vẫn đủ và dùng được.
  Căn cứ: Chỉ lỗi hiển thị nhẹ, không mất dữ liệu, tải lại trang là hết, và chỉ gặp ở tình huống hiếm.
  file: `src/components/candidate/data-region.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hộp thoại chuyển trạng thái mở từ hồ sơ (quick-edit) gộp 'conflict' thành 'fault', nên vẫn mở sau xung đột, trái với lưới**
  Người dùng thấy gì: Khi đổi trạng thái căn từ hồ sơ mà người khác vừa đổi trước, hộp thoại vẫn mở và mời gửi lại dựa trên trạng thái cũ, trong khi ở bảng thì hộp thoại đóng và hiện bản mới nhất.
  Căn cứ: Không mất dữ liệu vì máy chủ đã từ chối lần ghi xung đột, người dùng đóng hộp thoại và tải lại là xong; chỉ gây bối rối nhẹ ở tình huống hai người sửa cùng lúc.
  file: `src/modules/listings/ui/record-parts/quick-edit.tsx`
  severity: low
  Đề xuất: new-contract

- **AC-2b's list of required buttons leaves out the views button, though its comment says every button must be there (r2)**
  Người dùng thấy gì: If the «Góc nhìn» button vanished from a changed view's toolbar, this one check would not notice. Users see nothing wrong today; the same button is already checked on the other toolbar test.
  Căn cứ: Nothing is broken for users now and another check already covers this button, so the cost of fixing outweighs the small chance of a missed regression.
  file: `tests/e2e-db/khung-luoi-3.spec.ts`
  severity: low
  Đề xuất: wont-fix

- **Negative-only assertion with a handwritten fixture (shapes 4 and 2): the photo card's 'no building tile' check looks for a selector the real tile never had (r2)**
  Người dùng thấy gì: On the phone, a listing that has a photo should show the photo and no grey building square. The test that guards this could miss the grey square coming back, so that case is only weakly protected.
  Căn cứ: The owner already accepted this half as a known limit, and no listing in the sample data has a photo, so users cannot meet the problem today; a wrong card would be fixed by reloading after a later fix.
  file: `tests/khung-luoi-3.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **An e2e assertion in behavior.spec.ts can no longer fail: it still looks for the count in the toolbar, which this change emptied (r1)**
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

⚠ Cụm ngoài vùng phủ: 2/4 lỗi rơi vào file không bộ đo nào phủ (playwright.db.config.ts, next.config.ts) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
