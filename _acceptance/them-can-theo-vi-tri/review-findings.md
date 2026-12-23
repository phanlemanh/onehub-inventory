# Review findings — them-can-theo-vi-tri, round 1

## Trong hợp đồng

- **Nhánh tra bằng mã trong withProject không kiểm vị trí, nên lần chào có thể rơi vào căn danh mục khác vị trí trên màn** — `src/modules/listings/add-listing.ts:262` · medium · AC: AC-5
  Quyết định 0095 ghi: «Một mã đang thuộc căn đứng ở chỗ khác thì bị từ chối: lần chào không bao giờ rơi vào căn khác với vị trí trên màn». Chú thích ở dòng 257 nói cùng luật ấy. Mã chỉ áp luật này (`standsElsewhere`) cho căn chờ.  Khi `unitsAtPlace` không ra căn nào, `withProject` đi tiếp tới `resolveUnitCode(c, unit.code, { project })` và nhận thẳng căn danh mục tìm được, không so với `buildingText`/`unitText` đã gõ. `resolveUnitCode` tra mã riêng của sàn (`company_catalog_aliases`) và mã gốc trước, nên một mã có thể chỉ tới căn đứng ở toà hay số khác.  Đường hỏng, suy từ mã, chưa chạy thử: sàn đã đặt mã riêng «S1.05-0999» cho căn danh mục S1.06-1260 cùng dự án. 1. Người dùng chỉ vị trí toà S1.05, căn 0999. Danh mục không có vị trí này, dòng vị trí hiện «Căn chờ khớp». 2. `savedCode` ghép ra mã «S1.05-0999». 3. Cửa trả 201 và ghi lần chào lên S1.06-1260, không báo gì.  Thân gọi thẳng API có `code` và `buildingText`/`unitText` lệch nhau cũng đi đường này. Bài «a code that already names a unit somewhere else is refused» chỉ thử với căn chờ («Căn góc»), nên không bắt được. Khi sửa cần chừa các mã trọn của căn không dãy và các cách viết mà bộ đọc mã hiểu là cùng một căn.
- **Gõ mã vào ô «Tìm» khi ba ô vị trí đang mở và còn trống: lưu bỏ qua bước tra vị trí, sinh căn chờ trùng** — `src/modules/listings/ui/record-parts/draft-submit.ts:61` · high · AC: AC-5
  `placeTyped` (draft-rules.ts:190-194) lấy toà và số căn từ `code` khi cả hai ô trống. Vì vậy `checkPlace` cho qua và dòng vị trí hiện đủ «dự án › LK1 › 5». Nhưng `submitDraft` gọi `checkDraft({...s, code})` với `buildingText` và `unitText` thô còn rỗng, nên `requestOf` chỉ gửi `{code, project}`. Ở cửa, `withProject` (add-listing.ts:243) chỉ gọi `unitsAtPlace` khi có `unit.unitText`, nên bước chống trùng của AC-5 và ADR 0095 bị bỏ qua.  Cách tái hiện: chọn một dòng dự án trong gợi ý (`openPlace` đặt `code` rỗng, hai ô rỗng, `manual` bật), rồi gõ «LK1-5» vào ô «Tìm» và lưu. Đã chạy thật `openPlace` → `typeCode` → `requestOf`: thân gửi là `{"unit":{"code":"LK1-5","project":{"subdivisionKey":"p1"}}}`, trong khi `placeTyped` trả `{building:"LK1",unit:"5"}`. «S1.05-1260» cũng ra thân gửi thiếu toà và số căn như vậy.  Hậu quả (đọc từ mã cửa, chưa chạy trên cơ sở dữ liệu): nếu danh mục có LK1 căn «05», `resolveUnitCode` so nguyên chữ «5» nên không khớp, và cửa tạo một căn chờ thứ hai cho cùng vị trí. Nếu sàn đã có căn chờ «Căn góc» ở S1.05/1502, gõ «S1.05-1502» cũng sinh căn chờ thứ hai. Khi căn cũ đang có tin mở, lần chào thứ hai vẫn được ghi, trái AC-7. Căn mới cũng không mang `building_text` và `unit_text`.  Các bài hiện có chỉ điền thẳng hai ô hoặc gọi cửa với `unitText`, nên không thấy ca này. Hướng sửa: gửi toà và số căn từ `placeTyped(s)` khi `manual` và chưa chọn căn, vẫn giữ ngoại lệ `isWholeCode`.
- **Dòng thêm của Bảng hàng: bấm «Thử lại» thì danh sách đóng, kết quả tìm lại không hiện ra** — `src/modules/listings/ui/add-row.tsx:268` · medium · AC: AC-10
  Khi bấm một dòng gợi ý, Base UI Autocomplete gọi `onOpenChange(false, reason: "item-press")`. Thay đổi này thêm `useListOpen().again()` trong draft-asked.ts để giữ danh sách mở khi bấm «Thử lại», và đã dùng nó cho ô tìm của bản nháp cùng các ô vị trí. Dòng thêm thì không: `pick` chỉ `return retry()`, còn `onOpenChange` ở dòng 306-309 luôn `setOpen(next)`.  Tình huống: tìm hỏng, người dùng bấm «Thử lại», `open` thành false. Câu trả lời về đúng nhưng `open && (...)` vẫn false nên không có gợi ý hay thông báo nào. Người dùng phải gõ thêm chữ mới thấy kết quả.  Hành vi này có từ trước, nhưng AC-10 đòi «Thử lại» chạy được và ô tìm là ô chung của ba chỗ thêm căn. Bài «AC-10 · «Thử lại» answers in the open list» chỉ dựng bản nháp nên không phủ dòng thêm. Kết luận từ đọc mã của kho và của Base UI, chưa chạy trên trình duyệt.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Cửa thêm không thấy căn danh mục không có toà (DT-9) khi tra vị trí, nên sinh căn chờ trùng và lọt luật một tin mở**
  Người dùng thấy gì: Với căn không có toà hay dãy đã nằm trong danh mục, Đầu chủ chỉ vị trí bằng số căn sẽ không thấy căn ấy và tạo thêm một căn chờ trùng. Một căn khi đó có thể có hai lần chào đang mở.
  Căn cứ: Hậu quả nặng vì dữ liệu bị trùng và người dùng khó tự gỡ, nhưng loại căn này đã được hợp đồng để ngoài phạm vi và nên làm thành việc riêng trước khi nạp các căn không dãy.
  file: `src/modules/listings/unit-place-read.ts`
  severity: medium
  Đề xuất: new-contract

- **Hình dạng 4 (âm tính một mình): kiểm «Quản trị sàn không có lối Gắn sang căn khác» khi menu chưa hề mở**
  Người dùng thấy gì: Chưa có phép kiểm thật rằng người không có quyền không thấy lối gắn sang căn khác và báo sai thông tin. Nếu sau này các lối ấy lộ ra cho họ, bài kiểm vẫn báo đạt.
  Căn cứ: Người dùng hiện chưa được chứng minh là gặp lỗi nào, nhưng phần phân quyền đang thiếu lưới đỡ và bổ sung thì rẻ.
  file: `tests/e2e-db/them-can-theo-vi-tri.spec.ts`
  severity: high
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình): ca «mã riêng của sàn» trong bài cách ly hai sàn không thể đỏ**
  Người dùng thấy gì: Phép kiểm rằng sàn này không dùng được mã riêng của sàn kia hiện không phát hiện được gì. Nếu việc cách ly bị hỏng sau này, sẽ không có cảnh báo.
  Căn cứ: Chưa thấy dữ liệu nào bị lộ, nhưng cách ly giữa các sàn là luật sản phẩm nên đáng được làm thành một việc riêng thay vì bỏ qua.
  file: `tests/db/them-can-theo-vi-tri.db.test.ts`
  severity: high
  Đề xuất: new-contract

- **Hình dạng 4 (âm tính một mình): bảng 29 trạng thái E8 không kiểm trạng thái đã đạt; hai trạng thái lỗi không hề hiện câu lỗi**
  Người dùng thấy gì: Hai câu báo lỗi khi thêm căn chưa thực sự được quét chữ cũ «mã căn». Nếu chữ ấy quay lại ở đó, người dùng sẽ thấy mà bài kiểm không báo.
  Căn cứ: Hậu quả chỉ là câu chữ gây nhầm, không mất hay lộ dữ liệu.
  file: `tests/them-can-theo-vi-tri-man.test.tsx`
  severity: high
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): «mọi mã của bảng mã them-can» thiếu ca nhiều căn và ca căn có tin mở**
  Người dùng thấy gì: Phép so kết quả tìm bằng mã với trước đây chưa thử ca một mã ra nhiều căn và ca căn đang có tin mở. Sai khác ở hai ca ấy chỉ còn trông vào các bài cũ.
  Căn cứ: Các bài kiểm cũ vẫn chạy những ca này nên rủi ro với người dùng thấp.
  file: `tests/db/them-can-theo-vi-tri.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): hai ô «new unit» của bảng 12 ô dòng vị trí do bài tự dựng PlaceParts**
  Người dùng thấy gì: Với căn mới gõ tay, phép kiểm dòng vị trí không đi qua đúng những gì người dùng gõ. Nếu dòng ấy hiện thiếu toà hay số căn, hai ca này không báo.
  Căn cứ: Mức nhẹ, chỉ ảnh hưởng dòng hiển thị, người dùng nhìn thấy và sửa được ngay trên bản nháp.
  file: `tests/them-can-theo-vi-tri.test.tsx`
  severity: low
  Đề xuất: wont-fix

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
