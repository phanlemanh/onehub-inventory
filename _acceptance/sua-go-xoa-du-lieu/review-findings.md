# Review findings: sua-go-xoa-du-lieu (round 6)

## Trong hợp đồng

- **«Xoá căn» trên lần chào trước dùng người giữ và danh sách «đã gửi» của lần chào hiện tại, nên hiện hoặc ẩn sai** — `src/modules/listings/ui/record-parts/more.tsx:83` · medium · AC: AC-9
  `useMoreActions` chuyển sang lần chào đang xem bằng `inViewProps(frame, pickedId)`. Hàm này chỉ thay `listing`, `isNewest`, `open`; `keeper` và `sent` vẫn là của khung. `removeListingAction` lại quyết theo hai giá trị đó: - `mine: props.keeper?.kind === "viewer"` — `keeper` là `full.keepers[view.id]`, và `keepers` chỉ được dựng cho `current` (inventory-read.ts dòng 207). - `props.sent?.includes(l.id)` — trang chỉ hỏi `sentListingIds(listings.map((l) => l.id))` với `listings = data.current` (inventory/page.tsx dòng 353). Lần chào trước đã gửi trong link không bao giờ có mặt trong `sent`.  Lần chào trước ở trạng thái Withdrawn là trường hợp thật: `version` được truyền cho mọi lần chào (inventory-view.ts recordsOf) và chỉ `Closed` bị loại.  Kịch bản với một căn có lần chào hiện tại do P giữ và lần chào trước (Đã rút) do Q giữ: 1. P mở hồ sơ, chuyển sang lần chào trước: thấy «Xoá căn» của Q, bấm xác nhận thì nhận 403. 2. Q mở cùng hồ sơ, chuyển sang lần chào của chính mình: không có mục «Xoá căn», dù `app.remove_listing` cho phép. Q không có lối nào trên màn để xoá. 3. Lần chào trước đã gửi cho khách vẫn hiện «Xoá căn» rồi trả 409 blocked/shared.  Trái AC-9: căn người khác giữ và căn bị chặn thì không có mục; người giữ thì xoá được căn mình. Máy chủ vẫn chặn nên không mất dữ liệu.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **After an owner's number is edited, the record keeps showing and dialling the old number if it had been revealed**
  Người dùng thấy gì: Sau khi bấm «Hiện số» rồi sửa số chủ nhà, dòng chủ nhà vẫn hiện và cho gọi số cũ cho tới khi đóng và mở lại hồ sơ.
  Căn cứ: Nhẹ vì dữ liệu lưu đúng và người dùng tự khắc phục được bằng cách mở lại hồ sơ, nhưng có nguy cơ gọi nhầm số cũ trong lúc đó.
  file: `src/modules/contacts/ui/owner-part.tsx`
  severity: medium
  Đề xuất: known-limits

- **The owner edit does not register with `useRecordLeave`, so leaving the record drops typed input without asking**
  Người dùng thấy gì: Đang gõ tên hay số chủ nhà mà bấm Esc, Đóng hoặc sang căn khác thì phần đã gõ mất, không có câu hỏi «Bỏ thay đổi?».
  Căn cứ: Chỉ mất chữ vừa gõ chưa lưu, không mất dữ liệu đã lưu, và người dùng gõ lại được trong vài giây.
  file: `src/modules/contacts/ui/owner-part.tsx`
  severity: medium
  Đề xuất: known-limits

- **Erasing a contact a colleague already erased leaves that person's name and last three digits in the grid**
  Người dùng thấy gì: Khi hai Trưởng nhóm cùng xoá một liên hệ, người đến sau được báo là đã xoá nhưng tên và ba số cuối vẫn hiện ở lưới cho tới khi tải lại trang.
  Căn cứ: Dữ liệu thật đã xoá ở máy chủ và chỉ là hiển thị cũ ở một màn, tải lại trang là hết, nhưng người xoá có thể tưởng chưa xoá xong.
  file: `src/modules/contacts/ui/contacts-door.ts`
  severity: low
  Đề xuất: known-limits

- **The JSDoc of `sampleOwnerDoor` is detached, and several new comments were garbled by a bulk replacement**
  Người dùng thấy gì: Một số chú thích trong mã bị sai câu chữ; người dùng cuối không thấy gì.
  Căn cứ: Không ảnh hưởng người dùng và không mất dữ liệu, chỉ làm mã khó đọc hơn, nên ghi vết và dọn khi chạm lại tệp.
  file: `src/modules/contacts/ui/owner-door.tsx`
  severity: low
  Đề xuất: wont-fix

- **Số chủ nhà cũ vẫn hiện (kèm link gọi) sau khi «Sửa» số thành công từ hồ sơ căn**
  Người dùng thấy gì: Bấm «Hiện số» rồi sửa số thành công, dòng chủ nhà vẫn hiện số cũ kèm link gọi và mất mục «Hiện số» cho tới khi mở lại hồ sơ.
  Căn cứ: Dữ liệu đã lưu đúng, mở lại hồ sơ là thấy số mới, nhưng trước đó người dùng có thể gọi nhầm số cũ.
  file: `src/modules/contacts/ui/owner-part.tsx`
  severity: medium
  Đề xuất: known-limits

- **Sửa căn rồi «Xoá căn» ngay trong cùng phiên luôn bị 409, báo sai là «vừa có người sửa căn này»**
  Người dùng thấy gì: Sửa giá hay trạng thái một căn rồi xoá ngay thì lần bấm đầu báo nhầm «vừa có người sửa căn này»; bấm lần hai mới xoá được.
  Căn cứ: Không mất dữ liệu và thử lại được ngay, nhưng thông báo sai gây hoang mang cho người giữ căn.
  file: `src/modules/listings/ui/record-parts/more.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (xanh mà không đo gì): chay.sh tuyên «Each case fails on zero tests run» nhưng vitest -t không khớp ca nào vẫn thoát 0; trong E3 tệp contacts-http.test.ts không chạy ca nào**
  Người dùng thấy gì: Một bài kiểm tra tự động có thể báo xanh dù không chạy ca nào, nên có thể không bắt được lỗi về chuỗi gộp khi xoá.
  Căn cứ: Không ảnh hưởng người dùng trực tiếp nhưng làm giảm độ tin cậy của phép đo; sửa sau rẻ.
  file: `_acceptance/sua-go-xoa-du-lieu/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm tính một mình): e2e-db «đã gỡ» — Đầu chủ P «không thấy» liên hệ đã gỡ có thể qua trước khi câu tra số trả lời**
  Người dùng thấy gì: Một bài kiểm tra trình duyệt có thể báo xanh trước khi hệ thống kịp trả lời, nên có thể bỏ lọt việc lộ liên hệ đã gỡ.
  Căn cứ: Chỉ làm phép đo yếu đi, chưa có bằng chứng sản phẩm sai, sửa bài kiểm tra sau là đủ.
  file: `tests/e2e-db/sua-go-xoa-du-lieu.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 1 (đo chỉ dẫn thay vì đầu ra): nút của hàng xung đột trong khối sửa chủ nhà chỉ được đo bằng chuỗi class, không nơi nào đo chiều cao 44 px**
  Người dùng thấy gì: Hai nút xử lý xung đột khi sửa chủ nhà trên điện thoại chưa được đo kích thước thật, có thể nhỏ hơn mức dễ bấm.
  Căn cứ: Nếu nhỏ chỉ khó bấm hơn chứ không sai dữ liệu, và chỉnh lại là xong.
  file: `src/modules/contacts/ui/owner-part.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp nhưng thiếu phần tử): pha-thu.mjs thiếu cặp phá cho hai trong ba chiều đỏ mà E1 khai**
  Người dùng thấy gì: Bộ thử đột biến chưa phá thử hai kiểu lỗi xoá dữ liệu, nên chưa chứng minh được bài kiểm tra bắt được chúng.
  Căn cứ: Không đổi hành vi sản phẩm, chỉ là bằng chứng kiểm thử còn thiếu; bổ sung sau.
  file: `_acceptance/sua-go-xoa-du-lieu/rang/pha-thu.mjs`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm tính một mình): bên đọc «chủ nhà còn dùng của liên hệ» chỉ so ownerListings với [] mà không có đối chứng dương**
  Người dùng thấy gì: Một bài kiểm tra chỉ chứng minh danh sách rỗng mà không chứng minh danh sách có dữ liệu khi cần, nên có thể bỏ lọt lỗi.
  Căn cứ: Không có dấu hiệu sản phẩm sai, chỉ phép đo yếu; thêm đối chứng sau rẻ.
  file: `tests/db/sua-go-xoa-du-lieu.db.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm tính một mình): ca «focusCancel … and Enter there sends nothing» không hề nhấn Enter**
  Người dùng thấy gì: Bài kiểm tra nói đã thử nhấn Enter ở «Thôi» nhưng thực ra không nhấn, nên chưa chứng minh Enter ở đó không xoá gì.
  Căn cứ: Tiêu điểm ở «Thôi» đã được đo, rủi ro xoá nhầm thấp, bổ sung phím Enter vào bài kiểm tra là rẻ.
  file: `tests/form-dialog.test.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 1 (đo chỉ dẫn thay vì đầu ra): grep mã nguồn contacts-words.ts và page.tsx để kết luận mục được vẽ trên trang**
  Người dùng thấy gì: Bài kiểm tra đọc chữ trong mã nguồn thay vì vẽ trang, nên có thể báo sai khi đổi cách viết hoặc bỏ lọt khi trang bỏ mục.
  Căn cứ: Không ảnh hưởng người dùng, chỉ làm bài kiểm tra giòn; màn thật đã có bài trình duyệt đo.
  file: `src/modules/contacts/ui/erase-item.test.tsx`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 5 (tuyên cả hai vai nhưng được phép bỏ một): e2e mẫu «a list agent and a buyer agent get no such item» cho `continue` khi một vai không có «…»**
  Người dùng thấy gì: Bài kiểm tra có thể bỏ qua một trong hai vai (người rao, người dẫn khách) mà vẫn báo xanh, nên chưa chắc cả hai đã được đo.
  Căn cứ: Máy chủ vẫn chặn quyền nên không lộ dữ liệu, chỉ là phép đo ở màn chưa đủ chặt.
  file: `tests/e2e/sua-go-xoa-du-lieu.spec.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 3 (lời hứa là quan hệ thứ tự nhưng không assert): ca «gửi và xoá cùng lúc: lần gửi đợi lần xoá» không ghim rằng lần gửi đã đợi**
  Người dùng thấy gì: Bài kiểm tra tình huống gửi và xoá cùng lúc có thể không thật sự tạo ra cuộc tranh chấp, nên chưa chứng minh chắc chắn thứ tự xử lý.
  Căn cứ: Tình huống hiếm và kết quả cuối vẫn được đo, chỉ phép thử race yếu; thêm điều kiện chờ sau là đủ.
  file: `tests/db/sua-go-xoa-du-lieu.db.test.ts`
  severity: low
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 3/16 lỗi rơi vào file không bộ đo nào phủ (_acceptance/sua-go-xoa-du-lieu/rang/chay.sh, _acceptance/sua-go-xoa-du-lieu/rang/pha-thu.mjs, tests/form-dialog.test.tsx) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
