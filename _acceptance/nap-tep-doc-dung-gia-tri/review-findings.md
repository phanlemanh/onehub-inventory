# Review findings: nap-tep-doc-dung-gia-tri (round 4)

## Trong hợp đồng

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **New import copy hard-codes «tin» for the Listing concept, a word labels.yaml lists under avoid (r3 · tệp đã đổi)**
  Người dùng thấy gì: Trên màn nạp tệp, vài câu chữ dùng từ «tin» trong khi sổ nhãn của sản phẩm muốn gọi là «Hàng». Người dùng thấy cách gọi chưa thống nhất với các màn khác.
  Căn cứ: Chỉ là lệch cách gọi, không mất hay lộ dữ liệu, người dùng vẫn hiểu; chủ kho cần quyết giữ chữ đã ký hay đổi theo sổ nhãn, sửa về sau rẻ.
  file: `src/modules/imports/ui/copy.ts`
  severity: medium
  Đề xuất: known-limits

- **Fix ed83b8c1c places isRowMade between notCreated and its doc comment, and keptCell's new parameter shadows the export (r3 · tệp đã đổi)**
  Người dùng thấy gì: Không ảnh hưởng gì người dùng; chỉ là chú thích và tên biến trong mã đặt chưa gọn.
  Căn cứ: Không có hậu quả nào cho người dùng, không mất hay lộ dữ liệu; dọn lúc nào cũng được khi chạm lại phần này.
  file: `src/modules/imports/table.ts`
  severity: low
  Đề xuất: wont-fix

- **Bản sửa vòng 3 (ô nghi đã bấm «Đưa vào tin» trên dòng không ra tin thì vẫn che) không che ô nghi có dáng một số tiền trọn ô ở cột chữ, nên số còn nguyên trong bản ghi (r3 · tệp đã đổi)**
  Người dùng thấy gì: Khi người dùng bấm «Đưa vào tin» cho một ô có dãy 9 chữ số trông như số tiền ở dòng không tạo ra hàng, dãy số đó vẫn nằm nguyên trong bản ghi lần nhập. Nếu dãy đó thật ra là số điện thoại thì số của người ngoài có thể còn trong bản ghi.
  Căn cứ: Có thể lộ số điện thoại cá nhân vào bản ghi và người dùng không tự gỡ được; chỉ xảy ra khi người đã chủ động bấm cho dòng bị bỏ, nên cần chủ kho quyết có đưa vào hợp đồng hay không.
  file: `src/modules/imports/table.ts`
  severity: high
  Đề xuất: new-contract

- **Hình dạng 3 (đo một giá trị trong khi lời hứa là quan hệ giữa các giá trị): trục «hai số liền nhau» của lưới E2 chỉ tìm sáu chữ số cuối của số thứ nhất, không tìm số thứ hai (r3 · tệp đã đổi)**
  Người dùng thấy gì: Bài kiểm tra chưa chứng minh được rằng số thứ hai trong ô có hai số liền nhau cũng bị che. Nếu có lỗi ở đó, bài vẫn báo xanh.
  Căn cứ: Không có lỗi nào được thấy ở sản phẩm, chỉ là phép đo yếu; bổ sung phép đo sau là việc rẻ.
  file: `tests/nhap-tep-gia-tri-dong.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (đo một giá trị trong khi lời hứa là quan hệ giữa các giá trị): ca E4 «hai số liền nhau» chỉ quét số thứ hai (r3 · tệp đã đổi)**
  Người dùng thấy gì: Bài kiểm tra trên cơ sở dữ liệu chưa tìm số thứ nhất của ô có hai số liền nhau, nên nếu số đó lọt vào kho thì chưa chắc bị phát hiện.
  Căn cứ: Chưa thấy dữ liệu nào bị lộ, chỉ là kiểm tra chưa phủ hết; thêm phép đo sau là việc rẻ.
  file: `tests/db/nhap-tep-gia-tri.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên cả lớp nhưng chỉ có một ca điểm): E4 tuyên «ô chưa chắc ở ba dạng không ai trả lời → 0 chỗ», nhưng mọi ô chưa chắc ở lô 1 đều có câu trả lời (r3 · tệp đã đổi)**
  Người dùng thấy gì: Bài kiểm tra chưa thử đủ tình huống người dùng không trả lời câu hỏi về ô chưa chắc, nên một lỗi riêng ở tình huống đó có thể không bị bắt.
  Căn cứ: Không có hậu quả đã thấy với người dùng, chỉ là kiểm tra chưa đủ rộng; bổ sung sau là việc rẻ.
  file: `tests/db/nhap-tep-gia-tri.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên cả lớp nhưng chỉ có một ca điểm): «ở cột giá, số, diện tích» chỉ quét toàn lưới với tiêu đề «Giá chào» và không kiểm chữ giữ lại (r3 · tệp đã đổi)**
  Người dùng thấy gì: Bài kiểm tra chỉ thử kỹ ở cột giá, còn cột số và cột diện tích thử ít hơn, nên lỗi riêng ở hai loại cột này có thể lọt.
  Căn cứ: Chưa thấy lỗi thật nào với người dùng; chỉ là phép đo hẹp, bổ sung sau rẻ.
  file: `tests/nhap-tep-gia-tri-dong.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (assert âm tính đứng một mình, không đối chứng dương): «is no value of a cell that holds no doubt» chỉ đòi value khác PUT_IN_LISTING (r3 · tệp đã đổi)**
  Người dùng thấy gì: Bài kiểm tra chỉ xác nhận câu trả lời «Đưa vào tin» không biến thành giá trị, chưa xác nhận ô giữ nguyên chữ cũ. Người dùng chưa thấy ảnh hưởng nào.
  Căn cứ: Không có hậu quả đã thấy cho người dùng và không lộ dữ liệu; khả năng lỗi thấp nên không đáng mở thêm việc.
  file: `tests/nhap-tep-gia-tri-dong.test.ts`
  severity: low
  Đề xuất: wont-fix

- **Gõ «4,65» để trả lời ô giá lệch xa bị bỏ qua không báo khi cột viết «x tỷ» (r1 · tệp đã đổi)**
  Người dùng thấy gì: Khi cột giá viết «x tỷ», người dùng gõ «4,65» để sửa ô giá lệch thì máy không nhận và không báo gì, tin ra không có giá nếu bấm Áp. Gõ «4,65 tỷ» thì được.
  Căn cứ: Không mất dữ liệu, ô vẫn được hỏi lại và người dùng thử lại với đơn vị là qua được; chỉ gây khó hiểu nhất thời.
  file: `src/modules/imports/column-facts.ts`
  severity: medium
  Đề xuất: known-limits

- **Luật suy năm cho ngày thiếu năm và sự thật readOn không có trong ontology (r1 · tệp đã đổi)**
  Người dùng thấy gì: Cách máy đoán năm cho ngày không có năm chưa được ghi vào tài liệu mô hình nghiệp vụ, chỉ có ở trang wiki. Người dùng không thấy khác biệt khi dùng.
  Căn cứ: Chỉ là thiếu tài liệu, không ảnh hưởng dữ liệu hay thao tác của người dùng, bổ sung sau rất rẻ.
  file: `ontology/entities/ImportRun.yaml`
  severity: low
  Đề xuất: known-limits

- **Ghi chú thường bị coi là địa chỉ, cả ô bị thay bằng «[địa chỉ]» nên mất chữ gốc (r1 · tệp đã đổi)**
  Người dùng thấy gì: Một số ghi chú bình thường như «đường 2 ô tô tránh» bị coi là địa chỉ, cả ô bị che và không vào tin. Người dùng mất nội dung ghi chú đó ở tin.
  Căn cứ: Che dư là phía an toàn về dữ liệu cá nhân, chỉ mất chữ ghi chú ở vài ô, người dùng gõ lại được.
  file: `src/modules/imports/personal-cell.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình, không thể đỏ): «sàn không học cách viết mã căn» được đo với remember: false (r1 · tệp đã đổi)**
  Người dùng thấy gì: Một phép kiểm việc sàn không nhớ cách viết mã căn chưa chứng minh được là nó sẽ đỏ khi sai. Người dùng không thấy gì ngay.
  Căn cứ: Chỉ là bài kiểm tra yếu, không làm sai dữ liệu hiện tại, và có thể làm chặt lại sau với chi phí thấp.
  file: `tests/db/nhap-tep-gia-tri.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 1 (đo cấu trúc thay vì đầu ra): bài «Enter and Space press them» chỉ kiểm tagName và tabIndex (r1 · tệp đã đổi)**
  Người dùng thấy gì: Chưa có phép kiểm tự động cho việc bấm phím Space để chọn dòng ở bước chọn mã trùng. Người dùng bàn phím có thể gặp lỗi mà không ai phát hiện sớm.
  Căn cứ: Phím Enter đã được thử trên trình duyệt thật, rủi ro nhỏ và người dùng vẫn có chuột; bổ sung bài kiểm tra sau rẻ.
  file: `tests/nhap-tep-gia-tri-man.test.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (không ghim thông điệp): chiều đỏ «second batch made its own choice» của E5 không phải thông điệp đã đỏ (r1 · tệp đã đổi)**
  Người dùng thấy gì: Bài kiểm tra mã trùng giữa hai lô đỏ đúng lúc nhưng với dòng báo lỗi khác với mô tả. Người dùng không bị ảnh hưởng.
  Căn cứ: Bài vẫn bắt được lỗi, chỉ khác lời báo, sửa không đem lại giá trị đáng kể cho người dùng.
  file: `tests/db/nhap-tep-gia-tri.db.test.ts`
  severity: low
  Đề xuất: wont-fix

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
