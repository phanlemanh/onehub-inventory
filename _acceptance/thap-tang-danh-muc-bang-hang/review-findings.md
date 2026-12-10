# Review findings: thap-tang-danh-muc-bang-hang (round 2)

## Trong hợp đồng

(không có finding)

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

(không có muc moi trong round nay; cac muc tu round truoc do may tu chen)

- **New business rule (PropertyType derived from PropertySubType) added to code without an ontology entry (r1)**
  Người dùng thấy gì: Quy tắc suy ra loại bất động sản từ loại căn chưa được ghi vào mô hình nghiệp vụ. Người dùng không thấy khác biệt, nhưng người sau có thể không biết quy tắc này tồn tại.
  Căn cứ: Không làm sai dữ liệu hay màn hình nào của người dùng, chỉ thiếu ghi chép nên sửa sau rất rẻ.
  file: `src/modules/catalog/catalog-source.ts`
  severity: medium
  Đề xuất: known-limits

- **Pre-insert validation misses in-file and catalog uniqueness collisions, so the refusal does not name the broken item (r1)**
  Người dùng thấy gì: Nếu tệp danh mục có hai căn trùng số trong cùng toà hoặc hai căn trùng mã gốc, lệnh nạp vẫn từ chối và không ghi gì, nhưng chỉ báo lỗi cơ sở dữ liệu chung chung thay vì chỉ rõ mục nào sai.
  Căn cứ: Dữ liệu vẫn an toàn vì không có gì được ghi; chủ kho chỉ mất thêm công tìm mục lỗi, và lệnh chạy bằng tay nên thử lại được.
  file: `src/modules/catalog/catalog-source.ts`
  severity: medium
  Đề xuất: known-limits

- **Existing-row conflict check runs outside the transaction, so a concurrent insert is silently skipped instead of refused (r1)**
  Người dùng thấy gì: Nếu hai lần nạp chạy cùng lúc trên cùng một khoá, một mục có thể bị bỏ qua mà không báo lỗi. Điều này gần như không xảy ra vì chỉ chủ kho chạy lệnh bằng tay.
  Căn cứ: Khả năng xảy ra rất thấp, không làm mất dữ liệu, chạy lại là thấy ngay, còn sửa thì tốn công hơn hậu quả.
  file: `src/modules/catalog/load-source.ts`
  severity: low
  Đề xuất: wont-fix

- **The v1 contract is copied by hand into zod, and no test ties the copy to docs/contracts/catalog-source/v1.schema.json (r1)**
  Người dùng thấy gì: Bộ đọc tệp và bản mô tả khuôn tệp được chép tay riêng, nên về sau có thể lệch nhau mà không ai biết. Hiện tại người dùng chưa gặp sai gì.
  Căn cứ: Chỉ là rủi ro trôi lệch về sau, chưa gây hại cho người dùng, và thêm một phép đối chiếu sau này rất rẻ.
  file: `src/modules/catalog/catalog-source.ts`
  severity: low
  Đề xuất: known-limits

- **Alias marked retired is dropped without a word, which breaks the 'refuse anything not active' rule (r1)**
  Người dùng thấy gì: Một mã gốc đã đánh dấu ngừng dùng trong tệp sẽ lặng lẽ bị bỏ qua, nên số mã gốc nạp vào ít hơn mà lệnh không báo gì.
  Căn cứ: Chỉ làm số mã gốc ít đi chứ không ghi sai dữ liệu, chủ kho thấy qua số đếm in ra, và tệp thật hiếm khi chứa mã đã ngừng.
  file: `src/modules/catalog/catalog-source.ts`
  severity: medium
  Đề xuất: known-limits

- **No test reaches the transaction and rollback path; the E2 red log only goes red because it also removed checkBatch (r1)**
  Người dùng thấy gì: Không có bài kiểm tra nào chứng minh việc nạp được hoàn tác khi lỗi xảy ra giữa chừng. Người dùng không thấy lỗi nào, nhưng sau này ai đó xoá cơ chế hoàn tác thì bài kiểm tra vẫn xanh.
  Căn cứ: Hành vi hiện tại đúng, chỉ thiếu lưới bảo vệ về sau, nên thêm bài kiểm tra sau cũng rẻ và không mất dữ liệu.
  file: `tests/db/thap-tang-danh-muc-bang-hang.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (assert chuỗi có mặt thay cho quan hệ): mã gốc chỉ được đo bằng số đếm, tiền tố và một giá trị, không đo nó trỏ vào căn nào (r1)**
  Người dùng thấy gì: Bài kiểm tra mã gốc chỉ đếm và xem tiền tố, nên nếu mã bị gắn nhầm sang căn khác trong cùng phân khu thì bài vẫn xanh.
  Căn cứ: Chưa có bằng chứng dữ liệu sai thật; đây là điểm yếu của lưới kiểm tra và củng cố sau là việc nhẹ.
  file: `tests/db/thap-tang-danh-muc-bang-hang.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (assert tổng thay cho quan hệ từng căn): property_sub_type chỉ được đếm theo nhóm, và vì hai nhóm đều 4 căn nên hoán đổi giữa chúng không bị phát hiện (r1)**
  Người dùng thấy gì: Bài kiểm tra loại căn chỉ đếm theo nhóm, nên nếu liền kề và đơn lập bị hoán đổi cho nhau thì vẫn không bị phát hiện.
  Căn cứ: Hiện không có dấu hiệu gán sai loại; chỉ là lưới kiểm tra lỏng và siết lại sau rất rẻ.
  file: `tests/db/thap-tang-danh-muc-bang-hang.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (assert âm tính đứng một mình): «khop: khong-co» và «khop: hai-du-an» chỉ kiểm unit_key null, không có đối chứng dương rằng lần khớp trong cùng thế giới thật sự khớp được (r1)**
  Người dùng thấy gì: Hai ca kiểm tra căn chờ không khớp chỉ thấy kết quả là không khớp, nên nếu nút Khớp không chạy gì cả thì hai ca vẫn xanh.
  Căn cứ: Hành vi khớp đúng đã được kiểm ở ca khác, nên rủi ro thấp và thêm đối chứng sau là việc nhỏ.
  file: `tests/db/thap-tang-danh-muc-bang-hang.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): một lô viết tay duy nhất nuôi E1–E4 mà không lần nào được kiểm với hợp đồng v1.schema.json của bên ghi (r1)**
  Người dùng thấy gì: Lô thử viết tay có thể lệch so với khuôn tệp thật mà các bài kiểm tra không nhận ra. Bước thử với tệp thật được đo riêng sau.
  Căn cứ: Tệp thật sẽ được thử ở bước riêng nên lỗi lệch khuôn sẽ lộ ra ở đó, người dùng không bị mất dữ liệu.
  file: `tests/db/thap-tang-lo.ts`
  severity: low
  Đề xuất: known-limits

## Chưa adversarial-verify (refuter chết)

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
