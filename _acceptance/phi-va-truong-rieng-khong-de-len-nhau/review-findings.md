# Review findings: phi-va-truong-rieng-khong-de-len-nhau (round 1)

## Chi tiết kỹ thuật (tham khảo)

### 1. design/screens/company-layer.yaml:42 (low, nguồn: conventions)

Thay đổi này thêm một trạng thái nhìn thấy được vào màn company-layer: câu báo «người khác vừa sửa» kèm hai nút, ở phần Thuế phí (src/modules/company-config/ui/fee-part.tsx) và ở hộp «Sửa» trường riêng (src/modules/company-config/ui/layer-dialogs.tsx). Danh sách `states:` của màn vẫn chỉ có loading, empty, error, no-results, dang-sua-o, sua-o-loi, chon-nhieu, vua-khop.

Quy ước của kho: design/states.md đòi mỗi vùng dữ liệu khai đủ các trạng thái, trong đó có «Xung đột khi lưu»; .claude/rules/ui.md ghi «Every data region covers design/states.md»; design/screens/contacts.yaml khai `- conflict` cho đúng trạng thái này, và trong company-layer.yaml các hàng trước (VP11-2, NT-G) đều thêm trạng thái mới của mình kèm chú thích.

Hệ quả: sổ màn nói màn này chưa có trạng thái xung đột, trong khi mã đã có. Hợp đồng của hàng (mục Notes) cũng nêu đúng chỗ thiếu trạng thái này là việc hàng phải làm. tools/wiki_lint.py chạy 0 lỗi và không báo chỗ này; chưa chạy make design-assembly.

### 2. src/modules/company-config/ui/conflict-note.tsx:46 (low, nguồn: conventions)

Khối `role="alert"` gồm một câu và hai nút «Giữ bản của tôi» (outline, sm) và «Dùng bản mới» (sm) đã có hai bản: src/modules/contacts/ui/contacts-grid.tsx (khoảng dòng 736-770, data-slot contact-conflict) và src/modules/contacts/ui/owner-part.tsx (khoảng dòng 231-243, data-slot owner-conflict). Thay đổi này viết bản thứ ba trong company-config. Nó cũng chép lại hai chuỗi của CONTACTS_COPY.conflict vào CONFLICT_COPY (src/modules/company-config/ui/copy.ts, dòng 209-211) với chú thích «word for word as on the Contacts screen», nhưng không thấy bài kiểm nào trong diff giữ hai nơi khớp nhau.

Quy ước của kho: .claude/rules/ui.md (thứ tự dùng lại là màn mẫu, rồi `candidate`, rồi khối ReUI, sau cùng mới tự viết); AGENTS.md (tìm bản đã có trước khi viết bản mới). company-config không nên import từ contacts, nên chỗ đúng cho khối dùng chung là src/components/candidate.

Hệ quả đã thấy: các bản đã lệch hành vi. Chỉ bản mới có phần tự cuộn vào tầm nhìn, bỏ qua cú bấm vội trong 600 ms và trả tiêu điểm về nút «Lưu»; hai bản của màn khách không có.

### 3. src/modules/company-config/ui/fee-part.tsx:102 (medium, nguồn: bugs)

Khi người kia đã bỏ khoản `brokerage`, keepMineOver bỏ `code`, nên saveFeeSchedule (fee-store.ts) cấp mã mới dạng `k<n>` cho «Phí môi giới». Máy tính lúc gọi lại nhận ra phí môi giới CHỈ bằng mã DEFAULT_OWN_ITEM.code = 'brokerage'.

Hệ quả, đọc từ mã: calcStart (src/modules/listings/ui/record-parts/call-calc.tsx, dòng 74-77) không tìm thấy khoản này nên rơi về mức mặc định 1%; withBrokerRate (fee-schedule.ts) chỉ map theo mã 'brokerage', nên trả lại danh sách y nguyên mà không báo lỗi.

Kịch bản: Q sửa Phí môi giới thành 2,5%, P bỏ khoản ấy và lưu, Q nhận 409, bấm «Giữ bản của tôi» rồi «Lưu», nhận 200. Từ đó, với mọi môi giới của sàn, ô «Phí môi giới %» hiện 1 trong khi mức đang áp là 2,5%. Sửa ô ấy thành số hợp lệ khác thì Về tay và các dòng phí không đổi, không có câu báo. Không có lối đưa mã 'brokerage' trở lại: gửi mã đó bị từ chối là `unknown-item`.

Mức độ và phạm vi: AC-6 có ghi khoản ấy vào lại «như một khoản thêm mới», và trạng thái này vốn đã tạo được trên main bằng cách bỏ rồi tự thêm lại khoản cùng tên. Hàng này thêm một lối tự động dẫn tới nó qua nút mà người dùng hiểu là giữ nguyên phần của mình. Các ca giu-ban và E7 chỉ kiểm tên và tỷ lệ, không kiểm nơi đọc theo mã. Chưa chạy trên trình duyệt.

### 4. _acceptance/phi-va-truong-rieng-khong-de-len-nhau/rang/chay.sh:17 (medium, nguồn: measurement)

Hình dạng 5 (tuyên quét LỚP, không đếm đủ phần tử). evals.yaml E8 hứa các bộ bài cũ «xanh, đúng số ca như trước hàng» và «số ca giảm ... thì lệnh in tên ca». Lệnh E8 chỉ có hai chốt. (1) `passed` (chay.sh:17) chỉ đòi khớp `Tests +[1-9][0-9]* passed`, nên dòng `Tests  100 passed | 25 skipped (125)` vẫn đạt (đã chạy thử biểu thức này). (2) rang/bai-cu.mjs:47-54 chỉ đọc chữ trong mã nguồn (tên trong `it(`/`test(` và câu `expect(...)`), không đọc ca nào đã chạy. Đã thử trên bản chép ở scratchpad: đổi cả 6 `describe(` của tests/db/thue-phi.db.test.ts thành `describe.skip(` thì bai-cu.mjs vẫn in «830 cases and expectations of 15 files, 0 missing» và vẫn đạt. Khi đó sáu tệp còn lại đủ để `passed` xanh, tức là cả bộ bài Thuế phí cũ tắt mà chốt đếm của E8 không thấy. Phép này cũng không thấy số ca sinh lúc chạy (it.each của du-lieu-thu-buoc lấy từ GUIDE_STEPS). Không chỗ nào so số ca đã chạy với số viết trước. pha-thu.mjs cũng không có chiều đỏ nào cho bai-cu.mjs, dù `expected` của E8 kê chiều đỏ ấy. Ở HEAD hiện tại chưa thấy ca nào bị tắt; đây là lỗ của phép đo, không phải mất ca đã xảy ra.

### 5. tests/db/phi-truong-khong-de.db.test.ts:158 (low, nguồn: measurement)

Hình dạng 2 (fixture viết tay đúng khuôn bên đọc). AC-7 hứa người bấm lại trên màn không bị báo về chính lần lưu của mình. Máy chủ nhận ra lần gửi lại bằng `draftIsCurrent`, vốn so từng khoản theo đúng khuôn thân gửi (có mã hay không, có tên hay không). Ca «bam-lai» của Thuế phí (dòng 294-300) lại gửi thân do hàm `draft()` gõ tay ở dòng 158 dựng, với chú thích «The body the screen sends», cộng `extra()`. Bên ghi thật là `toBody` trong src/modules/company-config/ui/fee-part.tsx, không được xuất ra và không được gọi ở đây. Ca «bam-lai» của danh sách lựa chọn (dòng 433-437) cũng gõ tay `{ options: MORE, seenOptions: LIST }`, dù đầu tệp nói thân của trường «come from the screen's own builders, never typed here» và `fieldEditRequest` đã được import. Bài trình duyệt E7 không có ca bấm lại y nguyên sau khi mất câu trả lời, nên không vòng khép kín nào từ màn tới máy chủ đo lời hứa này: `toBody` đổi khuôn thì ca vẫn xanh. Hiện khuôn gõ tay trùng với `toBody`, nên chưa phải lỗi sản phẩm.

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Trạng thái «conflict» mới của màn company-layer không được khai trong sổ màn**
  Người dùng thấy gì: Người dùng không thấy khác gì: câu báo người khác vừa sửa vẫn hiện. Chỉ sổ mô tả màn hình của đội làm còn thiếu trạng thái này, nên người làm sau có thể tưởng màn chưa có nó.
  Căn cứ: Không ảnh hưởng người dùng, không mất hay lộ dữ liệu, và bổ sung sau rất rẻ.
  file: `design/screens/company-layer.yaml`
  severity: low
  Đề xuất: known-limits

- **ConflictNote là bản viết tay thứ ba của cùng một khối câu báo xung đột, chữ hai nút cũng bị chép lại**
  Người dùng thấy gì: Câu báo người khác vừa sửa ở màn Tuỳ chỉnh sàn và ở màn khách được làm riêng, nên cách nó cư xử không hoàn toàn giống nhau, ví dụ chỉ ở Tuỳ chỉnh sàn nó mới tự cuộn vào tầm nhìn. Sau này đổi chữ hay cách chạy ở một nơi thì nơi kia có thể lệch.
  Căn cứ: Hậu quả nhẹ, không mất dữ liệu; gom về một chỗ đụng cả màn khách nên nên làm thành việc dọn riêng khi cần.
  file: `src/modules/company-config/ui/conflict-note.tsx`
  severity: low
  Đề xuất: known-limits

- **«Giữ bản của tôi» đưa Phí môi giới vào lại dưới mã mới, làm ô «Phí môi giới %» của máy tính lúc gọi sai số và gõ không có tác dụng, không báo gì**
  Người dùng thấy gì: Nếu một quản trị bỏ Phí môi giới còn người kia bấm «Giữ bản của tôi» rồi lưu, máy tính lúc gọi của mọi môi giới trong sàn hiện 1% dù mức đang áp khác, và sửa ô ấy không làm đổi số tiền. Không có câu báo nào.
  Căn cứ: Hiếm gặp nhưng hậu quả nặng vì môi giới có thể đọc sai số cho khách, tải lại trang không hết, và việc chữa chạm tới cách nhận ra Phí môi giới ở màn khác nên đáng một việc riêng.
  file: `src/modules/company-config/ui/fee-part.tsx`
  severity: medium
  Đề xuất: new-contract

- **Hình dạng 5 (tuyên quét LỚP, không đếm đủ phần tử): E8 hứa «đúng số ca như trước hàng» nhưng không phép nào đếm số ca đã chạy**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng ngay. Phép kiểm các bài cũ có thể vẫn báo đạt dù một phần bài đã bị tắt không chạy, nên lỗi ở phần đó có thể lọt qua mà không ai biết.
  Căn cứ: Hiện chưa mất bài nào và không đụng dữ liệu người dùng; đây là điểm yếu của cách đo, ghi lại để người ký biết độ chắc của kết quả.
  file: `_acceptance/phi-va-truong-rieng-khong-de-len-nhau/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): ca «bam-lai» gửi thân gõ tay, không rút từ hàm dựng gói của màn**
  Người dùng thấy gì: Hôm nay bấm «Lưu» lại sau khi mất mạng vẫn đúng. Nếu sau này màn đổi cách gửi, người dùng có thể bị báo «người khác vừa sửa» về chính lần lưu của mình mà bài kiểm không phát hiện.
  Căn cứ: Chưa phải lỗi sản phẩm, không mất dữ liệu, và người dùng gỡ được bằng cách chọn một trong hai nút.
  file: `tests/db/phi-truong-khong-de.db.test.ts`
  severity: low
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 2/5 lỗi rơi vào file không bộ đo nào phủ (design/screens/company-layer.yaml, _acceptance/phi-va-truong-rieng-khong-de-len-nhau/rang/chay.sh) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
