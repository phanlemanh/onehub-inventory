## Trong hợp đồng

- **History stays on «Đang tải…» forever after going offline then back online** — `src/modules/listings/ui/record-parts/history.tsx:159` · medium · AC: AC-9
  `useHistory` starts in state `loading`. If the device is offline when the record mounts, the effect returns early without fetching (`if (!reads || offlineNow()) return;`), and the hook shows offline only through the render-time check at line 181 (`if (reads && offlineNow()) return [{ state: "offline" }, retry];`). The effect's dependencies are `[listingId, tick, again, reads]` and do not include the network state, and no `online` listener exists. So when the network comes back and the record renders again for any other reason, the hook returns the stored `{ state: "loading" }` with no request in flight. After 1 s the region shows «Đang tải lịch sử…» and never leaves it. The loading state has no «Thử lại» button, so the person cannot recover except by saving something (which changes `tick`) or reopening the record. This is the hidden-fallback failure AC-9 asks to avoid: none of the four states (loading, offline, failed with retry, ready) is reached correctly. Fix: when the effect skips because the device is offline, store `{ state: "offline" }`; or add an online listener or online state to the dependencies so the read runs again.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **A listing added by hand that takes an earlier listing's details gets no «Tạo lần chào» event**
  Người dùng thấy gì: Khi người dùng thêm tay một lần chào và chọn lấy lại thông tin từ lần chào cũ đã đóng, lịch sử của lần chào mới không có dòng «Tạo lần chào». Hồ sơ còn báo sai rằng việc trước ngày đó chưa được ghi.
  Căn cứ: Chỉ sai ở một đường thêm tay hẹp, không mất dữ liệu của ai, nhưng dòng báo sai dễ gây hiểu lầm; việc này thuộc hàng thêm căn tay nên nên làm trong hàng đó.
  file: `src/modules/listings/create.ts`
  severity: medium
  Đề xuất: new-contract

- **The five event-kind titles are typed into src/ instead of coming from ontology/labels.yaml**
  Người dùng thấy gì: Năm tên việc trong lịch sử (Tạo lần chào, Đổi giá...) đang viết cứng nên một sàn không tự đổi tên các việc này được như các chữ khác của sản phẩm.
  Căn cứ: Người dùng vẫn thấy đúng chữ và không mất dữ liệu; chỉ hạn chế việc đổi tên theo sàn, sửa sau vẫn rẻ và không gấp.
  file: `src/modules/listings/ui/history-copy.ts`
  severity: medium
  Đề xuất: known-limits

- **ListingEvent is not listed under the listings module's `owns` in architecture/modules.yaml**
  Người dùng thấy gì: Người dùng không thấy gì khác; chỉ là sổ ghi nhóm mã nguồn nào giữ khái niệm lịch sử chưa được cập nhật.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu, chỉ là hồ sơ nội bộ lệch; sửa lúc nào cũng rẻ.
  file: `architecture/modules.yaml`
  severity: low
  Đề xuất: known-limits

- **An inserted JSDoc block leaves RECORD_LABELS' doc comment stranded**
  Người dùng thấy gì: Người dùng không thấy khác biệt nào; chỉ một dòng chú thích trong mã nằm sai chỗ.
  Căn cứ: Không có hậu quả nào với người dùng hay dữ liệu, nên không đáng mở thêm việc.
  file: `src/app/(app)/inventory/page.tsx`
  severity: low
  Đề xuất: wont-fix

- **A listing added from a closed listing (row 12 reuse) gets no «Tạo lần chào» event**
  Người dùng thấy gì: Một lần chào thêm tay có chọn lấy lại từ lần chào cũ bắt đầu lịch sử mà không có dòng «Tạo lần chào», và hồ sơ báo sai là việc trước ngày đó chưa được ghi.
  Căn cứ: Chỉ gặp ở đường thêm tay có lấy lại, không mất dữ liệu nhưng lịch sử thiếu và có dòng báo sai; nên sửa trong hàng thêm căn tay vì sửa rẻ.
  file: `src/modules/listings/create.ts`
  severity: high
  Đề xuất: new-contract

- **Shape 2 (hand-written break): the DB test pha-thu-khong-ep-rls runs a different break from the break file it is named after**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng ngay; bài thử cách ly giữa các sàn đo một lỗi mạnh hơn lỗi mà tên bài nói, nên có thể bỏ sót một kiểu hỏng nhẹ hơn.
  Căn cứ: Chỉ làm bài kiểm tra kém chặt, sản phẩm vẫn chạy đúng; một bộ kiểm khác đã đo lỗi thật nên rủi ro thấp.
  file: `tests/db/lich-su-cua-can.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 5 (claims a class, checks only some cases): mot-cho-ten-viec checks 4 of the 5 event names, and only in double quotes**
  Người dùng thấy gì: Người dùng chưa thấy lỗi; bài kiểm tra chỉ canh bốn trong năm loại việc nên sau này có thể lọt một chỗ định nghĩa trùng loại «Tạo lần chào».
  Căn cứ: Không có hậu quả hiện tại, chỉ là lưới an toàn thưa; bổ sung sau rẻ.
  file: `src/modules/listings/events.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 4 (negative assertion with no positive control): phap-ly-co-ten-khong-ra checks the read with not.toContain only and never checks its status or content**
  Người dùng thấy gì: Người dùng chưa gặp vấn đề; bài kiểm tra không chứng minh được lịch sử trả về đủ nội dung nên có thể xanh dù lịch sử trống hay lỗi.
  Căn cứ: Không phải lỗi sản phẩm hiện có, chỉ là bài thử lỏng; sửa sau rẻ.
  file: `tests/db/lich-su-cua-can.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 1 (measures a stand-in, not the output): bon-trang-thai clicks a button the test made itself, not the record's «Hỏi đầu chủ»**
  Người dùng thấy gì: Người dùng chưa gặp lỗi; bài thử không chứng minh nút «Hỏi đầu chủ» thật vẫn bấm được khi vùng lịch sử đang hiện.
  Căn cứ: Chỉ là bằng chứng kiểm thử yếu, không có triệu chứng thật; kiểm tay hoặc bài trình duyệt bù được.
  file: `src/modules/listings/ui/record-parts/history.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Shape 5 (claims a matrix, checks only some cells): dong-nam-loai pins the role on only 2 of 5 lines**
  Người dùng thấy gì: Người dùng chưa thấy lỗi; bài thử chỉ kiểm vai người làm trên hai trong năm dòng lịch sử.
  Căn cứ: Rủi ro thấp, không mất dữ liệu; thêm kiểm sau rất rẻ.
  file: `src/modules/listings/ui/record-parts/history.test.tsx`
  severity: low
  Đề xuất: known-limits

- **Shape 4 (inequality only, no pinned value): actorOf is checked only with not.toBe**
  Người dùng thấy gì: Người dùng chưa thấy lỗi; bài thử chưa khẳng định chắc vai nào được hiện khi người làm có nhiều vai.
  Căn cứ: Hậu quả rất nhẹ và sửa chỉ là siết một dòng kiểm, không đáng mở việc riêng.
  file: `src/modules/listings/ui/record-parts/history.test.tsx`
  severity: low
  Đề xuất: wont-fix

- **Shape 4 (negative scan with no control): trang-khach-khong-viec scans the sharing source with a regex and expects [], with nothing showing the regex can catch anything**
  Người dùng thấy gì: Người dùng chưa gặp lỗi; bài thử canh trang khách không lộ lịch sử có thể xanh dù quét sai, nên khó chắc là trang khách thật sự sạch.
  Căn cứ: Nếu sai thì lộ nội dung nội bộ cho khách là nặng, nhưng hiện chưa có dấu hiệu lộ; chỉ bài thử cần siết, sửa rẻ.
  file: `tests/db/lich-su-cua-can.db.test.ts`
  severity: low
  Đề xuất: known-limits

- **Shape 1 (reads instructions or source, not output): the 'paid' case of them-can-canh-noi greps the 3c test's source text**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng; bài thử chỉ kiểm chữ trong tệp thử khác chứ chưa chắc ca đó thật sự chạy.
  Căn cứ: Không có hậu quả với người dùng và có bài khác đo hành vi thật, nên chấp nhận và ghi vết.
  file: `tests/them-can-canh-noi.test.ts`
  severity: low
  Đề xuất: wont-fix

- **Shape 4 (negative with no positive control on side B): cach-ly.sql case 36 says «Company B: sees its own event only» but only checks that B sees none of A's**
  Người dùng thấy gì: Người dùng chưa gặp lỗi; bài thử cách ly chưa chứng minh sàn B đọc được việc của chính mình.
  Căn cứ: Chỉ là bài thử thiếu một nửa, không có triệu chứng thật; thêm một dòng kiểm sau là rẻ.
  file: `db/tests/cach-ly.sql`
  severity: low
  Đề xuất: known-limits

## Chưa adversarial-verify (refuter chết)

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
