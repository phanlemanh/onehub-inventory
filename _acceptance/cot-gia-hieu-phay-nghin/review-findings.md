# Review findings: cot-gia-hieu-phay-nghin (round 3)

## Trong hợp đồng

- **Ô giá chào có hai cách đọc (`4.650,000`, `4,650.000`) được đếm là «ghi đủ đồng», làm ô giá chốt hôm nay hỏi «xa» thành ghi giá im lặng (trái AC-4)** — `src/modules/imports/file-context.ts:668` · medium · AC: AC-4
  Khi đang nhớ đơn vị khác Đồng, `priceOfColumn` đếm số đủ đồng bằng `inFull = bareInFull(t) ?? longNumber(t)`. `bareInFull("4.650,000")` và `bareInFull("4,650.000")` trả 4650000. Trước hàng này `readNumber` trả 4650 (hoặc null). Vì vậy các ô mà chính hàng này coi là không ai đọc chắc được lại đẩy cột giá chào qua mốc quá nửa, và cả tệp chuyển từ đơn vị nhớ sang «Dong». `fileUnitFor` có lọc `hasTwoReadings` khi tính giá ở giữa, còn phép đếm quá nửa ở dòng 688 thì không lọc.  Hệ quả ở `column-facts.ts:318-336`: giá chốt đứng cạnh thôi đọc theo Tỷ, các ô `4,6` và `4,8` không còn là giá. Cột còn dưới 5 giá nên `isCompared` là false, không đặt `priceMedian` lẫn `priceFarBoth`. Nhánh nhớ Tỷ cũng không có `beside`. Không còn phép so «xa» nào.  Đã chạy cùng kịch bản trên bản chép của 26e7b28ff và của HEAD, qua `markFile` (matchColumns, aboutOf, markTable), nhớ Tỷ: - Giá bán: `4.650,000` ; `4.650,000` ; `4.800.000.000` ; `5.200.000.000` ; `46500` ; `46500` - Giá chốt: `4.600.000.000` ; `5.100.000.000` ; `4.900.000.000` ; `4,6` ; `4,8` ; `450.000.000` - Trước: ô `450.000.000` được hỏi (`price-far`), `4,6` và `4,8` ghi 4,6 và 4,8 tỷ. - HEAD: ô `450.000.000` được GHI 450 triệu, không câu hỏi, dù giá chào ở giữa là 5 tỷ (lệch 11 lần). `4,6` và `4,8` thành hỏi.  Kết quả y như vậy với `4,650.000` và `465.000,500` ở cột giá chào, và với cột giá chào gồm ba ô `4.650,000` cùng ba giá tỷ đủ đồng. AC-4 viết: mọi ô hôm nay hỏi vì «xa» chỉ được ghi khi không lệch quá 5 lần so với giá chào ở giữa. Cột viết toàn chấm cũng dính, nên không phải ngoại lệ của cột phẩy nghìn.  Quét ngẫu nhiên 40.000 tệp so hai bản: các ca từ hỏi «xa» thành ghi mà xa giá chào ở giữa (tính theo các ô chào ghi đủ đồng) đều nằm ở tệp có ô hai cách đọc trong cột giá chào; mẫu còn lại in ra không vi phạm khi tính đủ các giá chào đọc được. Một mẫu: ba ô giá chốt `100.000.000.000` từ hỏi thành ghi, trong khi giá chào ở giữa là 5,2 tỷ.  Hướng sửa: không tính ô có cả hai dấu là số đủ đồng khi đếm quá nửa, như `fileUnitFor` đã làm khi tính giá ở giữa; hoặc vẫn so giá chốt với giá chào ở giữa khi cột còn dưới 5 giá.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Đơn vị nhớ được chép vào lần nạp chỉ đoán đơn vị, nên hoàn tác lần nạp đã nói đơn vị ấy không gỡ được nó**
  Người dùng thấy gì: Nếu chọn nhầm đơn vị giá ở một lần nạp, rồi nạp thêm tệp khác, thì hoàn tác lần chọn nhầm không làm máy quên đơn vị sai ấy. Các tệp sau của dự án vẫn bị đọc hoặc hỏi theo nó cho tới khi có người chọn lại đơn vị.
  Căn cứ: Người dùng tin rằng hoàn tác đã gỡ lỗi trong khi đơn vị sai còn đó và có thể ảnh hưởng tới giá; họ tự gỡ được bằng cách chọn lại đơn vị, và việc máy quên khi hoàn tác nên được định nghĩa thành một việc riêng.
  file: `src/modules/imports/table.ts`
  severity: medium
  Đề xuất: new-contract

- **Luật ontology `work-area-follows-finished-imports` còn nói lần nạp cuối quyết đơn vị giá, trái với luật mới**
  Người dùng thấy gì: Người dùng không thấy gì khác. Tài liệu nghiệp vụ còn một câu cũ nói trái với cách máy nhớ đơn vị giá hiện nay, người sửa sau có thể hiểu nhầm.
  Căn cứ: Không ảnh hưởng tới giá hay dữ liệu của người dùng, sửa câu chữ rất rẻ và làm được ở lần chạm tài liệu kế tiếp.
  file: `ontology/entities/CompanyWorkArea.yaml`
  severity: low
  Đề xuất: known-limits

- **Hình 5 (tuyên quét lớp, chỉ có điểm-case): «a unit the person said: as today» ở giá chốt chỉ đo người chọn Đồng; người chọn Triệu, Tỷ hay Triệu mỗi m² không có trong ma trận và sàn đếm không báo**
  Người dùng thấy gì: Hiện người dùng không gặp lỗi. Nhưng phép kiểm chưa canh đủ trường hợp người nạp tự chọn đơn vị khác Đồng, nên một thay đổi sau này làm lệch cách đọc ở đó có thể không bị phát hiện.
  Căn cứ: Giá hiện đọc đúng, không mất hay lộ dữ liệu; phần lệch thử ra chỉ làm máy hỏi thừa ở những ô viết lạ, và bổ sung phép kiểm sau này không tốn nhiều.
  file: `tests/cot-gia-hieu-phay-nghin-canh-gia-chao.test.ts`
  severity: low
  Đề xuất: known-limits

- **Luật ontology `doubtful-value-asks` nói trái với cách so giá mới (r1 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng không thấy gì khác trên màn. Bản mô tả luật nghiệp vụ còn nói theo cách so giá cũ, nên người làm sau có thể hiểu sai vì sao một ô giá bị hỏi.
  Căn cứ: Không mất hay lộ dữ liệu và không đổi giá nào, chỉ lệch giữa tài liệu và cách máy chạy, sửa sau rẻ.
  file: `ontology/entities/ImportRun.yaml`
  severity: medium
  Đề xuất: known-limits

- **Hình 5 (tuyên quét lớp nhưng loại im lặng một phần): lần quét E2 bỏ so ảnh chụp cho mọi tệp có `4.650,000` hoặc `4,650.000`, không đếm và không báo (r1)**
  Người dùng thấy gì: Người dùng chưa gặp lỗi nào. Phép kiểm tự động bỏ qua một phần tệp thử mà không báo số lượng, nên nếu sau này giá bị đọc sai ở các tệp ấy thì có thể không ai được cảnh báo.
  Căn cứ: Thử bỏ điều kiện loại không lộ giá ghi sai nào, không mất hay lộ dữ liệu, và có thể siết phép kiểm sau với chi phí thấp.
  file: `tests/cot-gia-hieu-phay-nghin-quet.test.ts`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
