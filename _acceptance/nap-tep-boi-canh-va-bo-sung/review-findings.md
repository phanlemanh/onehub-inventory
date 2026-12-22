# Review findings: nap-tep-boi-canh-va-bo-sung — round 1

## Trong hợp đồng

- **Máy tự đoán tên phân khu dài hơn 200 ký tự, rồi chính cửa API từ chối cả tệp** — `src/modules/imports/file-context.ts:540` · medium · AC: AC-2
  Khi tệp có cột «Khu»/«Phân khu», complexLine lấy nguyên chữ của ô làm complexName (`?? raw`), không cắt độ dài. Ô được phép dài tới 2000 ký tự (Cell, imports-http.ts:88), nhưng ContextSchema ở imports-http.ts:152 chỉ nhận complexName tối đa 200. wordsOf đọc mọi dòng của bảng, kể cả dòng ghi chú chỉ có chữ, nên một đoạn ghi chú dài hay ô gộp nằm ở cột ấy cũng thành một «phân khu». Dòng này có dấu `fixed`, nên settledOf gửi nó đi khi bấm «Tiếp». POST /imports/preview trả bad-request, wizard hiện «Chưa ghi được — lỗi máy chủ» và không qua được bước 1, thử lại vẫn vậy. Tôi đã chạy thử guessContexts + settledOf với một ghi chú dài ở cột «Phân khu»: ra complexName dài 319 ký tự. Phía lưu đã có complexNameOf cắt ở 200 (company-config/store.ts), nên hai đầu ranh giới đang dùng hai luật khác nhau.
- **Form sửa hồ sơ không theo luật «máy bổ sung đứng dưới danh mục»** — `src/modules/listings/ui/listing-record-edit.tsx:314` · medium · AC: AC-7
  Luật mới (0092, own-value-beats-catalog, AC-7): loại hình nguồn Supplemented nhường giá trị danh mục, và unit-attributes.ts nói mọi màn đọc qua effectiveAttributes. Trạng thái sửa không được cập nhật theo: attributesDraftOf (unit-attributes-edit.tsx:62) lấy thẳng own.propertySubType, rồi listing-record-edit.tsx:313-315 tính `chosenSubType ?? catalog`. Ca xảy ra: nạp tệp bổ sung Townhouse cho căn chờ, sau đó căn khớp vào căn danh mục là Single Family Residence hay Condominium. Chế độ đọc hiện loại hình của danh mục, nhưng bấm Sửa thì ô chọn hiện Townhouse như giá trị của sàn. Bộ trường (orderOf) và luật lưu (keepOnSave) cũng chạy theo Townhouse, nên trường hiện ra và trường được lưu có thể sai loại căn. Người muốn xác nhận Townhouse là của sàn cũng không làm được trong một lần lưu: attributesChangeOf thấy bằng giá trị cũ nên không gửi gì.
- **Đơn vị giá của lần nạp trước bị chốt khi cột giá chưa được nhận ra, rồi áp lên cột ghép tay ở bước 2: giá sai 1000 lần, dấu vẫn là «fixed»** — `src/modules/imports/file-context.ts:593` · high · AC: AC-6
  Khi chưa có cột nào mang target Listing.listPrice, `priceLine` trả `pastPrice(areas)` với mark "fixed". Bấm «Tiếp» thì contexts được chốt (settle). Ở bước 2, `choose()` gửi lại contexts đã chốt, và `aboutOf` không đoán lại khi có `about.contexts`. Vì vậy `priceFacts` nhận `said` = đơn vị cũ và bỏ qua bằng chứng của chính cột.  Đã chạy thử: vùng làm việc có priceUnit "Million", tệp có cột «Giá hợp đồng» (header không tự nhận) với các ô 4,65 / 5,2 / 6,1 / 3,9 / 4,1, người ghép cột này thành Giá ở bước 2. - Không có about (hành vi cũ): 4.650.000.000, why price-billion. - Có about: 4.650.000 đồng, mark "fixed", why "price-million".  Máy không hỏi câu nào. Lưới Xem trước in chữ gốc của ô (`r[c.index]`) nên người dùng không thấy giá đã đọc sai. Giá sai được ghi vào listings.
- **Header chứa «hợp đồng» bị đọc thành đơn vị «Đồng»: cả cột giá tính bằng tỷ mất giá** — `src/modules/imports/file-context.ts:588` · high · AC: AC-6
  `unitInHeader` so khớp ` dong ` trên header đã bỏ dấu, nên «Giá hợp đồng» (fold thành "gia hop dong") trả "Dong". Dòng này có mark "fixed", why "sure", và được xét TRƯỚC bằng chứng `saysBillions` của các ô. Sau đó `readPriceIn(raw, "Dong")` trả null cho mọi số trần dưới một triệu.  Đã chạy thử: sàn đã học nhãn cột «Giá hợp đồng» là ListPrice, các ô 4,65 / 5,2 / 6,1 / 3,9 / 4,1. - Trước thay đổi: 4,65 tỷ, 5,2 tỷ… (price-billion). - Sau thay đổi: cả 5 ô value null, why "price-unread", tức listing được tạo không có giá.  Đường này xảy ra khi header đã được nhận là cột giá, tức từ lần nạp thứ hai của cùng mẫu (nhãn hoặc template đã học), hoặc khi người dùng ghép cột rồi quay lại bước 1 để máy đoán lại. Đây là hồi quy so với cách đọc cũ.
- **Trả lời «Dự án khác» hoặc gõ dở tên ở dòng một trang hay một cột làm các dòng ấy lặng lẽ nhận dự án của cả tệp** — `src/modules/imports/file-context.ts:672` · high · AC: AC-5
  `answeredLine(l, "other")` cố ý tạo context `project: null` cho tầm sheet/column. Chú thích ở đó ghi «still keeps its rows out of the file's project». Nhưng dòng ấy có mark "ask" và why "other". `settledOf` chỉ giữ context khi why là "unknown-name", còn mọi dòng "ask" khác trả [], nên context null bị vứt và các dòng rơi về dự án của tệp.  Trong UI, "other" được gửi khi bấm «Dự án khác», khi gõ chữ chưa chọn được dự án nào, hoặc khi xoá trắng ô (`answerOf`). Bước 1 không chặn «Tiếp» khi còn câu chưa trả lời.  Đã chạy thử với tệp «Hàng Sông Mẫu.xlsx»: - Cột Dự án có tên lạ «Rừng Lạ»: chưa trả lời thì dự án null (đúng), sau khi trả lời "other" thì thành «Sông Mẫu». - Trang tên «Biển Mẫu» có dòng trên bảng ghi «Sông Mẫu» (two-places): cả khi chưa trả lời lẫn khi trả lời "other", dòng của trang đều nhận «Sông Mẫu». Chỉ «Bỏ trống» mới cho null.  Hậu quả: căn chờ khớp bị ghi vào đúng dự án mà người dùng vừa bác hoặc chưa xác nhận, trái AC-1.
- **Một câu trả lời «Đổi thành …» về loại hình áp cho mọi bối cảnh có cùng chữ, kể cả khi bối cảnh đề xuất loại khác** — `src/modules/imports/supplement.ts:110` · medium · AC: AC-8
  `SupplementAnswers.kinds` chỉ khoá theo `groupKey` của chữ sàn ghi, không kèm loại hình được đề xuất. `fillsOf` thì tách một dòng hỏi cho mỗi cặp (loại đề xuất, chữ).  Đã chạy thử: hai nhóm dòng, nhóm 1 là Townhouse, nhóm 2 là Single Family Residence, cả hai nhóm có ô ghi «Căn hộ». Màn có hai câu hỏi riêng, nhưng chỉ một câu trả lời `{"can ho":"change"}` đã chuyển cả hai dòng sang "fixed". Bấm «Đổi thành Nhà phố» ở dòng 1 đồng thời đổi các ô nhóm 2 thành Biệt thự.  Cùng nguyên nhân: `about.supplement` không bị xoá khi quay lại bước 1. Đổi loại hình của tệp từ A sang B thì câu «Đổi thành A» đã trả lời tự thành «Đổi thành B» mà không hỏi lại. Giá trị được ghi với nguồn "Typed", nên đứng trên cả danh mục như thể người đã gõ.
- **Số tầng bị bỏ qua khi tệp có cột «Ngày bàn giao» đứng trước cột «Hoàn thiện»** — `src/modules/imports/supplement.ts:58` · low · AC: AC-7
  `finishColumnOf` lấy cột ĐẦU TIÊN có header chứa «hoan thien» hoặc «ban giao». «Ngày bàn giao» là cột ngày nhưng cũng khớp mẫu này. Đã chạy thử: với header [«Ngày bàn giao», «Hoàn thiện»] hàm trả 0. Khi đó `storiesIn` đọc cột ngày và không thấy «… tầng», nên câu hỏi lấy số tầng không bao giờ hiện dù cột «Hoàn thiện» ghi «xây thô 5 tầng». Không có dấu hiệu nào báo cho người dùng.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **«Hoàn tác» đổi dự án làm mất phân khu và nguồn mà lần nạp đã ghi**
  Người dùng thấy gì: Đổi dự án của một căn chờ rồi bấm «Hoàn tác» thì dự án trở lại nhưng phân khu do lần nạp ghi bị mất, và nguồn hiện thành sàn tự gõ.
  Căn cứ: Mất dữ liệu phân khu trên từng căn khi người dùng đổi rồi hoàn tác, không lộ dữ liệu ra ngoài, nhưng người dùng khó tự khôi phục nên cần ghi rõ để người ký cân nhắc.
  file: `src/modules/listings/save-door.ts`
  severity: medium
  Đề xuất: known-limits

- **Module imports ghi thẳng vào bảng của company-config để gỡ dự án và phân khu**
  Người dùng thấy gì: Người dùng chưa thấy khác biệt gì; rủi ro là sau này sửa luật dự án và phân khu ở một nơi mà quên nơi kia.
  Căn cứ: Không ảnh hưởng người dùng hiện tại, không lộ dữ liệu, chỉ làm việc bảo trì về sau tốn hơn.
  file: `src/modules/imports/store.ts`
  severity: medium
  Đề xuất: known-limits

- **Hai tệp vượt trần 800 dòng vì diff này, ba tệp đã vượt thì dài thêm**
  Người dùng thấy gì: Người dùng không thấy gì; chỉ người bảo trì đọc và sửa các phần này khó hơn.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu, tách lúc này tốn công và có rủi ro hơn lợi ích.
  file: `src/modules/imports/table.ts`
  severity: low
  Đề xuất: wont-fix

- **Hoàn tác lần nạp không trả lại căn chờ đã khớp danh mục nhờ dự án của chính lần nạp ấy**
  Người dùng thấy gì: Nạp nhầm dự án rồi hoàn tác thì căn chờ đã khớp danh mục vẫn giữ dự án sai, và nạp lại đúng dự án thì dòng ấy bị chặn là thuộc dự án khác.
  Căn cứ: Dữ liệu dự án sai có thể ở lại và người dùng không tự gỡ được, không lộ ra ngoài; hôm nay danh mục chưa có căn thấp tầng nhưng người ký nên cân nhắc kỹ.
  file: `src/modules/imports/store.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): ma trận bổ sung E8 thiếu 6 trên 16 ô**
  Người dùng thấy gì: Một số tình huống trả lời về loại hình chưa được thử tự động, nên nếu chúng sai sau này thì người dùng gặp trước khi ai phát hiện.
  Căn cứ: Chưa có lỗi nào được chỉ ra trên sản phẩm, chỉ thiếu bằng chứng đo; bổ sung sau rẻ.
  file: `tests/nap-tep-boi-canh-bo-sung.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): các cặp của bảng «Đoán» không được nhân với dự án sàn tự tạo, và thiếu cặp cùng tầm**
  Người dùng thấy gì: Vài tổ hợp bằng chứng trái nhau, nhất là với dự án sàn tự tạo, chưa được thử tự động nên máy đoán sai ở đó sẽ không bị phát hiện sớm.
  Căn cứ: Chưa có lỗi nào được chỉ ra, người dùng vẫn được hỏi và chốt trước khi ghi; bổ sung ca thử sau rẻ.
  file: `tests/nap-tep-boi-canh.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): bộ đo hai chiều nói «every red sentence evals.yaml pins is seen once» nhưng bỏ cả hai câu đỏ của E16**
  Người dùng thấy gì: Người dùng không thấy gì; phần kiểm giữ các bài cũ chưa được chứng minh là sẽ báo đỏ khi có người sửa bài cũ ngoài danh sách.
  Căn cứ: Không ảnh hưởng dữ liệu hay màn hình, chỉ làm niềm tin vào một phép kiểm nội bộ yếu hơn; bổ sung sau rẻ.
  file: `_acceptance/nap-tep-boi-canh-va-bo-sung/rang/hai-chieu.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm-tính-một-mình): ca «marked as before this row, byte for byte» chỉ kiểm vắng khoá, không so với kết quả cũ**
  Người dùng thấy gì: Lời hứa «để trống cả bốn thì tệp vào y như hôm nay» chưa được so trực tiếp với kết quả cũ, nên một thay đổi ngoài ý ở lối này có thể lọt.
  Căn cứ: Chưa có lỗi nào được chỉ ra, nhưng phép đo yếu ở đúng lời hứa không đổi hành vi; thêm đáp án ghi sẵn sau rẻ.
  file: `tests/nap-tep-boi-canh-bang.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm-tính-một-mình): «the customer's page holds no source of any value» không có đối chứng dương**
  Người dùng thấy gì: Người dùng không thấy gì; một bài thử phụ về việc không lộ nguồn ra trang khách có thể xanh một cách vô nghĩa, nhưng bài khác đã đo cùng điều đó.
  Căn cứ: Không có lộ dữ liệu và đã có phép đo khác che cùng lời hứa, nên sửa thêm không đáng.
  file: `tests/nap-tep-boi-canh-nguon.test.ts`
  severity: low
  Đề xuất: wont-fix

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
