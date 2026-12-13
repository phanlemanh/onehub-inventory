# Review findings: khung-luoi-va-ngan-chi-tiet-3 (round 7)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Round 6 overwrote E11 frames that the signed gate card still points to by path**
  Người dùng thấy gì: Thẻ cổng đã ký có thể hiện ảnh khác với ảnh chủ kho đã ký, mà trên thẻ không nói gì. Người dùng cuối không thấy gì khác trên sản phẩm; chỉ người duyệt có thể xem nhầm ảnh.
  Căn cứ: Chỉ ảnh hưởng người duyệt chứ không đụng tới sản phẩm; không mất dữ liệu, ảnh cũ vẫn còn trong lịch sử, và hồ sơ vẫn phải ký lại trước khi gộp nên chỗ này tự được sửa.
  file: `_acceptance/khung-luoi-va-ngan-chi-tiet-3/card.html`
  severity: low
  Đề xuất: known-limits

- **so-do-vong.json goes stale again as soon as the round 7 round-tally is recorded**
  Người dùng thấy gì: Sau khi ghi vòng chấm 7, bộ kiểm tra chung có thể lại báo đỏ vì số vòng trong sơ đồ chưa cập nhật. Người dùng cuối không thấy gì, chỉ làm chậm việc gộp.
  Căn cứ: Không ảnh hưởng người dùng sản phẩm và không mất dữ liệu; chỉ là một lần đỏ rồi sửa được ngay bằng cách ghi lại sơ đồ, nên hậu quả nhẹ và tự gỡ được.
  file: `_acceptance/khung-luoi-va-ngan-chi-tiet-3/so-do-vong.json`
  severity: low
  Đề xuất: known-limits

- **useScrollEdge does not restart when the grid box mounts again (phone to table switch): the track and the fade stay off (r6)**
  Người dùng thấy gì: Khi xoay máy tính bảng hoặc kéo rộng cửa sổ từ khổ điện thoại sang khổ rộng, bảng có thể thiếu dải cuộn ngang và vệt mờ cạnh phải.
  Căn cứ: Chỉ mất phần trang trí và chỗ đặt thanh cuộn, dữ liệu không mất; tải lại trang là hết, và hợp đồng đã ghi tình huống này là han chế đã biết.
  file: `src/components/candidate/data-region.tsx`
  severity: medium
  Đề xuất: known-limits

- **shortDay parses the display string of formatDate again instead of formatting the date in src/lib/format (r6)**
  Người dùng thấy gì: Nếu kiểu viết ngày của ứng dụng đổi sau này, mục «Các lần chào» trên màn hẹp có thể hiện lại ngày dài và xuống dòng.
  Căn cứ: Hiện chưa gây lỗi gì cho người dùng, chỉ là rủi ro về sau khi đổi kiểu ngày, và hậu quả chỉ là xuống dòng nhìn kém gọn.
  file: `src/modules/listings/ui/short-day.ts`
  severity: low
  Đề xuất: known-limits

- **New environment variable E2E_DEV_INDICATOR is not declared in .env.example (r6)**
  Người dùng thấy gì: Người dùng không thấy gì; chỉ người dựng máy mới có thể không biết có biến dùng cho bài kiểm trình duyệt.
  Căn cứ: Không ảnh hưởng người dùng cuối, biến chỉ dùng khi chạy bài kiểm, sửa sau rẻ nhưng không cấp bách.
  file: `next.config.ts`
  severity: low
  Đề xuất: wont-fix

- **The listing record maps every failed status move to "fault", so a conflict keeps the dialog open; on the grid a conflict closes it (r6)**
  Người dùng thấy gì: Khi hai người cùng đổi trạng thái một căn và bị xung đột, hộp thoại ở hồ sơ căn vẫn mở còn ở bảng thì đóng, hai nơi cư xử khác nhau.
  Căn cứ: Không mất dữ liệu, người dùng chỉ cần đóng hộp thoại hoặc thử lại; khác biệt nhỏ và hiếm gặp.
  file: `src/modules/listings/ui/record-parts/quick-edit.tsx`
  severity: low
  Đề xuất: known-limits

- **Header comment of the e2e spec still says «Các lần chào» is one line from 360; the code and the AC-8 tests now use 414 (r6)**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng; chỉ một dòng ghi chú trong bài kiểm còn ghi số cũ.
  Căn cứ: Chỉ là chú thích sai trong mã kiểm thử, không đổi hành vi nào, sửa lúc nào cũng được.
  file: `tests/e2e/khung-luoi-3.spec.ts`
  severity: low
  Đề xuất: wont-fix

- **useScrollEdge stops watching when the grid is drawn again but density and status have not changed (r6)**
  Người dùng thấy gì: Khi thêm căn đầu tiên vào sàn trống hoặc xoay máy tính bảng sang khổ rộng, bảng có thể thiếu dải cuộn ngang và vệt mờ cạnh phải.
  Căn cứ: Tình huống hiếm, chỉ mất phần hỗ trợ nhìn, dữ liệu không mất và tải lại trang là có lại; hợp đồng đã ghi nhận.
  file: `src/components/candidate/data-region.tsx`
  severity: medium
  Đề xuất: known-limits

- **A status dialog's save that finishes after the dialog was dismissed closes whatever the person opened since (r6)**
  Người dùng thấy gì: Nếu người dùng đóng hộp thoại khi đang lưu rồi mở ngay hộp thoại khác, lần lưu cũ xong có thể đóng nhầm hộp mới và mất giá hoặc lý do đã gõ.
  Căn cứ: Chỉ xảy ra khi thao tác rất nhanh đúng lúc đang lưu, mất vài chữ vừa gõ và gõ lại được; dữ liệu đã lưu không hỏng.
  file: `src/modules/listings/ui/listing-cell-edit.tsx`
  severity: low
  Đề xuất: known-limits

- **Shape 2 (hand-written fixture, no round-trip): the E3 record baseline was edited by hand to match the new output, and it still claims an old sha (r6)**
  Người dùng thấy gì: Số chuẩn dùng để so trang hồ sơ căn từng được sửa tay nên bài kiểm có thể không bắt được thay đổi ở phần «Các lần chào».
  Căn cứ: Người dùng không thấy ngay; chỉ làm bài kiểm yếu đi ở một phần, và hợp đồng đã ghi lại phần này bằng phép đo thật.
  file: `tests/e2e/ho-so-can-khuon.moc.json`
  severity: medium
  Đề xuất: known-limits

- **Shape 2 (hand-written fixture): the main-branch heights in the AC-1 growth check were not measured on main f1a80b3e, and the promised measurement file does not exist (r6)**
  Người dùng thấy gì: Mức tăng chiều cao 32 px của bảng so với bản cũ dựa vào số ước lượng chứ chưa đo trực tiếp trên bản cũ, nên có thể lệch chút ít.
  Căn cứ: Bảng vẫn hiển thị đúng; chỉ độ tin cậy của phép so sánh bị yếu, đo lại trên bản cũ là xong và không ảnh hưởng người dùng.
  file: `tests/e2e/khung-luoi-3.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 6 (hardcoded root path): the E11 capture script fixes the output path to the author's worktree and reads its spec from another session's scratchpad (r6)**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng; chỉ người muốn chụp lại ảnh bằng chứng trên máy khác sẽ không chạy được script này.
  Căn cứ: Là công cụ phụ để chụp ảnh bằng chứng, không chạm sản phẩm, ảnh đã chụp rồi nên không đáng tốn công sửa.
  file: `_acceptance/khung-luoi-va-ngan-chi-tiet-3/evidence/chup-e11/chay.sh.txt`
  severity: low
  Đề xuất: wont-fix

⚠ Cụm ngoài vùng phủ: 2/2 lỗi rơi vào file không bộ đo nào phủ (_acceptance/khung-luoi-va-ngan-chi-tiet-3/card.html, _acceptance/khung-luoi-va-ngan-chi-tiet-3/so-do-vong.json) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
