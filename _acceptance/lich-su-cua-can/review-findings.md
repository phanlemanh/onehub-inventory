# Review findings: lich-su-cua-can (round 1)

## Trong hợp đồng

- **Shape 3 (a string's presence stands in for a relation): the old → new detail is checked only by the arrow** — `src/modules/listings/ui/record-parts/history.test.tsx:84` · medium · AC: AC-7
  E7 promises each line shows old → new («chi tiết cũ→mới»). detailOf only asserts `.toMatch(/→/)` for PriceChanged (line 84) and StatusChanged (line 93). 'dong-nam-loai' (lines 311-312) only checks `^Đổi giá.*→.* · ` and `^Đổi trạng thái.*→.*`. None of these pins the two values (2.100.000.000 and 2.050.000.000, Active and Pending) or their order. A renderer that swaps from and to, or prints the same value on both sides, still passes. The time check works the same way (line 318): any dd/mm/yyyy passes, and nothing ties it to the event's occurredAt in Vietnam time.
- **Shape 3 (a string's presence stands in for a relation): the end-to-end price case checks the arrow, not the prices** — `tests/e2e-db/lich-su-cua-can.spec.ts:153` · medium · AC: AC-3
  'doi-gia-hien-lich-su' backs E7e («dòng đầu Lịch sử là «Đổi giá» cũ → mới»). After the price is changed to 2,8 tỷ it only checks `toContainText("Đổi giá")`, `toContainText("→")` and `toContainText("Bạn")`. Nothing checks that the line pairs the sample's old price with 2,8 tỷ, in that order. The reload check (line 156) only looks for «Đổi giá».
- **Shape 4 (a negative assertion with no positive control): the «không đổi» outcome never checks that the save was accepted** — `tests/db/lich-su-cua-can.db.test.ts:506` · medium · AC: AC-3
  In 'duong-ghi-102-o', the status check is skipped for the unchanged outcome (`if (o !== "không đổi" && status !== want)`), so that outcome only asserts `got.length === 0`. If the server refuses the same-value request (400, 409 or 403), it writes 0 events and the cell still passes. That makes 17 of the 102 cells unable to tell «saved, nothing changed» from «refused». It already happens for the status paths: standardStatus, Closed and Withdrawn send `{standardStatus: "Active"}` to an Active listing, and events.test.ts (lines 231-238) says applyChange refuses that and claims 'the DB matrix measures that'. The DB matrix does not.
- **Shape 4 (a negative assertion with no positive control): «never a name» is checked on input that holds no name** — `src/modules/listings/ui/record-parts/history.test.tsx:327` · medium · AC: AC-7
  'ban-hay-vai' asserts `got.join(" ")).not.toContain("[Tên]")`. The FIVE fixture it renders has no «[Tên]» in any field: actorRoles are codes and the changes are prices, statuses and furnished. So the assertion cannot fail, whatever the renderer does. Line 326 (`got[1]).not.toContain("Bạn")`) is also negative only: it never pins which role label line 2 shows. The role is checked only by the regex in 'dong-nam-loai'.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Tier: high (protected paths), a code owner must merge**
  Người dùng thấy gì: Thay đổi này phải do chủ mã gộp, không tự gộp được. Người dùng không thấy khác biệt nào.
  Căn cứ: Chỉ là bước quy trình gộp, không ảnh hưởng người dùng và không mất dữ liệu; PR chỉ cần ghi rõ mục cần người quyết.
  file: `db/migrations/022_lich_su_tin_rao.sql`
  severity: medium
  Đề xuất: wont-fix

- **Glossary: the new ListingEvent row is cut off from the table**
  Người dùng thấy gì: Trong bảng thuật ngữ, dòng của khái niệm lịch sử việc hiện rời khỏi bảng nên người đọc tài liệu khó thấy. Người dùng cuối không bị ảnh hưởng.
  Căn cứ: Chỉ ảnh hưởng người đọc tài liệu nội bộ, không mất dữ liệu, sửa rất rẻ và an toàn.
  file: `ontology/glossary.md`
  severity: low
  Đề xuất: known-limits

- **Product language: labels hard-coded in src/**
  Người dùng thấy gì: Một số chữ trên dòng lịch sử được gõ cứng thay vì lấy từ bảng nhãn chung, nên sau này đổi tên gọi phải sửa nhiều chỗ. Người dùng hiện vẫn thấy chữ đúng.
  Căn cứ: Chữ hiển thị hiện đúng, không mất dữ liệu; hậu quả chỉ là công sửa về sau khi đổi nhãn.
  file: `src/modules/listings/ui/history-copy.ts`
  severity: low
  Đề xuất: known-limits

- **Authorization: the history insert rule does not tie the recorded roles or kind to the person**
  Người dùng thấy gì: Về lý thuyết, một đoạn mã chạy với quyền của ứng dụng có thể ghi vào lịch sử một vai cao hơn vai thật của người làm. Qua màn hình thông thường thì không xảy ra.
  Căn cứ: Chỉ xảy ra khi có mã lạ chạy trong ứng dụng, không lộ dữ liệu sàn khác; nhưng lịch sử là sổ không sửa được nên ghi sai thì không gỡ được, đáng làm ở một việc riêng.
  file: `db/migrations/022_lich_su_tin_rao.sql`
  severity: low
  Đề xuất: new-contract

- **Tests: E3 baseline no longer measures the product page**
  Người dùng thấy gì: Phép so khung hồ sơ căn nay chạy trên trang mẫu thay vì trang thật, nên lỗi khung chỉ lộ ở trang thật có thể lọt qua.
  Căn cứ: Lỗi nếu có chỉ là hiển thị và tự thấy được khi mở trang; không mất dữ liệu, và lý do đổi đã được ghi.
  file: `tests/e2e/ho-so-can-khuon.spec.ts`
  severity: low
  Đề xuất: known-limits

- **Shape 2 (a hand-built fixture instead of the writer's output): the unchanged side of the eventsOf matrix**
  Người dùng thấy gì: Ba ca đổi trạng thái không đổi được kiểm trên dữ liệu dựng tay, nên chưa chắc phản ánh đúng lần lưu thật.
  Căn cứ: Chỉ là độ tin cậy của phép kiểm, không phải lỗi người dùng thấy; sửa rẻ khi có dịp.
  file: `src/modules/listings/events.test.ts`
  severity: low
  Đề xuất: known-limits

- **Shape 5 (claims a whole class, checks a partial list): 'mot-cho-ten-viec' leaves out Created**
  Người dùng thấy gì: Phép kiểm chống chép trùng tên loại việc bỏ sót loại «Tạo lần chào», nên có thể sinh thêm chỗ dựng lặp mà không bị phát hiện.
  Căn cứ: Không ảnh hưởng người dùng ngay, chỉ nguy cơ lệch về sau; sửa rẻ nhưng không gấp.
  file: `src/modules/listings/events.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 4 (a negative assertion with no positive control): the source scans in 'mot-cho-ten-viec' and 'trang-khach-khong-viec'**
  Người dùng thấy gì: Một số phép quét mã có thể chạy trên thư mục sai mà vẫn báo xanh, nên có thể bỏ sót việc lịch sử lọt sang trang khách.
  Căn cứ: Chưa có dấu hiệu lọt thật, người dùng chưa gặp gì; nhưng nếu lọt thì lộ dữ liệu nội bộ, nên nên gia cố ở lần sau.
  file: `src/modules/listings/events.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 4 (a negative assertion with no positive control): actorOf's role order is checked only by not.toBe**
  Người dùng thấy gì: Nếu người làm có nhiều vai, vai hiện trên dòng lịch sử có thể không theo thứ tự đã định mà phép kiểm không bắt được.
  Căn cứ: Chỉ lệch nhãn vai hiển thị, không mất hay lộ dữ liệu, và là giả định chưa chốt.
  file: `src/modules/listings/ui/record-parts/history.test.tsx`
  severity: low
  Đề xuất: known-limits

- **Shape 4 (red directions declared but never run): break pairs in evals.yaml with no break file or break case**
  Người dùng thấy gì: Bốn phép thử cố ý làm hỏng để xem bài kiểm có báo đỏ chưa được viết, nên chưa chứng minh được các bài ấy bắt đúng lỗi.
  Căn cứ: Không ảnh hưởng người dùng trực tiếp; chỉ giảm độ tin của bộ kiểm, bổ sung được sau mà không mất dữ liệu.
  file: `_acceptance/lich-su-cua-can/evals.yaml`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
