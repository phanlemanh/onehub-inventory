# Review findings: nap-tep-co-khong-giu-chu (round 1)

## Trong hợp đồng

- **Tên trường có dấu «?», «!», ngoặc: chữ trùng tên trường không được nhận, ô «có ảnh» đang đọc đúng thành câu hỏi (trái AC-1 và ontology)** — `src/modules/imports/guess.ts:93` · medium · AC: AC-1
  readYesNoPart tách tên trường bằng YES_NO_CUT = /[\s,.;:/-]+/. Tên trường là dữ liệu từ tiêu đề tệp (giữ nguyên dấu), và fold() không bỏ dấu câu, nên «Có ảnh?» cho tập {"co","anh?"} và chữ «anh» không khớp. Đã chạy thử markTable với tiêu đề «Có ảnh?» (cột tự đoán thành trường mới kiểu boolean, name = «Có ảnh?»), layer rỗng: «có ảnh» và «chưa có ảnh» đều ra mark=ask, why=wrong-kind, value=null; chỉ «có» ra true. readYesNo (đường cũ) đọc «có ảnh» ra true. Khi có chỗ ghi chú thì readYesNoPart trả rest=«ảnh», tức chữ lặp tên trường vào ghi chú. AC-1 và luật trong ontology/entities/ImportRun.yaml («with the words of the field's name that follow it») nói các chữ này phải đọc như trước. Ma trận thử chỉ dùng tên không dấu câu («Có sổ», «Có ảnh», «Có sổ riêng») nên không bắt được.
- **Chữ báo bán đứng sau từ có/không trong cùng một phần («có đã bán», «Có. Đã bán») không thành đề xuất** — `src/modules/imports/split-cell.ts:190` · medium · AC: AC-4
  planYesNo tính `sold` trên các phần của splitCell trước khi yesNo() cắt từ có/không ra, rồi đẩy thẳng part.rest vào note mà không chạy saleSignalOf trên nó. Đã chạy markTable: «có đã bán» → value=true, note «đã bán», signal=null, không có proposal; «Có. Đã bán» → note «. Đã bán», không có proposal. AC-4 và luật trong ImportRun.yaml nói chữ báo bán của ô có/không thành đề xuất đổi trạng thái; ở đây căn đã bán được nạp mà không ai được hỏi. Cùng nguyên nhân: «có đã cọc» vào ghi chú nhưng không có deposit=true (hasDeposit chỉ xét phần của splitCell), nên số ô đã cọc ở bản xem trước đếm thiếu; «có, đã cọc» thì đếm đúng. Ma trận E1 chỉ thử chữ báo bán có dấu phân cách.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Chú thích của readYesNo nay sai: trường boolean không còn đọc ô bằng luật này**
  Người dùng thấy gì: Người dùng không thấy gì khác. Người bảo trì sau này có thể hiểu sai ô có/không đang được đọc theo luật nào.
  Căn cứ: Không ảnh hưởng dữ liệu hay màn hình, không lộ thông tin, sửa sau rất rẻ.
  file: `src/modules/imports/guess.ts:61`
  severity: low
  Đề xuất: known-limits

- **Luật chữ đầu có/không được viết lần hai thay vì dùng lại một chỗ**
  Người dùng thấy gì: Hiện người dùng không thấy gì khác. Nếu sau này chỉ sửa một trong hai chỗ, việc đoán loại cột và việc đọc ô có thể lệch nhau.
  Căn cứ: Chưa gây sai dữ liệu nào, rủi ro chỉ đến khi có người sửa luật, và dọn lại sau thì rẻ.
  file: `src/modules/imports/guess.ts:77`
  severity: low
  Đề xuất: known-limits

- **Thêm ownFieldOf nhưng readValue vẫn giữ bản viết tay của cùng phép tra trường riêng**
  Người dùng thấy gì: Người dùng không gặp gì. Đây chỉ là một đoạn xử lý được viết ở hai nơi.
  Căn cứ: Không có hậu quả cho người dùng hay dữ liệu, không đáng mở việc riêng.
  file: `src/modules/imports/cell-value.ts:376`
  severity: low
  Đề xuất: wont-fix

- **Chú thích danh sách cho phép của SplitKind không nói tới kiểu mới «yes-no»**
  Người dùng thấy gì: Người dùng không gặp gì. Chỉ phần ghi chú cho người bảo trì chưa nhắc tới cách tách mới.
  Căn cứ: Không ảnh hưởng dữ liệu hay màn hình, không đáng mở việc riêng.
  file: `src/modules/imports/split-cell.ts:101`
  severity: low
  Đề xuất: wont-fix

- **TEP-THU.md mô tả bản xem trước trái với màn thật và với quyết định «Giữ như NT-C3»**
  Người dùng thấy gì: Người dùng sản phẩm không gặp gì. Người chấm đọc hướng dẫn dữ liệu thử có thể chờ bước Xem trước hiện phần chữ ở cột ghi chú trong khi màn vẫn in nguyên chữ gốc.
  Căn cứ: Chỉ sai ở tài liệu thử, giới hạn của màn đã được chủ kho chốt, sửa câu mô tả rất rẻ.
  file: `_acceptance/nap-tep-co-khong-giu-chu/rang/TEP-THU.md:3`
  severity: low
  Đề xuất: known-limits

- **«Chưa có» / «Không có» / «Đã có» ở trường không mang chữ «có» trong tên: chữ «có» rơi vào ghi chú, ngược nghĩa với giá trị**
  Người dùng thấy gì: Ô «Chưa có» hay «Không có» được ghi là không, nhưng ghi chú của tin lại thêm chữ «có», đọc ngược nghĩa. Khi tệp không có chỗ cho ghi chú, người nhập bị hỏi về những ô trước đây đọc được ngay.
  Căn cứ: Đây là cách viết rất thường gặp và làm tin mang thông tin tự mâu thuẫn mà không ai được hỏi, nên đáng chốt lại luật trong một việc riêng.
  file: `src/modules/imports/guess.ts:94`
  severity: medium
  Đề xuất: new-contract

- **«đã cọc» ở trường có/không bị đọc là «đã» = có, ghi chú chỉ còn «cọc»**
  Người dùng thấy gì: Ô «đã cọc» được ghi là có, ghi chú chỉ còn chữ «cọc»; ô «đã cọc, không» cũng ghi là có dù người nhập viết không. Không có câu hỏi nào để người nhập sửa trước khi ghi.
  Căn cứ: Giá trị sai có thể vào tin mà không ai biết; cách đọc chữ đầu đã có từ trước và việc đổi luật về chữ cọc cần quyết riêng.
  file: `src/modules/imports/split-cell.ts:186`
  severity: medium
  Đề xuất: new-contract

- **Ô có hai từ có/không trái nhau («có/không», «có, không») được đoán là «có» thay vì hỏi**
  Người dùng thấy gì: Ô mẫu chưa điền như «có/không» được ghi là có, chữ «không» nằm ở ghi chú. Người nhập không được hỏi lại.
  Căn cứ: Giá trị ghi giống cách đọc trước đây và chữ gốc vẫn còn trong ghi chú để người dùng tự sửa trên tin, không mất dữ liệu.
  file: `src/modules/imports/split-cell.ts:189`
  severity: low
  Đề xuất: known-limits

- **E2 không đo bộ tệp thử như evals.yaml và AC-5 khai**
  Người dùng thấy gì: Người dùng chưa gặp lỗi nào từ việc này. Việc kiểm không mất chữ mới chạy trên các ô mẫu, chưa chạy trên bộ tệp thử như đã hứa.
  Căn cứ: Là khoảng trống của phép kiểm chứ chưa phải lỗi sản phẩm đã thấy, bổ sung sau được và cần ghi rõ để người ký biết.
  file: `tests/nhap-tep-co-khong-giu-chu.test.ts:252`
  severity: low
  Đề xuất: known-limits

- **E3/E4b thiếu ca «bản sao của ô bị che» và đối chứng dương đã khai**
  Người dùng thấy gì: Chưa thấy lỗi nào với người dùng. Trường hợp ô lặp lại nội dung đã bị che chưa được thử đến lúc ghi vào tin, nên nếu hỏng thì tên người có thể lọt vào ghi chú mà phép kiểm không báo.
  Căn cứ: Liên quan dữ liệu người nhưng mới là chỗ chưa đo, chưa phải lộ thật; người ký cần biết và bổ sung phép thử sau được.
  file: `tests/db/nhap-tep-co-khong-giu-chu.db.test.ts:175`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 3 (assert có mặt thay vì quan hệ): bộ đếm ký tự E2 vẫn xanh trên đúng lỗi gốc của hàng này**
  Người dùng thấy gì: Người dùng chưa gặp lỗi nào từ việc này. Riêng phép đếm chữ không phát hiện được nếu lỗi mất chữ cũ quay lại, chỉ các phép thử ví dụ khác mới bắt.
  Căn cứ: Lỗi gốc vẫn có phép thử khác canh nên hậu quả trước mắt thấp, nhưng bằng chứng không mất chữ yếu hơn đã hứa và người ký cần biết.
  file: `tests/nhap-tep-co-khong-giu-chu.test.ts:241`
  severity: high
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm tính một mình): `standard_status` không bằng "Closed" là assert không thể đỏ**
  Người dùng thấy gì: Chưa thấy lỗi nào với người dùng. Nếu sau này tin bị tự rút mà không ai bấm đồng ý, phép thử ở tầng dữ liệu sẽ không báo.
  Căn cứ: Là chỗ chưa được canh chứ chưa phải lỗi thật, sửa phép thử sau rẻ, nhưng người ký nên biết vế chờ người chưa được chứng ở dữ liệu đã ghi.
  file: `tests/db/nhap-tep-co-khong-giu-chu.db.test.ts:274`
  severity: high
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): trục dữ liệu người của E3/E4b khai năm biến thể nhưng bảng chỉ có ba, thiếu bản sao của ô bị che**
  Người dùng thấy gì: Chưa thấy lỗi nào với người dùng. Mới thử ba trong năm kiểu ô có dữ liệu người, nên hai kiểu còn lại chưa được chứng là không lọt tên hay số vào ghi chú.
  Căn cứ: Liên quan dữ liệu người nhưng là khoảng trống phép thử chứ chưa phải lộ thật, bổ sung sau được và cần ghi rõ.
  file: `tests/db/nhap-tep-co-khong-giu-chu.db.test.ts:175`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): E2 hứa quét mọi ô có/không của bộ tệp thử nhưng chỉ chạy 13 ô của MATRIX**
  Người dùng thấy gì: Người dùng chưa gặp lỗi nào từ việc này. Phép đếm không mất chữ chỉ chạy trên một nhóm ô mẫu nhỏ, hẹp hơn lời hứa.
  Căn cứ: Khoảng trống của phép kiểm, không phải lỗi sản phẩm đã thấy, mở rộng sau được.
  file: `tests/nhap-tep-co-khong-giu-chu.test.ts:252`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (không ghim thông điệp): đáp án `ask: "wrong-kind"` được khai nhưng không bao giờ được so**
  Người dùng thấy gì: Hiện người dùng không gặp lỗi. Nếu sau này câu hỏi hiện sai lời giải thích, phép thử sẽ không phát hiện.
  Căn cứ: Không mất hay lộ dữ liệu, chỉ là phép thử lỏng, siết lại sau rất rẻ.
  file: `tests/nhap-tep-co-khong-giu-chu.test.ts:170`
  severity: medium
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
