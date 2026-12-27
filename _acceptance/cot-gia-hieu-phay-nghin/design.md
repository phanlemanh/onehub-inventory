# Thiết kế: cot-gia-hieu-phay-nghin

## Vì sao lệch: ba chỗ, không phải một

1. **Máy không thấy phẩy nghìn khi đoán đơn vị của cột.** `priceOfColumn` (`src/modules/imports/file-context.ts`) đếm số đủ đồng bằng `readNumber`; hàm ấy trả rỗng với
   `4,650,000`. Cột chấm được đoán là «Đồng», đơn vị nhớ bị bỏ; cột phẩy «không nói gì», đơn vị nhớ ở lại và gây câu hỏi.
2. **Cột đoán là «Đồng» thì quên luôn đơn vị nhớ.** `pricedByColumn` thay cả bối cảnh, nên luật nghi ngờ (`priceDoubtOf`) không biết lần trước từng nói đơn vị khác.
3. **Giá mỗi m² đọc số bằng một hàm, giá thường bằng hàm khác.** `readPriceIn` (`cell-readers.ts`) chặn «Triệu mỗi m²» bằng `numberText`, hàm không hiểu phẩy
   nghìn, rồi rơi xuống `readPrice`, hàm hiểu. Thêm nữa, luật nghi ngờ chỉ kể Triệu và Tỷ, không kể «Triệu mỗi m²».

## Hướng khuyên: chỉ chạm cột có đơn vị nhớ và tiêu đề trơn

Dựng thử xong 25/12: `evidence/ban-thu.patch`, 5 tệp, khoảng 160 dòng.

- `priceOfColumn` đếm số đủ đồng bằng `bareInFull`, chỉ khi máy đang nhớ đơn vị khác Đồng. Không sửa `numberText`: cột diện tích và số phòng dùng chung hàm ấy (AC-9).
- Cột vẫn được đoán là «Đồng», nhưng bối cảnh mang thêm khoá `priceBefore`. Khoá ấy chỉ thêm nghi ngờ, không đổi đơn vị đọc.
- `PriceDoubt` có hai loại mới: `to-500m` (hỏi tới 500 triệu, trên đó là giá cả căn) và `beside` (giá chốt cạnh giá chào ghi đủ đồng: số nhỏ đọc theo tỷ hay triệu, chỉ ghi khi gần giá chào ở giữa). Mọi lượt ghi đọc theo dữ kiện đã ghim
  trên cột.
- `priceBefore` phải vào `ContextSchema` của `imports-http.ts`: lược đồ ấy là `.strict()`, thiếu khoá thì cả yêu cầu bị từ chối (Soát đã chạy). Đổi `ImportContext` là đổi
  ontology, phải nêu trong PR. Luật `price-unit-doubted-asks` sửa theo.

- Giá chốt có tiêu đề nói đúng đơn vị đang nhớ, cạnh giá chào mà chỉ nhờ dấu phẩy máy mới thấy là đủ đồng: giữ cách đọc cũ (`fileFor` trong `withFacts`). Thiếu chỗ này
  thì `4,6` ở cột «Giá chốt (tỷ)» lẫn `5150` đang ghi đúng thành hỏi, trái AC-5.

- Giá chào ghi theo tỷ (`4,65`) cũng mang `priceBefore`: thiếu nó thì giá chốt `4.600.000` cạnh giá chào ấy vẫn ghi 4,6 triệu.
- Đơn vị nhớ chỉ thắng nghi ngờ loại thường (`to-100m`). Nghi ngờ do chính tiêu đề, như «Số tiền thuế đã gồm phí», vẫn đứng trên; đảo thứ tự thì ô đang hỏi thành ghi 4,65 tỷ, và E2 của
  hàng giá bắt được ngay (nhóm AC-5 lệch 135 ô).
- Các số nhỏ thành hỏi làm cột hết giá để so: khi ấy ô còn lại so với giá chào ở giữa, và chỉ ở cột mà trước đó đã đủ năm giá. So ở mọi cột thì hỏi thừa 4.742 ô thay vì 350.

- Cột còn đủ năm giá vẫn có thể tự kéo một ô xa thành gần. Vì vậy dữ kiện của cột giữ cả giá ở giữa trước khi bỏ số nhỏ lẫn giá chào ở giữa (`priceFarBoth`): ô xa cả hai thì vẫn hỏi.
- Tiêu đề hỏi mọi số trần (`asksAllByHeader`) không dùng đơn vị nhớ, cũng không thử đọc số nhỏ theo tỷ hay triệu.

Số đo, trên `main` `7c6e063d9`:

| Phép đo                                                                 | Hôm nay        | Bản thử                    |
| ----------------------------------------------------------------------- | -------------- | -------------------------- |
| Ba cách viết lệch nhau, trong phạm vi AC-1 (bài quét của Soát, 7.405 ô) | 1.362          | 0                          |
| Cột chấm và liền: ô từ hỏi sang ghi                                     | –              | chỉ ba nhóm nêu ở AC-4     |
| Nhóm AC-5, cả ba cách viết: ô đổi                                       | –              | 0                          |
| Bài nạp tệp cũ                                                          | 83/83 tệp xanh | 82/83, đỏ hai ca E2 đã nêu |

Bài quét của Soát lần 3: 605.001 ô AC-5, 0 ô đổi; 332.041 ô AC-1 tới AC-4, 0 ô lệch cách viết, 0 ô ghi trái AC-2 hay AC-3, 0 ô từ hỏi thành ghi mà xa giá chào.
6.000 cột của E2 hàng giá: ngoài phạm vi 0 ô đổi.

Bài quét của Soát lần 4 có thêm cụm giá chốt lệch hẳn giá chào và 30 tiêu đề thuế, phí: 699.603 ô AC-5, 0 ô đổi; 414.982 ô tiêu đề trơn, 0 ô lệch cách viết, 0 ô ghi trái
AC-2 hay AC-3, 0 ô từ hỏi thành ghi mà xa giá chào.

Quét riêng giá chốt có tiêu đề nói đơn vị cạnh giá chào trơn (1.270.080 ô): 0 ô đổi. Trước khi thêm chỗ giữ cách đọc cũ là 1.284 ô, trong đó
1.028 ô từ ghi sang hỏi.

## Vì sao dòng ở Xem trước không đếm ô `4.650.000,500`

1. AC-1 nói số có dấu nghìn kèm phần lẻ luôn được hỏi, tức hỏi vì cách viết có hai cách đọc, trong phạm vi nhớ Triệu, Tỷ hay Triệu mỗi m². AC-6 chỉ đếm ô được hỏi vì đơn vị đang nhớ.
2. Dòng khuyên chọn «Đồng». Đếm ô này vào là khuyên người nạp ghi 4,65 tỷ cho ô có thể là 4,65 triệu.
3. `expected` của E5 nêu đích danh ô này: đếm nó thì đỏ.

Ô `4.650,000` thì khác: đơn vị nhớ đã hỏi nó từ trước hàng này, nên dòng vẫn đếm.

Còn như trước hàng này, ghi vào hạn chế trên thẻ:

- Khi máy nhớ Đồng, hoặc khi người nạp chọn Đồng, ô `4.650.000,500` được ghi 4,65 tỷ mà không hỏi.
- Giá chốt đứng cạnh giá chào tự nói đơn vị, là giá thuê hoặc có chữ lạ: ô có cả hai dấu mà gần giá chào thì ghi theo một cách đọc, như `465.000,500` ghi 465 triệu khi nhớ Triệu mỗi m²; tệp có dưới năm giá chào đọc được thì `4.650.000,500` cũng vậy.
- Trong chính cột của nó, ô có hai cách đọc vẫn góp vào giá ở giữa. Phần lớn cột viết kiểu ấy thì giá đúng có thể bị hỏi vì xa.

## Hướng đã thử và bỏ

**Giữ nguyên đơn vị nhớ thay cho «Đồng»** khi số trong cột nhỏ. Bảng cách viết hết lệch, 82/83 tệp bài cũ xanh, nhưng ở cột trộn nó
**ghi giá cho ô hôm nay còn hỏi**: nhớ Triệu, cột `46500 ; 4.700.000 ; 4.650.000 ; 4.650.000`, ô `46500` thành 46,5 tỷ. Trái AC-4.

**Bản rộng**: đúng ở bảng, nhưng Soát tìm ra nó đổi cả cột «Đơn giá», cột nhớ Đồng, và để `75` thành 75 tỷ ở cột phẩy. Bản hẹp chữa cả ba.

**Bản hẹp**: hỏi mọi số nhỏ ở giá chốt cạnh giá chào ghi đủ đồng. Soát đo tệp hai cột giá: 29/29 ô `4,65` đang đọc đúng thành hỏi. Luật so với giá chào thay chỗ ấy: 0 ô hỏi thêm ở giá ghi đúng, `75` hỏi 29/29.

## Đặc tả UX

Không màn mới. Thêm một dòng ở Xem trước (Hỏi-3), cùng chỗ và cùng kiểu dòng tổng của ô nhân 1.000. Câu chữ:
«Máy đang nhớ giá theo «Tỷ đồng» từ một lần nạp trước, nên hỏi N ô giá. Nếu cột này là giá cả căn, ghi đủ số đồng, quay lại «Chọn tệp», mở Đơn vị giá và chọn lại «Đồng, viết đủ số».» Đơn vị trong câu là nhãn của đơn vị đang nhớ. Phần đầu câu đổi 25/12 15:38 theo AC-10; bài ngôn ngữ của kho xanh với câu cũ (25/12, 11:54), phải chạy lại với câu mới ở đợt 2. Sáu ô giá mỗi m² và hai cột giá cả căn thử với câu này: `evidence/cau-xem-truoc.txt`.
