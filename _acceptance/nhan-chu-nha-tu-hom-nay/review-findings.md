# Review findings: nhan-chu-nha-tu-hom-nay (round 2)

## Trong hợp đồng

Không có finding nào map được vào AC ở round này.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Hình dạng 4 (assertion âm-tính-một-mình): ma trận E8 gộp mã trả lời vào điều kiện, nên vai «không thấy» vẫn xanh khi cửa hỏng**
  Người dùng thấy gì: Người dùng hiện chưa gặp gì khác. Nhưng nếu sau này một màn bị lỗi với người không được xem, thay vì từ chối đúng cách, bài kiểm trên trình duyệt sẽ không báo.
  Căn cứ: Không có dấu hiệu lộ hay mất dữ liệu, và hai cửa của Hôm nay đã có một lớp kiểm khác giữ, nên ghi lại thành hạn chế đã biết và siết sau với chi phí thấp.
  file: `tests/e2e-db/nhan-chu-nha-dung-nguoi.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm-tính-một-mình): ca «a refusal that is not about a question … stops the undo» xanh với mọi loại từ chối, kể cả từ chối vì câu hỏi**
  Người dùng thấy gì: Người dùng không gặp gì. Có một bài kiểm mang tên hứa nhiều hơn điều nó đo, còn hành vi thật đã được một bài kiểm khác giữ.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu và không hở phần kiểm nào, nên không đáng mở thêm việc.
  file: `src/modules/listings/create.test.ts`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 2 (fixture viết tay, không rút từ writer): «nobody is told its code» chỉ đúng vì câu hỏi mẫu không mang mã căn**
  Người dùng thấy gì: Căn đã xoá khỏi kho thì mã căn vẫn còn đọc được trong chữ của câu hỏi đã gửi, với những người vốn được đọc cuộc trò chuyện ấy. Bài kiểm nói «không ai được biết mã» là nói rộng hơn sự thật.
  Căn cứ: Không lộ thêm gì cho ai và không mất dữ liệu, vì đó là chữ của một tin đã gửi cho chủ nhà; chỉ cần ghi rõ phạm vi của lời hứa.
  file: `tests/db/nhan-chu-nha-cua.db.test.ts`
  severity: low
  Đề xuất: known-limits

- **Luật mới «ai được nhắn trước» có trong mã nhưng không có trong ontology/ (r1 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng không thấy gì khác. Người hay tác tử làm việc sau này tra mô hình nghiệp vụ sẽ không thấy luật ai được nhắn trước cho chủ nhà, và có thể làm sai luật ấy ở hàng sau.
  Căn cứ: Không lộ hay mất dữ liệu và luật đã được ghi ở trang quyết định; bổ sung sau thì rẻ, nhưng cần ghi lại để khỏi quên vì đây là luật về việc chủ động nhắn ra ngoài.
  file: `ontology/entities/ConversationEntry.yaml`
  severity: medium
  Đề xuất: known-limits

- **Hai khối JSDoc chồng nhau trên InboxFeed.write, khối đầu là bản cũ còn sót (r1 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng không gặp gì. Chỉ người sửa mã sau này có thể không thấy một lời dặn về việc một lần bấm chỉ ra một tin.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu, không đáng mở riêng một việc.
  file: `src/modules/messaging/ui/inbox/use-inbox.ts`
  severity: low
  Đề xuất: wont-fix

- **Undoing an import fails entirely once an owner was asked about one of its untouched units (r1)**
  Người dùng thấy gì: Sau khi đã hỏi chủ nhà về dù chỉ một căn vừa nhập từ tệp, bấm hoàn tác lần nhập ấy sẽ hỏng cả lần và không nói lý do.
  Căn cứ: Hậu quả nặng: cả lô nhập sai không gỡ được và tải lại hay thử lại không giúp, nên đáng làm thành một việc riêng có phép đo, trong đó quyết căn đã hỏi thì giữ hay gỡ.
  file: `db/migrations/078_tin_hoi_ve_can.sql`
  severity: high
  Đề xuất: new-contract

- **Assertion âm-tính-một-mình: sau khi xoá dữ liệu cá nhân, câu trả lời của cửa Hôm nay chỉ được kiểm «không chứa», không ghim mã trả lời (r1 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng chưa gặp lỗi nào được chỉ ra. Nếu sau này việc đọc ở Hôm nay bị hỏng ngay sau khi xoá dữ liệu chủ nhà, bài kiểm này vẫn báo đạt.
  Căn cứ: Việc xoá còn được đo một phần ở chỗ khác và trên màn hình, nhưng vì đụng dữ liệu cá nhân nên cần ghi lại để siết sau.
  file: `tests/e2e-db/nhan-chu-nha-noi-bo.ts`
  severity: medium
  Đề xuất: known-limits

- **Assertion âm-tính-một-mình: cửa `talks` của sàn khác chỉ được kiểm «không chứa id», không ghim mã trả lời (r1 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng không gặp lỗi nào được chỉ ra. Một trong các bài kiểm về sàn khác có thể báo đạt cả khi chỗ được thử đang hỏng.
  Căn cứ: Cả hai chiều của chỗ này đã được đo ở các bài khác, nên không mở việc riêng.
  file: `tests/e2e-db/nhan-chu-nha-dung-nguoi.ts`
  severity: low
  Đề xuất: wont-fix

- **Assertion âm-tính-một-mình: «người không giữ căn không thấy việc kế» vẫn xanh khi cửa next-tasks hỏng (r1 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng không gặp lỗi nào được chỉ ra. Bài kiểm trên trình duyệt có thể không phát hiện nếu phần việc kế bị hỏng đối với người không giữ căn.
  Căn cứ: Một bài kiểm khác đã ghim đúng câu trả lời cho các vai này, nên không mở việc riêng.
  file: `tests/e2e-db/nhan-chu-nha-viec-ke.ts`
  severity: low
  Đề xuất: wont-fix

- **Assertion âm-tính-một-mình: phép đo xoá chủ nhà ở tầng cửa bỏ qua kết quả mở ngăn và không có đối chứng trước khi xoá (r1 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng chưa gặp lỗi nào được chỉ ra. Bài kiểm xoá dữ liệu chủ nhà chưa phân biệt được đã xoá thật với chưa từng hiện ra.
  Căn cứ: Không có dấu hiệu lộ dữ liệu, nhưng đây là phép đo về xoá dữ liệu cá nhân nên cần ghi lại để siết sau.
  file: `tests/db/nhan-chu-nha-cua.db.test.ts`
  severity: low
  Đề xuất: known-limits

## Chi tiết từng mục (dòng, nguồn)

Mục 1 — tests/e2e-db/nhan-chu-nha-dung-nguoi.ts:62 — severity low — source: measurement. Dòng 58: `expect(talk.status === 200 && talk.text.includes(QUESTION)).toBe(reads)`. Dòng 62: `expect(all.ok() && (await all.text()).includes(a.listing)).toBe(marks)`. Dòng 66: `expect(view.ok()).toBe(opens)`. Với các hàng có reads/marks/drawer = false (Đầu chủ khác, người được giao, Trưởng nhóm, Quản trị sàn, Đầu khách, sàn khác), một câu trả lời 500 hay 400 cho đúng vai ấy cũng ra false, nên ô vẫn xanh và không thông điệp nào nói cửa đã hỏng. Đối chứng dương chỉ có ở vai khác (người giữ căn), không có ở chính vai bị kiểm. Vòng này đã ghim `status()` ở vòng lặp ASKS và cửa talks của cảnh thứ hai cùng tệp (dòng 119, 129) và ở nhan-chu-nha-viec-ke.ts, nhưng ba dòng cùng lỗi trong bảng này còn nguyên. Giảm nhẹ: tests/db/nhan-chu-nha-cua.db.test.ts («only the keeper of the unit reads it on Today…») đã ghim 200/404 cho hai cửa của Hôm nay, ở mức hàm xử lý; ở mức trình duyệt với bảng quyền thật thì chưa ghim. Phân loại: finding không chỉ ra hành vi nào của sản phẩm làm AC-8 thất bại.

Mục 2 — src/modules/listings/create.test.ts:125 — severity low — source: measurement. Client giả ném `{ code: "23503", constraint: "another_table_listing" }` ngay khi văn bản bắt đầu bằng `do `, rồi bài chỉ kiểm `rejects.toBe(refused)`. `removeImportListings` trong create.ts không có try/catch nào quanh `c.query(REMOVE_UNTOUCHED)`; việc phân biệt khoá trỏ tới căn với khoá khác nằm trọn trong khối plpgsql, mà client giả không chạy khối ấy. Vì vậy đổi constraint thành `conversation_entries_listing` (đúng loại phải được bỏ qua) bài vẫn xanh, và bỏ hẳn điều kiện `pg_constraint` trong SQL bài cũng vẫn xanh. Bài mang tên một phép phân biệt nhưng không có ca đối chứng và không đo phép ấy. Phép đo thật nằm ở tests/db/nhan-chu-nha-cua.db.test.ts («a refusal behind a unit, of something that does not point at it, stops the undo»), nên đây là một ca rỗng chứ không phải lỗ hổng phủ.

Mục 3 — tests/db/nhan-chu-nha-cua.db.test.ts:405 — severity low — source: measurement. Ca ở dòng 382 kiểm `expect(d.said()).not.toContain(codeOf(listing))`, trong đó `d.said()` gồm cả chữ của tin. Chữ ấy là hằng viết tay ở dòng 71, `QUESTION = "Căn này mình còn bán không ạ?"`, không có mã căn. Bên viết thật là `askSentence` trong src/modules/workspace/ask-sentences.ts, luôn ghép `${label("Unit")} ${unitCode} mình …` vào câu điền sẵn. Với câu do sản phẩm sinh ra, cửa đọc cuộc trò chuyện vẫn trả mã căn trong chữ của tin cho cả LA và TL, nên lời hứa ghi trong tên bài không đúng với dữ liệu thật; bài xanh nhờ fixture. Điều bài thật sự giữ được hẹp hơn: trường `ask` không mang `unitCode` khi căn đã xoá. Đây không phải lộ dữ liệu mới, vì người đọc vốn được đọc tin ấy.

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
