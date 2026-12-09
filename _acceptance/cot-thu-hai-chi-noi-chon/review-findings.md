## Trong hợp đồng

- **A status-chip pick made on saved view A comes back when the person returns to A from another view** — `src/modules/listings/ui/use-geo-place.ts:192` · medium · AC: AC-5
  The round-4 fix compares `state.on === openId` to hide a pick made on another view. It does not clear that pick. Steps: open saved view A and press a status chip (`pickStatus` stores `on: "A"`). Then open view B from the «Góc nhìn» list: `geo.view` is hidden, which is correct. Then open A again from the list. A is not the active entry at that moment, so `place.reopen()` is not called and `reopened` stays the same.  The InventoryGrid instance survives all three steps. Its key is `JSON.stringify(filters ?? null)` in page.tsx:305, and `filters` is undefined whenever a view is open, so the key is "null" for every saved view. Back on A, `state.on === openId` and `state.at === reopened` both hold again. `geo.view` then returns the old chip-filtered arrangement, the DataRegion remounts with it as `initialView`, and A opens with the stale status filter and the «đã đổi» badge instead of its own saved arrangement. That contradicts the comment at use-geo-place.ts:67-70: «opening another view drops it, so that view opens its own arrangement».  The unit test in tests/cot-thu-hai-chi-noi-chon.test.tsx:218 covers only A→B, not A→B→A. Fix: when `openId` changes, reset the pick (for example, clear `state.view` in an effect on `openId`) instead of only masking it.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **The status-filter rule now lives in two places in the listings module**
  Người dùng thấy gì: Hai chỗ trong mã cùng giữ luật bỏ lọc trạng thái. Hôm nay người dùng không thấy gì sai, nhưng sau này sửa một chỗ quên chỗ kia thì dải thẻ và việc chọn nơi chốn có thể lệch nhau.
  Căn cứ: Không ảnh hưởng người dùng hiện tại, không mất dữ liệu; chỉ là rủi ro bảo trì và sửa sau rất rẻ.
  file: `src/modules/listings/ui/status-strip.tsx`
  severity: low
  Đề xuất: known-limits

- **Circular import between views-button.tsx and save-view-buttons.tsx**
  Người dùng thấy gì: Hai nút trên thanh công cụ phụ thuộc lẫn nhau trong mã. Người dùng không thấy gì khác, chỉ là mã dễ hỏng khi ai đó sửa thứ tự nạp.
  Căn cứ: Hiện chạy đúng, không ảnh hưởng người dùng; chỉ là nợ gọn mã, sửa sau rẻ.
  file: `src/modules/listings/ui/views-button.tsx`
  severity: low
  Đề xuất: known-limits

- **The khung (frame) ledger row still says the frame shows SavedView**
  Người dùng thấy gì: Tài liệu thiết kế vẫn nói khung màn hình hiện góc nhìn đã lưu, trong khi màn hình thật không còn hiện nữa. Người dùng không bị ảnh hưởng, chỉ người đọc tài liệu có thể hiểu sai.
  Căn cứ: Chỉ lệch tài liệu, người dùng không thấy; sửa một dòng bất cứ lúc nào.
  file: `design/screens/_shared.yaml`
  severity: low
  Đề xuất: known-limits

- **inventoryStatusHref is now dead code but is still exported**
  Người dùng thấy gì: Còn sót một hàm không ai dùng nữa trong mã. Người dùng không thấy khác biệt nào.
  Căn cứ: Không có hậu quả với người dùng, không mất dữ liệu; dọn dẹp rẻ khi tiện.
  file: `src/modules/listings/ui/index.tsx`
  severity: low
  Đề xuất: known-limits

- **A cancelled drag on the column edge leaves the dragged width on screen but never saves it**
  Người dùng thấy gì: Hiếm khi, nếu việc kéo mép cột bị hệ thống ngắt giữa chừng, cột vẫn hiện độ rộng đã kéo nhưng không được nhớ, tải lại thì về độ rộng cũ.
  Căn cứ: Hiếm gặp, nhẹ, không mất dữ liệu và người dùng tự khắc phục bằng tải lại hoặc kéo lại; sửa sau rẻ.
  file: `src/components/templates/app-shell/second-column.tsx`
  severity: low
  Đề xuất: known-limits

- **The toolbar row is now measured only on the client: until ResizeObserver runs, the grid is about 36 px too tall and the page scrolls**
  Người dùng thấy gì: Trong khoảnh khắc đầu khi mở trang, lưới có thể cao hơn màn hình khoảng một dòng rồi tự co lại, nên trang nhích nhẹ.
  Căn cứ: Chỉ thoáng qua lúc tải, không mất dữ liệu và tự hết; sửa vừa phải nên có thể ghi nhận trước.
  file: `src/components/candidate/data-region.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): đơn vị «places only» của E1 dùng NavSection viết tay thay vì đầu ra thật của geoSections**
  Người dùng thấy gì: Một bài kiểm tra cột thứ hai dùng dữ liệu viết tay nên có thể không bắt được lỗi nếu danh sách thật sinh thêm mục lạ. Người dùng hiện chưa gặp lỗi nào.
  Căn cứ: Chỉ là độ phủ của bài kiểm tra yếu hơn lời hứa, chưa có lỗi thật với người dùng; bổ sung sau tương đối rẻ.
  file: `tests/cot-thu-hai-chi-noi-chon.test.tsx`
  severity: high
  Đề xuất: known-limits

- **Hình dạng 3 (đo một giá trị trong khi lời hứa là quan hệ): AC-7 không đo «lưới hẹp đi tương ứng» với độ rộng cột**
  Người dùng thấy gì: Bài kiểm tra việc kéo mép cột chỉ đo độ rộng cột, không đo lưới co lại theo. Nếu sau này lưới không co, bài vẫn xanh.
  Căn cứ: Chưa có lỗi thật với người dùng, chỉ là bài đo thiếu; thêm phép đo sau rẻ.
  file: `tests/e2e/cot-thu-hai-chi-noi-chon.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp nhưng chỉ có một điểm): AC-7 hứa «trang không tràn ngang ở mọi bước» nhưng chỉ đo một lần**
  Người dùng thấy gì: Bài kiểm tra chỉ xem trang có tràn ngang ở một độ rộng cột, nên nếu cột 320 px làm trang tràn thì có thể không bị bắt.
  Căn cứ: Chưa có tràn thật được thấy, người dùng chưa chịu hậu quả; thêm điểm đo sau rẻ.
  file: `tests/e2e/cot-thu-hai-chi-noi-chon.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp nhưng chỉ có một điểm): red_first của E8 chỉ grep mỗi thông điệp ghim một lần, không theo từng khổ**
  Người dùng thấy gì: Kịch bản xác nhận hai lỗi cũ từng đỏ trước khi sửa kiểm hơi lỏng, nhưng tệp hiện có đã đủ cả bốn ca. Người dùng không bị ảnh hưởng.
  Căn cứ: Không ảnh hưởng người dùng, kết quả hiện tại đã đúng; siết kịch bản sau rất rẻ.
  file: `_acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
