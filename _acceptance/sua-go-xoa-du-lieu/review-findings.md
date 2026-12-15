# Review findings: sua-go-xoa-du-lieu (round 1)

## Trong hợp đồng

- **A removed listing still shows on its owner's contact row and still blocks removing that contact** — `src/modules/contacts/contacts-http.ts:164` · medium · AC: AC-8
  Migration 044 hides a removed listing in one place: the restrictive read rule `listings_read_not_removed` on `listings`. The design (design.md, "Ẩn ở một chỗ") says this stops every reader from seeing the listing, including the listing's owners. That only works for readers that join `listings`. The `owner_listings` sub-select in ROW_SELECT reads `listing_owners` directly (`where lo.contact_id = c.id and lo.removed_at is null`) and never joins `listings`. Migration 044 deliberately leaves `listing_owners` rows in place when a listing is removed (Hỏi-9), and their read rule (`viewOwnerPhone = 'company'` or `listing_kept_by_me`) does not check whether the listing was removed. So a team lead, who has company-wide scope, still gets the removed listing's id in `ownerListings`. This causes three problems. (1) The contacts grid draws the listing through `unitNames[id] ?? id`. The page builds `unitNames` from listings that hide removed rows, so the cell shows a raw UUID for a unit that should be gone (Hỏi-9). (2) `remove` uses `current.owner_listings.length > 0` and refuses with `still-owner`, so a contact whose only listing was removed cannot be removed. This contradicts migration 044 §7, which changed `app.contact_phones` so that a contact who only owns a removed listing is no longer an active owner. (3) `merge` (around line 604) moves owner links of removed listings to the kept contact. The fix belongs in the change itself: add `join listings l on l.id = lo.listing_id` (or `exists (select from listings …)`) to the `owner_listings` sub-select and the merge's link read, so they follow the same read rule. No test in the change covers a contact whose listing was removed.
- **A removed listing still counts as an active owner link for a team lead: removing the contact returns 409 still-owner and the grid still lists the hidden unit** — `src/modules/contacts/contacts-http.ts:165` · medium · AC: AC-8
  Migration 044 hides a removed listing from the API role through the restrictive policy listings_read_not_removed. It keeps that listing's listing_owners rows (Hỏi-9). It also changes app.contact_phones so that a contact who owns only removed listings 'is no longer the owner of a listing in use'. The owner_listings subquery in ROW_SELECT was not updated. It reads `listing_owners lo where lo.contact_id = c.id and lo.removed_at is null` and never joins listings. listing_owners_read_by_permission lets viewOwnerPhone='company' (TeamLead) read every link, including links to removed listings; only the 'own' path goes through app.listing_kept_by_me, which now sees nothing. Example: contact R owns only X2 and X2 has been removed. When a team lead runs DELETE /api/v1/contacts/R, the remove handler (line 529, `units = current.owner_listings.length`) throws still-owner { units: 1 }. The contact can never be removed, because the owner link sits on a listing no screen shows, so it cannot be detached. eval 73 expects 'DELETE liên hệ R trả 204', and tests/db only checks contact_phones, not removal through the handler. The same stale list feeds ownerListings/ownerOf on the contacts grid, showing a unit that no longer exists, and the merge path at line 613. Fix: add `join listings l on l.id = lo.listing_id` to the subquery, which drops removed listings through RLS, or add a removed_at filter.
- **Hình dạng 5 — tuyên ma trận 5 người × 2 liên hệ × 2 lớp nhưng chỉ có 4 lần gọi trên một liên hệ** — `tests/db/sua-go-xoa-du-lieu.db.test.ts:312` · high · AC: AC-4
  E4 (evals.yaml) hứa: tests/db «ai xoá được tên và số» có ma trận viết trước 5 người (P, Q, K, S, T) × 2 liên hệ (L của P, N của K) × 2 lớp (API, câu SQL dưới vai API), mỗi ô một assert, tức 20 ô. Bài mà chay.sh E4 lọc tới (`-t "ai xoá được tên và số"`, describe «ai xoá được tên và số (lớp db)») chỉ lặp `for (const who of ["LA","BA","CA"])` trên một liên hệ L, rồi một lần TL xoá. Không có Q (người thứ hai giữ ListAgent), không có liên hệ N của K, và không có lớp «update erased_at dưới vai API» cho từng người: lớp đó chỉ có một ca, TL trên N, nằm ở describe khác. Bài không có bảng viết trước để số assert khớp số ô, nên đây là quét lớp mà chỉ có điểm-case.
- **Hình dạng 5 — ma trận «ai xoá được căn» có 7 dòng, eval tuyên 5 người × 3 căn × 2 lớp** — `tests/db/sua-go-xoa-du-lieu.db.test.ts:534` · high · AC: AC-9
  E9 hứa ma trận viết trước 5 người × 3 căn (của P, của Q, chưa ai giữ) × 2 lớp: Q, K, S nhận 403 từ API, update removed_at dưới vai API bị từ chối. `const MATRIX` chỉ có 7 dòng: không có Q xoá căn của P, không có K hay CA trên căn của Q hay căn chưa ai giữ, không có BA trên căn chưa ai giữ. Lớp SQL trực tiếp chỉ thử một người là TL (dòng 674–691). Mọi ô ở đây gọi `app.remove_listing`, không qua API HTTP. Số assert không bằng số phần tử của ma trận đã tuyên.
- **Hình dạng 5 — eval tuyên bảng 12 bên đọc cho «căn đã xoá», tests/db chỉ đọc listings dưới một vai** — `tests/db/sua-go-xoa-du-lieu.db.test.ts:486` · high · AC: AC-8
  E8 hứa tests/db «căn đã xoá» có bảng viết trước 12 bên đọc (Bảng hàng, Hôm nay, tìm theo mã, tìm theo nơi, chọn gửi, hồ sơ, ảnh, lịch sử, chủ nhà, mã căn, link đã gửi, chủ nhà còn dùng của liên hệ), mỗi bên một assert. Hứa thêm: dưới vai API của cả năm vai, select listings, app.listing_kept_by_me, app.contact_phones theo X2 trả 0 dòng hoặc null. Describe «căn đã xoá» chỉ `select id from listings` dưới vai LA (dòng 488–489). Không có app.listing_kept_by_me, không có bốn vai còn lại, không có bên đọc nào khác. e2e-db cũng không có ô tìm mã hay hộp chọn căn để gửi.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **DELETE /api/v1/listings/[id] checks the body and id before the permission door, unlike the other handlers**
  Người dùng thấy gì: Một người chưa đăng nhập hoặc không có quyền xoá căn có thể nhận thông báo lỗi khác với dự kiến, và lần thử bị từ chối đó không được ghi vào nhật ký sử dụng.
  Căn cứ: Người không có quyền vẫn bị chặn, không mất hay lộ dữ liệu; chỉ thông báo lỗi và nhật ký thiếu, sửa rẻ và có thể làm sau.
  file: `src/modules/listings/remove.ts`
  severity: low
  Đề xuất: known-limits

- **Erase conflict: the dialog keeps resending the stale version, so it conflicts every time until the page is reloaded**
  Người dùng thấy gì: Nếu một người khác vừa sửa liên hệ, Trưởng nhóm bấm xoá tên và số sẽ luôn báo xung đột cho đến khi tải lại trang.
  Căn cứ: Không mất hay lộ dữ liệu và người dùng tự gỡ được bằng cách tải lại trang; chỉ gây phiền toái ở tình huống hiếm.
  file: `src/modules/contacts/ui/contacts-door.ts`
  severity: medium
  Đề xuất: known-limits

- **Remove listing on conflict: neither the version nor the record is refreshed, so 'xem lại rồi xoá lại' always conflicts again**
  Người dùng thấy gì: Khi có người khác vừa sửa căn, người xoá căn làm theo lời nhắc xem lại rồi xoá lại vẫn bị báo xung đột cho đến khi tải lại trang.
  Căn cứ: Không mất hay lộ dữ liệu, tải lại trang là xong; chỉ là trải nghiệm kém ở tình huống hiếm.
  file: `src/modules/listings/ui/record-parts/more.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 2 — căn Đã bán và căn đã gửi được chèn tay vào bảng thay vì dựng qua lệnh thật**
  Người dùng thấy gì: Bài kiểm tra dựng căn đã bán và căn đã gửi link bằng cách ghi thẳng vào dữ liệu, nên nếu lệnh thật ghi khác đi thì bài vẫn báo xanh.
  Căn cứ: Đây là độ tin cậy của bài kiểm tra chứ không phải lỗi người dùng thấy ngay; rủi ro chỉ xuất hiện nếu hai lệnh đó đổi cách ghi sau này.
  file: `tests/db/sua-go-xoa-du-lieu.db.test.ts`
  severity: high
  Đề xuất: known-limits

- **Hình dạng 5 (và 2) — remove.test.ts «căn nào xoá được» không có bảng trạng thái, chỉ ánh xạ hai lý do giả**
  Người dùng thấy gì: Bài kiểm tra đơn vị chỉ thử hai lý do chặn xoá căn, chưa thử hết các trạng thái căn.
  Căn cứ: Việc chặn xoá thật nằm ở lớp dữ liệu có bài riêng; thiếu ở đây chỉ làm bài kiểm tra mỏng hơn, không ảnh hưởng người dùng.
  file: `src/modules/listings/remove.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 — assert không thể đỏ: listing_units của X2 «≤ 1 dòng»**
  Người dùng thấy gì: Một phép kiểm tra về bảng đơn vị của căn đã xoá luôn xanh nên không phát hiện được nếu nó còn lộ ra.
  Căn cứ: Chỉ là một phép kiểm tra yếu, các bên đọc chính được kiểm ở chỗ khác; sửa rẻ và không gây hại ngay cho người dùng.
  file: `tests/db/sua-go-xoa-du-lieu.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 — «hỏng giữa chừng» chỉ assert âm, không ghim lỗi đến từ trigger cài**
  Người dùng thấy gì: Bài kiểm tra việc xoá hỏng giữa chừng có thể xanh dù chưa thật sự thử đúng tình huống hỏng giữa chừng.
  Căn cứ: Đây là độ chặt của bài kiểm tra, chưa có bằng chứng dữ liệu người dùng bị ảnh hưởng.
  file: `tests/db/sua-go-xoa-du-lieu.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 — reveal sau khi xoá: `status not 200` và quét số trên văn bản thô, không ghim, không đối chứng**
  Người dùng thấy gì: Bài kiểm tra việc hiện số sau khi xoá chấp nhận mọi mã lỗi và quét số hơi lỏng, nên có thể bỏ sót một câu trả lời lộ số.
  Căn cứ: Chỉ là bài kiểm tra chưa chặt, chưa thấy số thật bị lộ; sửa rẻ.
  file: `tests/db/sua-go-xoa-du-lieu.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 — tests/db «dấu vết»: quét sau khi xoá không có đối chứng trong ca, và email đặt cho L không nằm trong danh sách quét**
  Người dùng thấy gì: Bài kiểm tra dấu vết sau khi xoá không quét email cũ nên nếu email còn sót thì không bị phát hiện.
  Căn cứ: Là chỗ hở của bài kiểm tra, chưa chứng minh có dữ liệu sót; nên bổ sung nhưng không chặn việc ra mắt.
  file: `tests/db/sua-go-xoa-du-lieu.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 — erase.test.ts «dấu vết»: phép quét âm vô nghĩa vì client giả không bao giờ giữ tên hay số**
  Người dùng thấy gì: Bài kiểm tra đơn vị về nhật ký sau khi xoá không thể phát hiện việc ghi tên hay số cũ vào nhật ký.
  Căn cứ: Bài kiểm tra ở lớp khác vẫn quét dấu vết; đây chỉ là một lớp bảo vệ yếu, sửa rẻ.
  file: `src/modules/contacts/erase.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 — e2e-db «lịch sử vẫn đúng»: quét số trên trang và câu trả lời không có đối chứng dương cho số**
  Người dùng thấy gì: Bài kiểm tra trình duyệt về việc không còn số sau khi xoá luôn xanh vì trang vốn không hiện đủ số.
  Căn cứ: Chỉ làm bài kiểm tra kém sắc, không có dữ liệu bị lộ; sửa rẻ.
  file: `tests/e2e-db/sua-go-xoa-du-lieu.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 — e2e-db «ai xoá được căn»: các lần từ chối nhận cả 403 lẫn 409, không ghim lý do**
  Người dùng thấy gì: Bài kiểm tra việc từ chối xoá căn chấp nhận cả hai mã lỗi, nên không phân biệt được người không có quyền với căn bị chặn.
  Căn cứ: Người không có quyền vẫn bị từ chối, chỉ là bài kiểm tra chưa phân biệt rõ lý do; ảnh hưởng nhỏ.
  file: `tests/e2e-db/sua-go-xoa-du-lieu.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 — e2e-db «căn đã xoá»: trang Hôm nay («/») chỉ có vế âm, không đối chứng rằng nó từng mang X2**
  Người dùng thấy gì: Bài kiểm tra trang Hôm nay không chứng minh trang đó từng hiện căn trước khi xoá, nên phép kiểm tra sau khi xoá có thể vô nghĩa.
  Căn cứ: Chỉ làm yếu bằng chứng kiểm thử, người dùng chưa thấy căn đã xoá lộ ra; sửa rẻ.
  file: `tests/e2e-db/sua-go-xoa-du-lieu.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 — e2e mẫu: ListAgent và BuyerAgent «không có mục xoá» có thể xanh mà không mở menu nào**
  Người dùng thấy gì: Bài kiểm tra việc ẩn mục xoá với Đầu chủ và Đầu khách có thể xanh mà thực tế chưa mở menu nào để xem.
  Căn cứ: Là điểm yếu của bài kiểm tra, quyền thật được chặn ở lớp API và dữ liệu; sửa rẻ.
  file: `tests/e2e/sua-go-xoa-du-lieu.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 1 — đo nguồn khai chữ thay vì đầu ra: grep contacts-words.ts và page.tsx để kết luận mục được vẽ**
  Người dùng thấy gì: Bài kiểm tra kiểm chuỗi trong mã nguồn thay vì xem trang thật, nên có thể đỏ oan khi đổi cách viết hoặc xanh oan khi trang không dùng chuỗi đó.
  Căn cứ: Không ảnh hưởng người dùng và các bài trình duyệt khác đã kiểm mục hiển thị; chi phí sửa lớn hơn lợi ích.
  file: `src/modules/contacts/ui/erase-item.test.tsx`
  severity: low
  Đề xuất: wont-fix

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
