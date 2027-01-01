# Review findings: chep-1-o-gui-khach (round 2)

## Trong hợp đồng

Không có phát hiện nào.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Ca «thêm căn, phòng ngủ» trên Postgres không bắt được số bị lọt: dùng PHONE + 1 nhưng reaches() chỉ tìm PHONE**
  Người dùng thấy gì: Hôm nay người dùng không bị gì: chưa thấy số nào lọt ra. Nhưng ở trường hợp số phòng ngủ gõ lúc thêm căn, bài kiểm sẽ không báo nếu sau này con số ấy lọt vào chữ gửi khách.
  Căn cứ: Đây là lỗ hở của phép đo chứ chưa phải lộ số, hai đường nhập khác vẫn có bài canh, nên ghi lại và ship được; nếu người ký muốn đủ mọi trường hợp như đã hứa thì sửa bài kiểm cũng rẻ.
  file: `tests/db/chep-1.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Email viết bằng chữ toàn góc nay đã bị chặn, nhưng hợp đồng vẫn khai là ngoài phạm vi và danh sách giới hạn trong bài thiếu cách này**
  Người dùng thấy gì: Email viết bằng chữ bề ngang rộng nay đã bị giữ lại, không ra tới khách, trong khi bản cam kết người ký đọc vẫn ghi là cách viết này còn ra.
  Căn cứ: Lệch theo hướng an toàn hơn, không lộ dữ liệu nào, chỉ là lời khai trong cam kết chưa khớp và sửa câu chữ sau rất rẻ.
  file: `src/modules/sharing/contact-check.ts`
  severity: low
  Đề xuất: known-limits

- **Quyết định 0117 và luật ontology chưa theo kịp cách hỏi luật mới và ngưỡng 6 chữ số**
  Người dùng thấy gì: Người đọc tài liệu nội bộ sẽ tưởng chỉ dãy từ chín chữ số mới bị giữ lại, trong khi dãy từ sáu chữ số đứng sau chữ «tài khoản» hay «TK» cũng làm cả ô bị bỏ; người gửi vẫn được báo ô bị bỏ.
  Căn cứ: Không đổi gì ở cách sản phẩm chạy và không lộ dữ liệu, giới hạn đã được ghi trong cam kết, bổ sung tài liệu sau là rẻ.
  file: `src/modules/sharing/contact-check.ts`
  severity: low
  Đề xuất: known-limits

- **Ca AA-05 (phòng ngủ, đường thêm căn): câu kiểm «số không ra chữ cho khách» luôn xanh vì hàm reaches tìm số khác**
  Người dùng thấy gì: Hôm nay người dùng không bị gì. Nếu sau này số phòng ngủ quá lớn gõ lúc thêm căn lọt vào chữ gửi khách, ca kiểm này sẽ không phát hiện.
  Căn cứ: Chỉ là phép đo yếu ở một trường hợp, các đường sửa căn và nạp tệp vẫn được canh, chưa có dữ liệu nào lộ và sửa sau rẻ.
  file: `tests/db/chep-1.db.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (âm-tính-một-mình): ca «phòng ngủ × thêm căn» dò số 900000012 trong khi giá trị gõ vào là 900000013, nên câu «số không ra chữ» luôn xanh**
  Người dùng thấy gì: Người dùng hiện không gặp gì, nhưng một trong các trường hợp đã hứa đo (phòng ngủ, lúc thêm căn) thực ra chưa được đo đúng con số đã gõ.
  Căn cứ: Không có dấu hiệu lộ số, lớp canh ở đường khác vẫn còn, ghi lại được và sửa bài kiểm sau là rẻ; người ký nên biết lời «đo đủ mọi trường hợp» đang thiếu một ô.
  file: `tests/db/chep-1.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hàm cục bộ `publicUnit` che tên hàm công khai và ghi Map như tác dụng phụ (r1 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng hiện không thấy gì khác. Rủi ro là lần sửa sau có thể vô tình làm mất câu báo ô bị bỏ.
  Căn cứ: Hôm nay không lộ hay mất dữ liệu, chỉ là chỗ dễ sai cho người sửa sau và dọn lại thì rẻ.
  file: `src/modules/sharing/customer-copy.ts`
  severity: low
  Đề xuất: known-limits

- **Trạng thái mới «có ô bị bỏ» chưa khai trong sổ màn inventory và inbox (r1 · tệp đã đổi)**
  Người dùng thấy gì: Người gửi vẫn thấy câu báo bình thường. Chỉ tài liệu thiết kế của hai màn chưa ghi trạng thái này.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu, và bổ sung tài liệu sau rất rẻ.
  file: `design/screens/inventory.yaml`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (âm-tính-một-mình): phép đo AC-5 của trang và của chữ gửi không bắt được con số diện tích bị lọt (r1 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng hiện không bị ảnh hưởng. Nếu sau này con số quá lớn ở diện tích hay phòng ngủ lọt vào dữ liệu của phần gửi khách, một trong các bài kiểm sẽ không báo.
  Căn cứ: Hôm nay chưa lộ gì và vẫn còn bài kiểm khác giữ luật chặn, nhưng đây là chỗ hở trong phép đo về số lọt ra khách và siết lại thì rẻ.
  file: `tests/chep-1-bao-nguoi-gui.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm-tính-một-mình): ca «Chép tất cả» vẫn xanh khi chữ chép không có căn nào (r1 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng hiện không bị ảnh hưởng. Nếu sau này «Chép tất cả» chép ra chữ thiếu hết các căn, ca kiểm này sẽ không phát hiện.
  Căn cứ: Không lộ dữ liệu, người gửi dễ thấy ngay khi dán chữ, và thêm câu kiểm sau rất rẻ.
  file: `tests/chep-1-bao-nguoi-gui.test.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (âm-tính-một-mình): ca «giá trị lấy từ danh mục cũng bị xét» xanh cả khi danh mục không hề được đọc (r1 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng hiện không bị ảnh hưởng. Phép kiểm cho số lấy từ danh mục chưa chứng minh được rằng danh mục thật sự được đọc và xét.
  Căn cứ: Chưa thấy lộ hay mất dữ liệu, chỉ là phép đo yếu và bổ sung sau rất rẻ.
  file: `tests/chep-1-chan-o.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp nhưng chỉ có điểm-case): E1 hứa bốn ô × bốn đường vào, bài trên Postgres chỉ có 8 ô rời (r1 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng hiện không bị ảnh hưởng. Một số cách nhập, nhất là diện tích và phòng ngủ khi nạp tệp, chưa được kiểm từ đầu đến cuối.
  Căn cứ: Chưa thấy số nào lọt và việc chặn nằm ở chỗ dựng chữ chung, nhưng lời hứa quét đủ chưa được đo hết; người ký nên biết khi nhận.
  file: `tests/db/chep-1.db.test.ts`
  severity: medium
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
