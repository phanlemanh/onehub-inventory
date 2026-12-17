# Review findings: nap-tep-doc-dung-gia-tri (round 1)

## Trong hợp đồng

- **Số điện thoại viết kiểu «84 900 000 001» hay «Zalo 84900000001» vẫn thành giá trị của tin (SP-3, AC-5)** — `src/modules/imports/personal-cell.ts:81` · high · AC: AC-5
  Đầu số 84 không có dấu cộng chỉ được nhận khi cả ô là một khối 11 chữ số liền: PLUS_LOST chạy trên text.trim(), không bỏ dấu ngăn. Trong holdsPhone, WITH_COUNTRY chỉ chạy khi run bắt đầu bằng «+». Đã chạy markTable thật với cột trường riêng kiểu chữ «Ghi chú». Sáu ô «84 900 000 001», «84-900-000-001», «(84) 900 000 001», «Zalo 84900000001», «0 900 000 001», «liên hệ 900000001» đều trả mark keep, value là nguyên chữ có số, dòng fate create. Số vì vậy được ghi vào custom_fields của tin, cả sàn đọc được. learnsPersonal và cleanDraft dùng cùng luật nên cũng không chặn ở từ điển và lựa chọn của trường.  Các dạng này không nằm trong «Declared limits» ở đầu tệp, trong luật personal-data-stays-out của ontology/entities/ImportRun.yaml, hay trong wiki/entities/import-run.md. Ba nơi ấy chỉ khai số viết bằng chữ, tách ô, hoặc ngắt bằng , / ; : |. Ma trận PHONES của bài E2 chỉ có «84900000001» đứng một mình nên không bắt được.  Đây là lần thứ ba cùng dáng lỗi: sổ quyết định dòng 31 và 32 đã vá hai cách viết lọt. Theo wiki/decisions/0056, L2 nói lộ dữ liệu cá nhân chặn vòng, L3 đòi quét cả lớp thay vì vá từng điểm.
- **Cột «Giá (trđ)» bị đọc theo tỷ: «12» thành 12 tỷ, sai 1.000 lần (AC-1)** — `src/modules/imports/column-facts.ts:30` · medium · AC: AC-1
  AC-1 nói tên cột nói triệu thì đọc như cũ. OTHER_UNIT_WORDS chỉ có «trieu» và «tr», so nguyên từ, nên thiếu «trd», tức «trđ» (triệu đồng) sau fold. Đã chạy markTable với cột «Giá (trđ)», «Giá bán (trđ)», «Giá chào (trđ)» ghép vào Listing.listPrice, các ô 12, 15, 18, 20, 25, 30. Ô «12» trả {mark: fixed, value: 12000000000, why: price-billion}.  Người dùng đi tới đây bằng đường bình thường: cột ấy hiện câu hỏi header-hint gợi ý trường giá, người bấm xác nhận là giá sai được ghi với dấu «Máy sửa», không có câu hỏi nào nữa. Trước thay đổi này số trần ấy được hỏi (price-unread). Ma trận E1 chỉ thử «Giá (triệu)», «Giá/m²», «Giá thuê», «Giá USD».
- **Số điện thoại viết «(0)912 345 678», «0 912 345 678», «84 912 345 678» không bị dò, chép nguyên vào tin, căn chờ và bản ghi (trái AC-5)** — `src/modules/imports/personal-cell.ts:74` · high · AC: AC-5
  holdsPhone chỉ nhận cụm 4 nhóm khi nhóm đầu có từ 3 chữ số (`count === 4 && groups[from]!.length >= 3`). Số đủ 10 chữ số nhưng tách số 0 đầu thì bị loại. Dạng +84 mất dấu cộng chỉ được nhận khi cả ô là một khối liền (PLUS_LOST thử trên text.trim()).  Đã chạy thử personalIn(text, {header:"Ghi chú", amounts:false}); các chữ sau đều trả []: «(0)912 345 678», «0 912 345 678», «0.912.345.678», «Gọi (0) 912 345 678», «(84) 912 345 678», «84-912-345-678», «84.912345678», «Zalo 84912345678».  Đã chạy markTable: - Ô trường riêng kiểu chữ «(0)912 345 678» ra `keep:custom` với nguyên số, tức sẽ ghi vào custom_fields của tin. - Ô mã căn «0 912 345 678» ra `not-in-catalog`, fate `create`, tức thành căn chờ khớp có raw_code là số điện thoại. - Ô giá cùng chữ ra `price-unread`, nên raw vào import_runs.kept không che.  Thiết kế mục 3 ghi «đầu 03, 05, 07, 08, 09 đủ 10 chữ số … hoặc +84, cho phép dấu ngăn». Các giới hạn đã khai (số viết bằng chữ, tách nhiều ô, ngắt bằng , / ; : |) không gồm các dạng này. Mọi nơi dùng chung luật này (cleanDraft, learnsPersonal, keptCell) cùng lọt. PHONES trong tests/nhap-tep-gia-tri-dong.test.ts không có dạng nào như vậy nên bài vẫn xanh.
- **Số âm có một nhóm chấm ba chữ số («-1.250») bị đọc lặng thành -1,25 thay vì hỏi** — `src/modules/imports/cell-readers.ts:94` · medium · AC: AC-4
  ONE_GROUP = /^[1-9]\d{0,2}\.\d{3}$/ không nhận dấu trừ, trong khi GROUPED và DECIMAL đều nhận `-?`. Vì vậy «-1.250» bỏ qua nhánh two-ways, không khớp GROUPED (cần từ hai nhóm hoặc có phần lẻ) và rơi xuống DECIMAL thành -1.25.  Đã chạy markTable với trường riêng kiểu số: «-1.250» ra `fixed:custom:-1.25`, «-2.500» ra `fixed:custom:-2.5`, còn «1.250» ra `ask:number-two-ways`.  Kịch bản: cột «Chênh» tính bằng triệu có «-1.250» (âm 1.250 triệu) được ghi vào tin là -1,25, lệch 1.000 lần và không có câu hỏi nào. AC-4 đòi «một nhóm chấm ba chữ số ở mọi cột số» mang dấu Cần người; luật ontology doubtful-value-asks cũng nói giá trị đọc được hai cách không bao giờ được ghi trước khi người trả lời.
- **Hình dạng 5 (tuyên quét lớp, chỉ đo một phần): «giá trị ghi trùng bản xem trước» bỏ qua im lặng cột Diện tích và Phòng ngủ** — `tests/db/nhap-tep-gia-tri.db.test.ts:476` · high · AC: AC-7
  Ca «answer key through the door» (E6, AC-7) hứa giá trị của từng tin, đọc bằng SQL, trùng bản xem trước ở mọi lô. writtenAsPreviewed chỉ biết hai cột chuẩn (dòng 451, ON_LISTING = Giá chào, Ngày check) và các trường riêng trong company_fields. Với «Diện tích» (Unit.livingArea) và «Phòng ngủ» (Unit.bedroomsTotal), cả `place` lẫn `code` đều undefined, nên dòng 475 cho written = null và dòng 476 cho shown = null. Phép so thành null === null ở mọi dòng của cả ba tệp, không bao giờ đỏ.  Mã thật CÓ ghi hai giá trị này vào tin: store.ts gán l.fileValues qua FILE_VALUE_OF, và bảng listings có cột living_area, bedrooms_total (migration 020). Câu SELECT của listingsOf (dòng 363-364) không đọc hai cột đó.  Phép kiểm `lost` (dòng 480) cũng không bắt được: hai cột này luôn nằm trong kept với lý do unit-attribute, và bài chỉ so khoá «dòng + tên cột», không so `value` hay `why` của kept. Nếu lô ghi sai hoặc bỏ mất diện tích hay số phòng ngủ của tin thì E6 vẫn xanh, dù AC-4 và AC-7 nói về đúng các ô số này. Bài không đếm số ô đã thật sự được so nên chỗ trống không lộ ra.
- **Hình dạng 4 (đối chứng dương không chạm nhánh cần đo): phép quét số điện thoại đã bỏ dấu ngăn chưa được chứng minh là tìm thấy gì** — `tests/db/nhap-tep-gia-tri.db.test.ts:295` · medium · AC: AC-5
  placesHolding có hai nhánh (dòng 209-211): tìm chữ nguyên văn, và, chỉ khi needle toàn chữ số (n ~ '^[0-9]+), tìm trong chữ đã bỏ dấu ngăn bằng regexp_replace. Nhánh thứ hai là nhánh duy nhất bắt được các cách viết có dấu ngăn như «0900–000–002», «+84 900 000 003», «024 0000 0000», «0900.000.005».  Hai đối chứng dương ở dòng 295-296 dùng «DAUVET» và «Nhà đẹp», đều là chữ, nên chỉ đi qua nhánh thứ nhất. Nếu regexp hoặc điều kiện n ~ bị hỏng, assert «personal data found in» toEqual([]) vẫn xanh với mọi số có dấu ngăn, và hai đối chứng cũng vẫn xanh. Eval E4 tuyên đối chứng được tìm bởi «chính phép quét ấy», nhưng với nhánh bỏ dấu thì không đúng. Nhật ký đỏ chỉ ghi «expected [ …(55) ]», không cho biết nhánh nào đã bắt.
- **Hình dạng 5 (tuyên quét lớp, đáp án có mà không ai đối chiếu): reasons, repeated, left của dap-an.json không bài nào đọc** — `tests/fixtures/nhap-excel/gia-tri/dap-an.json:56` · medium · AC: AC-7
  Đáp án viết tay khai «reasons» (số ô và số dòng của price-far, excel-date, number-two-ways, phone-in-cell, address-in-cell, duplicate-unit), «repeated» và «left» cho các tệp. Hai nơi nạp đáp án bằng máy (tests/nhap-tep-gia-tri.test.ts dòng 384 và tests/db/nhap-tep-gia-tri.db.test.ts dòng 28) chỉ khai kiểu `rows` và `columns`, và chỉ lặp qua `columns`. Trong `columns` của nhieu-lo.xlsx không có cột Mã căn hay Ghi chú.  Do đó phép so «answer key mismatch» của E6 không chạm ô số điện thoại, ô địa chỉ hay mã trùng nào. Mục Đường đo của hợp đồng lại ghi thước «số điện thoại, địa chỉ và mã trùng đều mang dấu cần người» lấy số từ «đáp án E6». Sửa sai các khoá này trong đáp án thì không lệnh nào đỏ. Chỗ dùng còn lại là E8, so ảnh bằng mắt và chỉ với nhieu-lo.xlsx; E7 viết cứng lại ba trong sáu lý do.  Tôi đã chạy askedReasonsOf trên ba tệp: số hiện khớp đáp án, trừ dòng trùng 250 vì lần chạy ấy không nạp danh mục. Vậy đây là lỗ của phép đo, không phải lỗi thấy được của mã.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Gõ «4,65» để trả lời ô giá lệch xa bị bỏ qua không báo khi cột viết «x tỷ»**
  Người dùng thấy gì: Khi cột giá viết «x tỷ», người dùng gõ «4,65» để sửa ô giá lệch thì máy không nhận và không báo gì, tin ra không có giá nếu bấm Áp. Gõ «4,65 tỷ» thì được.
  Căn cứ: Không mất dữ liệu, ô vẫn được hỏi lại và người dùng thử lại với đơn vị là qua được; chỉ gây khó hiểu nhất thời.
  file: `src/modules/imports/column-facts.ts`
  severity: medium
  Đề xuất: known-limits

- **Luật suy năm cho ngày thiếu năm và sự thật readOn không có trong ontology**
  Người dùng thấy gì: Cách máy đoán năm cho ngày không có năm chưa được ghi vào tài liệu mô hình nghiệp vụ, chỉ có ở trang wiki. Người dùng không thấy khác biệt khi dùng.
  Căn cứ: Chỉ là thiếu tài liệu, không ảnh hưởng dữ liệu hay thao tác của người dùng, bổ sung sau rất rẻ.
  file: `ontology/entities/ImportRun.yaml`
  severity: low
  Đề xuất: known-limits

- **Ghi chú thường bị coi là địa chỉ, cả ô bị thay bằng «[địa chỉ]» nên mất chữ gốc**
  Người dùng thấy gì: Một số ghi chú bình thường như «đường 2 ô tô tránh» bị coi là địa chỉ, cả ô bị che và không vào tin. Người dùng mất nội dung ghi chú đó ở tin.
  Căn cứ: Che dư là phía an toàn về dữ liệu cá nhân, chỉ mất chữ ghi chú ở vài ô, người dùng gõ lại được.
  file: `src/modules/imports/personal-cell.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình, không thể đỏ): «sàn không học cách viết mã căn» được đo với remember: false**
  Người dùng thấy gì: Một phép kiểm việc sàn không nhớ cách viết mã căn chưa chứng minh được là nó sẽ đỏ khi sai. Người dùng không thấy gì ngay.
  Căn cứ: Chỉ là bài kiểm tra yếu, không làm sai dữ liệu hiện tại, và có thể làm chặt lại sau với chi phí thấp.
  file: `tests/db/nhap-tep-gia-tri.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 1 (đo cấu trúc thay vì đầu ra): bài «Enter and Space press them» chỉ kiểm tagName và tabIndex**
  Người dùng thấy gì: Chưa có phép kiểm tự động cho việc bấm phím Space để chọn dòng ở bước chọn mã trùng. Người dùng bàn phím có thể gặp lỗi mà không ai phát hiện sớm.
  Căn cứ: Phím Enter đã được thử trên trình duyệt thật, rủi ro nhỏ và người dùng vẫn có chuột; bổ sung bài kiểm tra sau rẻ.
  file: `tests/nhap-tep-gia-tri-man.test.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (không ghim thông điệp): chiều đỏ «second batch made its own choice» của E5 không phải thông điệp đã đỏ**
  Người dùng thấy gì: Bài kiểm tra mã trùng giữa hai lô đỏ đúng lúc nhưng với dòng báo lỗi khác với mô tả. Người dùng không bị ảnh hưởng.
  Căn cứ: Bài vẫn bắt được lỗi, chỉ khác lời báo, sửa không đem lại giá trị đáng kể cho người dùng.
  file: `tests/db/nhap-tep-gia-tri.db.test.ts`
  severity: low
  Đề xuất: wont-fix

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
