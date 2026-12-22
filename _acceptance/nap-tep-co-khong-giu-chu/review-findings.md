# Review findings: nap-tep-co-khong-giu-chu (round 2)

## Trong hợp đồng

- **Tên trường có «/», «,» hoặc «và»: ô chỉ lặp lại tên trường bị cắt đôi, chữ trùng tên rơi vào ghi chú (trái AC-1)** — `src/modules/imports/split-cell.ts:224` · medium · AC: AC-1
  planYesNo cắt ô bằng splitCell trước, rồi chỉ so phần đầu với tên trường; mọi phần sau (`later`) đi thẳng vào ghi chú, không so với tên trường. Đã chạy markTable, trường boolean có sẵn, sàn có trường «Ghi chú»: ô «có ảnh/video» ở trường «Có ảnh/video» → value=true, note=«video»; «có điện và nước» ở trường «Có điện và nước» → note=«nước»; «có ảnh, video» ở trường «Ảnh, video» → note=«video». AC-1 nói ô mà MỌI chữ sau từ có/không đều có trong tên trường phải đọc như trước, không ghi chú. Trước nhánh này ô loại đó không có chữ báo bán nên không tách và không có ghi chú. Cùng ô ấy khi không có chỗ cho ghi chú lại đọc cả ô ra true (readYesNoWhole nhận «/», «,»), nên kết quả còn tuỳ tệp có cột ghi chú hay không. Hậu quả: mỗi tin của cột như vậy bị ghi thêm một mẩu tên trường vào ghi chú. Bản sửa vòng 1 chỉ xử lý dấu «?», «!», ngoặc trong tên; ma trận E1 không có tên trường chứa dấu phân cách.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Luật chữ báo bán của ô có/không trong mã rộng hơn ontology: «đã bán rồi», «đã sold» và ngoại lệ dấu chấm không được khai**
  Người dùng thấy gì: Cùng chữ «đã bán rồi» được đề xuất đổi trạng thái ở cột có/không nhưng không được ở cột khác, và tài liệu nghiệp vụ không ghi sự khác nhau này.
  Căn cứ: Người dùng vẫn phải tự nhận đề xuất nên không mất hay lộ dữ liệu; cái thiếu là phần ghi chép luật, bổ sung sau rẻ.
  file: `src/modules/imports/split-cell.ts`
  severity: medium
  Đề xuất: known-limits

- **Ô «N/A» ở trường có/không ghi thêm ghi chú «A» vào tin**
  Người dùng thấy gì: Ô ghi «N/A» (ý là để trống) ở cột có/không được đọc là «không» và làm ghi chú của tin có thêm chữ «A» vô nghĩa.
  Căn cứ: Không mất dữ liệu nhưng ghi chú bị thêm chữ rác trên nhiều tin mà không hỏi; người dùng xoá tay được hoặc sửa tệp trước khi nạp.
  file: `src/modules/imports/split-cell.ts`
  severity: low
  Đề xuất: known-limits

- **Trường có tên kết thúc bằng «chưa»: «có sổ chưa sold» / «có sổ chưa bán rồi» tạo đề xuất «đã bán», ngược nghĩa và trái luật ontology**
  Người dùng thấy gì: Với cột có tên kết thúc bằng «chưa», ô nói căn chưa bán vẫn có thể được đề xuất là đã bán, và nếu người dùng nhận chung cả loạt thì căn chưa bán bị đổi trạng thái.
  Căn cứ: Hậu quả nặng nếu nhận nhầm, nhưng cần tên cột và cách viết ô khá hiếm, và đề xuất vẫn phải được người bấm nhận; nên ghi rõ giới hạn để người ký cân nhắc.
  file: `src/modules/imports/guess.ts`
  severity: medium
  Đề xuất: known-limits

- **Số ô «đã cọc» của ô có/không đếm sai hai chiều: đếm cả ô bị phủ định, bỏ sót ô có chữ tên trường đứng trước**
  Người dùng thấy gì: Con số căn đã cọc ở bản xem trước có thể đếm thừa căn ghi là chưa cọc hoặc bỏ sót căn đã cọc.
  Căn cứ: Chỉ sai con số tham khảo lúc xem trước, dữ liệu ghi vào tin vẫn đủ chữ, không mất và không lộ gì.
  file: `src/modules/imports/cell-value.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 3 (assert có mặt thay vì quan hệ): bộ đếm ký tự E2 vẫn xanh trên lỗi gốc và trên ghi chú bị đảo thứ tự**
  Người dùng thấy gì: Bài kiểm đếm chữ không phát hiện được nếu sau này chữ trong ô lại bị mất hoặc ghi chú bị đảo thứ tự; người dùng chưa gặp gì ở bản hiện tại.
  Căn cứ: Không ảnh hưởng người dùng ngay và một bài kiểm khác vẫn bắt được việc đảo thứ tự, nhưng đây là lưới canh cho lỗi mất dữ liệu nên người ký cần biết nó yếu.
  file: `tests/nhap-tep-co-khong-giu-chu.test.ts`
  severity: high
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): E2 khai quét mọi ô có/không của bộ tệp thử nhưng chỉ chạy MATRIX**
  Người dùng thấy gì: Việc kiểm không mất chữ mới chạy trên các ô viết tay, chưa chạy trên các ô của bộ tệp thử, nên có thể còn cách viết ô chưa được kiểm.
  Căn cứ: Người dùng chưa gặp lỗi cụ thể nào từ điểm này; đây là khoảng trống bằng chứng, bổ sung sau rẻ.
  file: `tests/nhap-tep-co-khong-giu-chu.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (thiếu đối chứng dương đúng cặp): E4 khai «cùng ô bỏ số thì tách» nhưng đối chứng là một ô khác**
  Người dùng thấy gì: Bài kiểm chưa chứng minh được chính số điện thoại hay tên là lý do ô không bị tách; người dùng không thấy khác gì.
  Căn cứ: Chạy thử cho thấy luật che vẫn hoạt động, không lộ dữ liệu; chỉ là bằng chứng ghi lại còn yếu và thêm sau rẻ.
  file: `tests/nhap-tep-co-khong-giu-chu.test.ts`
  severity: low
  Đề xuất: known-limits

- **Chú thích của readYesNo nay sai: trường boolean không còn đọc ô bằng luật này (r1 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng không thấy gì khác. Người bảo trì sau này có thể hiểu sai ô có/không đang được đọc theo luật nào.
  Căn cứ: Không ảnh hưởng dữ liệu hay màn hình, không lộ thông tin, sửa sau rất rẻ.
  file: `src/modules/imports/guess.ts`
  severity: low
  Đề xuất: known-limits

- **Luật chữ đầu có/không được viết lần hai thay vì dùng lại một chỗ (r1 · tệp đã đổi)**
  Người dùng thấy gì: Hiện người dùng không thấy gì khác. Nếu sau này chỉ sửa một trong hai chỗ, việc đoán loại cột và việc đọc ô có thể lệch nhau.
  Căn cứ: Chưa gây sai dữ liệu nào, rủi ro chỉ đến khi có người sửa luật, và dọn lại sau thì rẻ.
  file: `src/modules/imports/guess.ts`
  severity: low
  Đề xuất: known-limits

- **Thêm ownFieldOf nhưng readValue vẫn giữ bản viết tay của cùng phép tra trường riêng (r1 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng không gặp gì. Đây chỉ là một đoạn xử lý được viết ở hai nơi.
  Căn cứ: Không có hậu quả cho người dùng hay dữ liệu, không đáng mở việc riêng.
  file: `src/modules/imports/cell-value.ts`
  severity: low
  Đề xuất: wont-fix

- **Chú thích danh sách cho phép của SplitKind không nói tới kiểu mới «yes-no» (r1 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng không gặp gì. Chỉ phần ghi chú cho người bảo trì chưa nhắc tới cách tách mới.
  Căn cứ: Không ảnh hưởng dữ liệu hay màn hình, không đáng mở việc riêng.
  file: `src/modules/imports/split-cell.ts`
  severity: low
  Đề xuất: wont-fix

- **TEP-THU.md mô tả bản xem trước trái với màn thật và với quyết định «Giữ như NT-C3» (r1)**
  Người dùng thấy gì: Người dùng sản phẩm không gặp gì. Người chấm đọc hướng dẫn dữ liệu thử có thể chờ bước Xem trước hiện phần chữ ở cột ghi chú trong khi màn vẫn in nguyên chữ gốc.
  Căn cứ: Chỉ sai ở tài liệu thử, giới hạn của màn đã được chủ kho chốt, sửa câu mô tả rất rẻ.
  file: `_acceptance/nap-tep-co-khong-giu-chu/rang/TEP-THU.md`
  severity: low
  Đề xuất: known-limits

- **«Chưa có» / «Không có» / «Đã có» ở trường không mang chữ «có» trong tên: chữ «có» rơi vào ghi chú, ngược nghĩa với giá trị (r1 · tệp đã đổi)**
  Người dùng thấy gì: Ô «Chưa có» hay «Không có» được ghi là không, nhưng ghi chú của tin lại thêm chữ «có», đọc ngược nghĩa. Khi tệp không có chỗ cho ghi chú, người nhập bị hỏi về những ô trước đây đọc được ngay.
  Căn cứ: Đây là cách viết rất thường gặp và làm tin mang thông tin tự mâu thuẫn mà không ai được hỏi, nên đáng chốt lại luật trong một việc riêng.
  file: `src/modules/imports/guess.ts`
  severity: medium
  Đề xuất: new-contract

- **«đã cọc» ở trường có/không bị đọc là «đã» = có, ghi chú chỉ còn «cọc» (r1 · tệp đã đổi)**
  Người dùng thấy gì: Ô «đã cọc» được ghi là có, ghi chú chỉ còn chữ «cọc»; ô «đã cọc, không» cũng ghi là có dù người nhập viết không. Không có câu hỏi nào để người nhập sửa trước khi ghi.
  Căn cứ: Giá trị sai có thể vào tin mà không ai biết; cách đọc chữ đầu đã có từ trước và việc đổi luật về chữ cọc cần quyết riêng.
  file: `src/modules/imports/split-cell.ts`
  severity: medium
  Đề xuất: new-contract

- **Ô có hai từ có/không trái nhau («có/không», «có, không») được đoán là «có» thay vì hỏi (r1 · tệp đã đổi)**
  Người dùng thấy gì: Ô mẫu chưa điền như «có/không» được ghi là có, chữ «không» nằm ở ghi chú. Người nhập không được hỏi lại.
  Căn cứ: Giá trị ghi giống cách đọc trước đây và chữ gốc vẫn còn trong ghi chú để người dùng tự sửa trên tin, không mất dữ liệu.
  file: `src/modules/imports/split-cell.ts`
  severity: low
  Đề xuất: known-limits

- **E2 không đo bộ tệp thử như evals.yaml và AC-5 khai (r1 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng chưa gặp lỗi nào từ việc này. Việc kiểm không mất chữ mới chạy trên các ô mẫu, chưa chạy trên bộ tệp thử như đã hứa.
  Căn cứ: Là khoảng trống của phép kiểm chứ chưa phải lỗi sản phẩm đã thấy, bổ sung sau được và cần ghi rõ để người ký biết.
  file: `tests/nhap-tep-co-khong-giu-chu.test.ts`
  severity: low
  Đề xuất: known-limits

- **E3/E4b thiếu ca «bản sao của ô bị che» và đối chứng dương đã khai (r1)**
  Người dùng thấy gì: Chưa thấy lỗi nào với người dùng. Trường hợp ô lặp lại nội dung đã bị che chưa được thử đến lúc ghi vào tin, nên nếu hỏng thì tên người có thể lọt vào ghi chú mà phép kiểm không báo.
  Căn cứ: Liên quan dữ liệu người nhưng mới là chỗ chưa đo, chưa phải lộ thật; người ký cần biết và bổ sung phép thử sau được.
  file: `tests/db/nhap-tep-co-khong-giu-chu.db.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 3 (assert có mặt thay vì quan hệ): bộ đếm ký tự E2 vẫn xanh trên đúng lỗi gốc của hàng này (r1 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng chưa gặp lỗi nào từ việc này. Riêng phép đếm chữ không phát hiện được nếu lỗi mất chữ cũ quay lại, chỉ các phép thử ví dụ khác mới bắt.
  Căn cứ: Lỗi gốc vẫn có phép thử khác canh nên hậu quả trước mắt thấp, nhưng bằng chứng không mất chữ yếu hơn đã hứa và người ký cần biết.
  file: `tests/nhap-tep-co-khong-giu-chu.test.ts`
  severity: high
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm tính một mình): `standard_status` không bằng "Closed" là assert không thể đỏ (r1)**
  Người dùng thấy gì: Chưa thấy lỗi nào với người dùng. Nếu sau này tin bị tự rút mà không ai bấm đồng ý, phép thử ở tầng dữ liệu sẽ không báo.
  Căn cứ: Là chỗ chưa được canh chứ chưa phải lỗi thật, sửa phép thử sau rẻ, nhưng người ký nên biết vế chờ người chưa được chứng ở dữ liệu đã ghi.
  file: `tests/db/nhap-tep-co-khong-giu-chu.db.test.ts`
  severity: high
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): trục dữ liệu người của E3/E4b khai năm biến thể nhưng bảng chỉ có ba, thiếu bản sao của ô bị che (r1)**
  Người dùng thấy gì: Chưa thấy lỗi nào với người dùng. Mới thử ba trong năm kiểu ô có dữ liệu người, nên hai kiểu còn lại chưa được chứng là không lọt tên hay số vào ghi chú.
  Căn cứ: Liên quan dữ liệu người nhưng là khoảng trống phép thử chứ chưa phải lộ thật, bổ sung sau được và cần ghi rõ.
  file: `tests/db/nhap-tep-co-khong-giu-chu.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): E2 hứa quét mọi ô có/không của bộ tệp thử nhưng chỉ chạy 13 ô của MATRIX (r1 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng chưa gặp lỗi nào từ việc này. Phép đếm không mất chữ chỉ chạy trên một nhóm ô mẫu nhỏ, hẹp hơn lời hứa.
  Căn cứ: Khoảng trống của phép kiểm, không phải lỗi sản phẩm đã thấy, mở rộng sau được.
  file: `tests/nhap-tep-co-khong-giu-chu.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (không ghim thông điệp): đáp án `ask: "wrong-kind"` được khai nhưng không bao giờ được so (r1 · tệp đã đổi)**
  Người dùng thấy gì: Hiện người dùng không gặp lỗi. Nếu sau này câu hỏi hiện sai lời giải thích, phép thử sẽ không phát hiện.
  Căn cứ: Không mất hay lộ dữ liệu, chỉ là phép thử lỏng, siết lại sau rất rẻ.
  file: `tests/nhap-tep-co-khong-giu-chu.test.ts`
  severity: medium
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
