# Review findings: sua-go-xoa-du-lieu (round 2)

## Trong hợp đồng

- **An erase conflict gives the cached contact row the server's new version but keeps its old fields, so a later edit can silently overwrite a colleague's save** — `src/modules/contacts/ui/contacts-door.ts:374` · high · AC: AC-6
  This round's t4 fix changed the conflict branch of httpContactsDoor.erase to run `rows.set(id, { ...row, version: latest })`. The server's erase conflict body (contacts-http.ts:655) sends only `{ by, latest: { version } }`, not the full item. So the door's cached row keeps the old fullName/email/notes/contactTypes/ownerMember (from before the other person's save) but now carries the new version.  ContactsGrid's EraseDialog onClose now calls refresh(), which is `setContacts(door.rows())`. That puts this mixed row into the grid and the record panel.  The edit path uses that version as its optimistic-concurrency token: - ContactRecordBody.begin() runs setBase(row) and startOf(row) from the old fields, then saves with `door.update(row.id, base.version, input)` (contacts-grid.tsx:648). - The name cell runs `door.rename(row.id, row.version, name)` (contacts-grid.tsx:1034).  The version now matches the server, so the PATCH is accepted. The form is filled from old values, so the save quietly reverts the colleague's change. No conflict is shown, even though the old version would have caught this (as the edit conflict path does by replacing the row with `latest: rowOf(body.latest)`).  Steps: user A opens the erase dialog and gets a conflict because B renamed the contact or changed its notes. A cancels the dialog, opens the record, edits and saves. B's change is overwritten without any warning.  Fix options: have the erase conflict return the full item (as update conflicts do) and replace the cached row, or keep the newer version only inside EraseDialog state (it already holds it in `useState(version)`) and do not stamp it on the door's cached row.
- **Hình dạng 4 (assertion âm tính một mình): bên đọc «link đã gửi» trong bảng 12 bên đọc qua được dù căn đã xoá vẫn gửi được** — `tests/db/sua-go-xoa-du-lieu.db.test.ts:703` · medium · AC: AC-8
  Bên đọc «link đã gửi» chỉ kiểm `expect(res.status).toBeGreaterThanOrEqual(400)` và `share_link_listing ... rowCount` bằng 0. X2 lấy từ `listing(C)` (dòng 472-497), nên không có legal_status. Bản thân sendBy (khoảng dòng 912) cũng ghi rằng mẫu này thiếu đúng một điều kiện là tình trạng pháp lý. Vì vậy create-share-link vẫn trả 422 `listing_not_ready` dù X2 chưa bị xoá hoặc lệnh xoá không ẩn được nó. Lệnh thất bại vì một lý do khác, và hai assert trên vẫn qua. Mã lỗi không được ghim (thiếu `error: "listing_not_found"`). Cũng không có đối chứng dương, ví dụ X1 sau khi đặt legal_status thì gửi được. Phép đo này vì thế không thể đỏ khi việc xoá căn bị hỏng ở bên đọc này.
- **Hình dạng 4 (assertion âm tính một mình): bên đọc «Hôm nay» không có đối chứng X1 như comment của bảng hứa** — `tests/db/sua-go-xoa-du-lieu.db.test.ts:639` · low · AC: AC-8
  Comment của bảng E8 viết: «Where the reader also lists X1 (kept, in use), the same read shows X1: the control». Bên đọc «Hôm nay» chỉ có `expect(JSON.stringify(await asLA((c) => readToday(...)))).not.toContain(X2)`. X1 là căn Active do LA giữ và chưa xác nhận giá, nên todayQueue (itemOf, reason never-confirmed) sẽ đưa X1 vào hàng. Một đối chứng `toContain(X1)` vì thế viết được ngay mà lại bị bỏ. Nếu queue rỗng vì một lý do khác (ngưỡng, ngày, holders), assert âm tính này vẫn qua mà không đo được gì.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Hình dạng 2 (fixture viết tay theo đúng khuôn bên đọc): lời hứa «gộp không đóng liên kết của căn đã xoá» chỉ đo trên DB giả đã trả sẵn kết quả đã lọc**
  Người dùng thấy gì: Khi gộp hai liên hệ, việc giữ nguyên liên kết chủ nhà của căn đã xoá chưa được kiểm bằng dữ liệu thật. Nếu sau này có người làm hỏng phần này, bài kiểm tra vẫn báo xanh.
  Căn cứ: Hành vi hiện tại không sai với người dùng và không mất dữ liệu, chỉ là lưới kiểm thiếu; bổ sung bài kiểm sau này rẻ và không gấp.
  file: `src/modules/contacts/contacts-http.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm tính một mình): app.listing_kept_by_me với X2 dưới năm vai chỉ là `.not.toBe(true)`**
  Người dùng thấy gì: Bài kiểm xem một căn đã xoá có còn bị tính là căn mình giữ hay không đang quá lỏng, nên có thể bỏ sót lỗi. Người dùng không thấy gì khác đi hôm nay.
  Căn cứ: Chỉ là một bài kiểm phụ yếu, không ảnh hưởng người dùng và không làm lộ hay mất dữ liệu; các bên đọc chính đã có kiểm riêng, nên để nguyên.
  file: `tests/db/sua-go-xoa-du-lieu.db.test.ts`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 5 (tuyên quét lớp nhưng có ô trùng điểm): bảng «8 trạng thái» có hai hàng cùng một trạng thái**
  Người dùng thấy gì: Bảng kiểm các trạng thái căn khi xoá ghi 8 trạng thái nhưng thực chất chỉ đo 7, vì «Đã cho thuê» và «Đã bán» hiện là cùng một trạng thái trong hệ thống. Người dùng không bị ảnh hưởng.
  Căn cứ: Hệ thống chưa có loại cho thuê riêng nên chưa có gì để đo khác đi; chỉ cần ghi rõ giới hạn, và sẽ tự hết khi loại này được thêm.
  file: `tests/db/sua-go-xoa-du-lieu.db.test.ts`
  severity: low
  Đề xuất: known-limits

- **DELETE /api/v1/listings/[id] checks the body and id before the permission door, unlike the other handlers (r1 · tệp đã đổi)**
  Người dùng thấy gì: Một người chưa đăng nhập hoặc không có quyền xoá căn có thể nhận thông báo lỗi khác với dự kiến, và lần thử bị từ chối đó không được ghi vào nhật ký sử dụng.
  Căn cứ: Người không có quyền vẫn bị chặn, không mất hay lộ dữ liệu; chỉ thông báo lỗi và nhật ký thiếu, sửa rẻ và có thể làm sau.
  file: `src/modules/listings/remove.ts`
  severity: low
  Đề xuất: known-limits

- **Erase conflict: the dialog keeps resending the stale version, so it conflicts every time until the page is reloaded (r1 · tệp đã đổi)**
  Người dùng thấy gì: Nếu một người khác vừa sửa liên hệ, Trưởng nhóm bấm xoá tên và số sẽ luôn báo xung đột cho đến khi tải lại trang.
  Căn cứ: Không mất hay lộ dữ liệu và người dùng tự gỡ được bằng cách tải lại trang; chỉ gây phiền toái ở tình huống hiếm.
  file: `src/modules/contacts/ui/contacts-door.ts`
  severity: medium
  Đề xuất: known-limits

- **Remove listing on conflict: neither the version nor the record is refreshed, so 'xem lại rồi xoá lại' always conflicts again (r1 · tệp đã đổi)**
  Người dùng thấy gì: Khi có người khác vừa sửa căn, người xoá căn làm theo lời nhắc xem lại rồi xoá lại vẫn bị báo xung đột cho đến khi tải lại trang.
  Căn cứ: Không mất hay lộ dữ liệu, tải lại trang là xong; chỉ là trải nghiệm kém ở tình huống hiếm.
  file: `src/modules/listings/ui/record-parts/more.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 2 — căn Đã bán và căn đã gửi được chèn tay vào bảng thay vì dựng qua lệnh thật (r1 · tệp đã đổi)**
  Người dùng thấy gì: Bài kiểm tra dựng căn đã bán và căn đã gửi link bằng cách ghi thẳng vào dữ liệu, nên nếu lệnh thật ghi khác đi thì bài vẫn báo xanh.
  Căn cứ: Đây là độ tin cậy của bài kiểm tra chứ không phải lỗi người dùng thấy ngay; rủi ro chỉ xuất hiện nếu hai lệnh đó đổi cách ghi sau này.
  file: `tests/db/sua-go-xoa-du-lieu.db.test.ts`
  severity: high
  Đề xuất: known-limits

- **Hình dạng 5 (và 2) — remove.test.ts «căn nào xoá được» không có bảng trạng thái, chỉ ánh xạ hai lý do giả (r1 · tệp đã đổi)**
  Người dùng thấy gì: Bài kiểm tra đơn vị chỉ thử hai lý do chặn xoá căn, chưa thử hết các trạng thái căn.
  Căn cứ: Việc chặn xoá thật nằm ở lớp dữ liệu có bài riêng; thiếu ở đây chỉ làm bài kiểm tra mỏng hơn, không ảnh hưởng người dùng.
  file: `src/modules/listings/remove.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 — assert không thể đỏ: listing_units của X2 «≤ 1 dòng» (r1 · tệp đã đổi)**
  Người dùng thấy gì: Một phép kiểm tra về bảng đơn vị của căn đã xoá luôn xanh nên không phát hiện được nếu nó còn lộ ra.
  Căn cứ: Chỉ là một phép kiểm tra yếu, các bên đọc chính được kiểm ở chỗ khác; sửa rẻ và không gây hại ngay cho người dùng.
  file: `tests/db/sua-go-xoa-du-lieu.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 — «hỏng giữa chừng» chỉ assert âm, không ghim lỗi đến từ trigger cài (r1 · tệp đã đổi)**
  Người dùng thấy gì: Bài kiểm tra việc xoá hỏng giữa chừng có thể xanh dù chưa thật sự thử đúng tình huống hỏng giữa chừng.
  Căn cứ: Đây là độ chặt của bài kiểm tra, chưa có bằng chứng dữ liệu người dùng bị ảnh hưởng.
  file: `tests/db/sua-go-xoa-du-lieu.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 — reveal sau khi xoá: `status not 200` và quét số trên văn bản thô, không ghim, không đối chứng (r1 · tệp đã đổi)**
  Người dùng thấy gì: Bài kiểm tra việc hiện số sau khi xoá chấp nhận mọi mã lỗi và quét số hơi lỏng, nên có thể bỏ sót một câu trả lời lộ số.
  Căn cứ: Chỉ là bài kiểm tra chưa chặt, chưa thấy số thật bị lộ; sửa rẻ.
  file: `tests/db/sua-go-xoa-du-lieu.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 — tests/db «dấu vết»: quét sau khi xoá không có đối chứng trong ca, và email đặt cho L không nằm trong danh sách quét (r1 · tệp đã đổi)**
  Người dùng thấy gì: Bài kiểm tra dấu vết sau khi xoá không quét email cũ nên nếu email còn sót thì không bị phát hiện.
  Căn cứ: Là chỗ hở của bài kiểm tra, chưa chứng minh có dữ liệu sót; nên bổ sung nhưng không chặn việc ra mắt.
  file: `tests/db/sua-go-xoa-du-lieu.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 — erase.test.ts «dấu vết»: phép quét âm vô nghĩa vì client giả không bao giờ giữ tên hay số (r1 · tệp đã đổi)**
  Người dùng thấy gì: Bài kiểm tra đơn vị về nhật ký sau khi xoá không thể phát hiện việc ghi tên hay số cũ vào nhật ký.
  Căn cứ: Bài kiểm tra ở lớp khác vẫn quét dấu vết; đây chỉ là một lớp bảo vệ yếu, sửa rẻ.
  file: `src/modules/contacts/erase.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 — e2e-db «lịch sử vẫn đúng»: quét số trên trang và câu trả lời không có đối chứng dương cho số (r1 · tệp đã đổi)**
  Người dùng thấy gì: Bài kiểm tra trình duyệt về việc không còn số sau khi xoá luôn xanh vì trang vốn không hiện đủ số.
  Căn cứ: Chỉ làm bài kiểm tra kém sắc, không có dữ liệu bị lộ; sửa rẻ.
  file: `tests/e2e-db/sua-go-xoa-du-lieu.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 — e2e-db «ai xoá được căn»: các lần từ chối nhận cả 403 lẫn 409, không ghim lý do (r1 · tệp đã đổi)**
  Người dùng thấy gì: Bài kiểm tra việc từ chối xoá căn chấp nhận cả hai mã lỗi, nên không phân biệt được người không có quyền với căn bị chặn.
  Căn cứ: Người không có quyền vẫn bị từ chối, chỉ là bài kiểm tra chưa phân biệt rõ lý do; ảnh hưởng nhỏ.
  file: `tests/e2e-db/sua-go-xoa-du-lieu.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 — e2e-db «căn đã xoá»: trang Hôm nay («/») chỉ có vế âm, không đối chứng rằng nó từng mang X2 (r1 · tệp đã đổi)**
  Người dùng thấy gì: Bài kiểm tra trang Hôm nay không chứng minh trang đó từng hiện căn trước khi xoá, nên phép kiểm tra sau khi xoá có thể vô nghĩa.
  Căn cứ: Chỉ làm yếu bằng chứng kiểm thử, người dùng chưa thấy căn đã xoá lộ ra; sửa rẻ.
  file: `tests/e2e-db/sua-go-xoa-du-lieu.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 — e2e mẫu: ListAgent và BuyerAgent «không có mục xoá» có thể xanh mà không mở menu nào (r1 · tệp đã đổi)**
  Người dùng thấy gì: Bài kiểm tra việc ẩn mục xoá với Đầu chủ và Đầu khách có thể xanh mà thực tế chưa mở menu nào để xem.
  Căn cứ: Là điểm yếu của bài kiểm tra, quyền thật được chặn ở lớp API và dữ liệu; sửa rẻ.
  file: `tests/e2e/sua-go-xoa-du-lieu.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 1 — đo nguồn khai chữ thay vì đầu ra: grep contacts-words.ts và page.tsx để kết luận mục được vẽ (r1)**
  Người dùng thấy gì: Bài kiểm tra kiểm chuỗi trong mã nguồn thay vì xem trang thật, nên có thể đỏ oan khi đổi cách viết hoặc xanh oan khi trang không dùng chuỗi đó.
  Căn cứ: Không ảnh hưởng người dùng và các bài trình duyệt khác đã kiểm mục hiển thị; chi phí sửa lớn hơn lợi ích.
  file: `src/modules/contacts/ui/erase-item.test.tsx`
  severity: low
  Đề xuất: wont-fix

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
