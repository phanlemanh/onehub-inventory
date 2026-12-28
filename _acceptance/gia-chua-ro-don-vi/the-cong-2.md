# Thẻ ký Cổng Bằng chứng: giá chưa rõ thì hỏi người

> Bản được chấm: `314c2ab6c`. Kết luận của máy: **đạt**, vòng bốn, 11:58 tới 13:00 ngày 28/12.
> Chưa đẩy lên GitHub, chưa có PR. Ô `___` do người ký điền.

## Hàng này làm gì

Giá mà máy không đọc chắc được thì máy hỏi, không tự ghi. Ví dụ `4.650.000,500` có thể là 4,65 triệu, cũng có thể là 4,65 tỷ. Luật này áp cho mọi ô gõ giá và cho nạp tệp.

## Đọc trước khi ký

1. **Đây là vòng thứ tư, quá trần ba vòng.** Anh đã cho phép lúc 09:48 ngày 28/12: «Giá chưa rõ đơn vị: A».
2. **Vòng ba tìm ra một lỗi ghi sai giá, đã sửa.** Người nạp trả lời câu chung, đổi đơn vị của tệp, rồi chỉ đi qua ô của một giá khác mà không gõ gì. Máy ghi câu trả lời cũ cho giá ấy, sai 1.000 lần, không báo. Vòng bốn đo lại, không còn.
3. **Có một lượt chấm mở nhầm, không tính là một vòng.** Lượt ấy mở lúc 11:53:09 ngày 28/12, dừng lúc 11:53:31.
   - Lý do dừng: phiên chấm mở trước khi giám sát cho phép.
   - Lúc dừng, chỉ phép E8 (so khuôn màn) đã xong, đạt. Không kết quả nào được mang sang; vòng bốn đo lại mọi phép từ đầu.
4. **Hàng này đụng hai hồ sơ anh đã ký.** Cả hai nằm ở mục «Hai hồ sơ đã ký bị đụng» bên dưới; một chỗ ở đó cần anh quyết.
5. **Hàng này chưa chữa hết chuyện ghi sai giá khi nạp tệp.** Ký xong, hai chỗ ở mục 1 và mục 2 của «Giới hạn đã biết» vẫn còn: tệp thuê ghi `8,000` vẫn có thể thành 8 tỷ mà máy không hỏi.

## Kết quả

| Phép | Đo điều gì | Kết quả |
| --- | --- | --- |
| E1, E1b | Mọi ô gõ giá: không lưu giá lẫn dấu, chữ còn nguyên; cách viết rõ đọc như cũ | đạt, 21 phép phá đều bị bắt |
| E2 | Hồ sơ căn đọc lại giá, hỏi khi lệch quá 20% | đạt, 5 phép phá đều bị bắt |
| E2b | Bấm «Lưu» hai lần không lưu giá đang hỏi, sáu bề rộng, chuột và Enter | đạt, 10 bài |
| E3, E3b tới E3f | Nạp tệp hỏi đúng ô; một câu cho cả cột; trả lời đổi lại được | đạt, 47 phép phá đều bị bắt |
| E4 | Các cột đang đọc đúng không đổi | đạt, 6 phép phá đều bị bắt |
| E5 | Nạp tệp thật vào cơ sở dữ liệu: chưa trả lời thì không có giá | đạt, 4 phép phá đều bị bắt |
| E7 | Phiên chấm nhìn chín ảnh màn | đạt |
| E8 | Đúng khuôn màn | đạt, nhưng mã cũ cũng đạt: chỉ giữ cho khỏi hỏng, không chứng minh gì cho hàng này |
| E6 và bộ chung | `make check`, bản dựng, trọn `make e2e` | đạt; `make e2e` 3.246 bài, không bài nào đỏ, không phải chạy lại |

**Chạy thêm sau vòng chấm:** 20 tệp bài trình duyệt lưu giá, ghi cuộc gọi và nạp tệp, trên cơ sở dữ liệu thật (`tests/e2e-db`), ở bản đã ghép bản chính `f5c4080ed`. Cả 20 tệp mã thoát 0: 177 lượt đạt, 0 đỏ, không chạy lại.

- 263 lượt bỏ qua, hầu hết vì mỗi ca chỉ khai chạy ở một, hai khổ màn. Ca đo hành vi nào cũng chạy ở ít nhất một khổ.
- 11 ca không chạy ở khổ nào. Cả 11 chỉ chụp ảnh cho người chấm, em không tính là đã đo.
- Hai tệp về máy đoán cột (`nap-tep-ai`) chỉ đo phần màn hình, không đo đường đi qua máy chủ.

## Hai hồ sơ đã ký bị đụng

**`gia-so-tran-dung-don-vi` (đơn vị của số trần).** Hàng này sửa hai tệp đo của hồ sơ, rồi đo lại cả hồ sơ.

- Bài kiểm có thêm hai nhóm ô nay được hỏi. Hai số ghim đổi theo: 1.555 thành 1.569 và 1.303 thành 1.326.
- Phép phá đổi chữ tìm cho khớp mã mới. Riêng phép «số hai dấu nhân nghìn» nay bẻ cả hai lớp chặn. Người soát đã đọc, không thấy nới. Chạy lại hôm nay: 70 trên 70 phép phá đều bị bắt.
- Lượt đo lại thứ nhất đỏ một phép, E2 (bài nạp tệp cũ không bị sửa). Phép ấy đỏ sẵn trên bản chính, không do hàng này. Em đã sửa phép đo; anh quyết ở **Đo-1**.
- Lượt đo lại thứ hai, trên bản `3ec4f7037`, 14:47 tới 15:57 ngày 28/12: xanh. Cả 12 phép máy, `make check`, bản dựng và trọn `make e2e` đều mã 0, không ca nào phải chạy lại.
- Phép E6 (người chấm đọc hai ảnh màn Xem trước) chưa có người chấm lại. Em chụp lại hai ảnh:
  - so với ảnh đã ký, lệch 1.528 và 1.676 điểm, ở viền chữ;
  - so với ảnh chụp từ bản chính, cùng máy, trùng từng byte. Vậy hàng này không đổi hai màn ấy.

**`cham-hai-lan-khong-doi-gia` (chạm hai lần không đổi giá).** Hàng này sửa tệp mà hồ sơ ấy đo, nên phép đo của nó đã cũ đi.

- Đã chạy lại trọn tệp `khung-luoi-3`, nơi có ba ca của phép E7 hồ sơ ấy: 7 ca đạt, 0 đỏ.
- Chưa chạy các phép phá của E7, và chưa đo lại cả hồ sơ. Cổng trước khi gộp không chặn chỗ này.

## Người dùng sẽ thấy khác

1. **Người nạp tệp bị hỏi nhiều hơn.** Trong bảng thử 13.320 ô, 1.185 ô trước đây máy tự ghi thì nay hỏi. Không ô nào đổi sang giá khác. Bảng do máy dựng, không phải tỷ lệ của tệp thật.
2. **Có người bị hỏi dù đã viết đúng.** Tệp bán ghi `8,000` nghĩa là 8 tỷ trước được ghi ngay, nay hỏi một câu cho cả cột. Chọn «Tỷ đồng» ở bước Chọn tệp thì máy nhớ cho cả dự án.
3. **Để trống đơn vị thì máy hỏi như lần đầu,** dù đang nhớ đơn vị của lần trước, như anh chốt 27/12.
4. **Hồ sơ căn hỏi lại khi giá đổi quá 20%,** nên tốn thêm một lần bấm.
5. **Cột «Giá cọc»** dùng chung câu hỏi đơn vị này.

## Việc cần anh quyết

Máy đề nghị ghi giới hạn cho bốn mục đầu: không mục nào làm sai giá hay mất dữ liệu ở bản này. Mục nào anh chọn «sửa» thì hàng này phải chấm thêm một vòng.

Thẻ máy (`card.html`) in sẵn «Máy đã định tuyến: ghi Known limits» cho Ngoài-1 và Ngoài-2. Đó chỉ là đề nghị; chữ anh điền mới có hiệu lực.

| Mục | Người dùng gặp gì | Máy đề nghị | Anh chọn |
| --- | --- | --- | --- |
| **Ngoài-1**, mức thấp | Đã trả lời câu chung mà câu riêng của một giá vẫn ghi «Chưa đọc ra số tiền», khi dòng đầu mang giá ấy bị bỏ ra hoặc là căn đã có tin. Giá ghi vào vẫn đúng; người nạp có thể gõ lại thừa. Ca bỏ dòng: người chấm đã chạy lại và thấy đúng vậy. Ca căn đã có tin: mới suy từ mã, chưa chạy | ghi giới hạn | `___` |
| **Ngoài-2**, mức vừa | Hôm nay không gặp gì: đây là lỗ của bài kiểm, mã đang chặn đúng ở ca người chấm đã thử. Bài thiếu ca phí môi giới ngoài khoảng khi chưa gõ giá chào, và ở bốn kết quả cuộc gọi khác. Sau này luật chặn hỏng ở đó thì bài không báo, và giá thực nhận vừa gõ có thể mất | ghi giới hạn | `___` |
| **Thêm-1**, từ vòng một, mức thấp | Người dùng trình đọc màn hình không nghe được dòng «Hiểu là: …» ở hồ sơ căn | ghi giới hạn | `___` |
| **Thêm-2**, từ vòng ba, mức thấp | Người dùng không gặp gì. Tài liệu khuôn của hồ sơ căn chưa tả câu hỏi giá mới; giám sát đã xếp vào lượt tài liệu cuối đợt | ghi giới hạn | `___` |

**Đo-1: phép E2 của hồ sơ đã ký `gia-so-tran-dung-don-vi`**

- **Câu anh đã duyệt:** «git diff không có dòng nào bị bỏ hay sửa trong các tệp bài cũ».
- **Nay phép đo cho phép đúng 9 dòng đã đổi,** do ba commit đã vào bản chính. Dòng nào cũng có dòng khác thay vào.
  - `8fb58f358` (che số ngắn, PR 461): 2 dòng, che thêm số tám chữ số trong tên cột.
  - `49b9350bf` (một khối một kiểu, PR 452): 2 dòng, đổi câu «Máy chưa hiểu chữ này».
  - `fbf9305d2` (câu hỏi nói rõ cách trả lời, PR 452): 5 dòng, đổi lời của câu hỏi khi nạp tệp.
- **Vẫn chặt:** dòng cũ thứ mười bị đổi thì đỏ; danh sách thừa một dòng cũng đỏ. Bảy phép thử như vậy đều bị bắt. Câu chữ anh duyệt trong hồ sơ ấy em giữ nguyên, chưa sửa.
- **Máy đề nghị:** nhận 9 dòng. Anh không chịu thì trả hàng này về, để bàn lại phép đo ấy.
- **Anh chọn:** `___`

Còn hai câu chung trên thẻ máy (`card.html`):

| Câu | Nội dung | Máy đề nghị | Anh chọn |
| --- | --- | --- | --- |
| **Cắt/hoãn** | Sáu việc để ngoài từ lúc duyệt phạm vi, OOS-1 tới OOS-6 | đồng ý cắt | `___` |
| **Treo** | 59 quyết định máy và giám sát ghi sau lúc duyệt phạm vi, Treo-1 tới Treo-59 | phê hết | `___` |

Mười chín phát hiện của cả bốn vòng, và mục nào đã sửa, ở `evidence/phat-hien-cac-vong.md`.

## Giới hạn đã biết

1. **Tệp thuê vẫn có thể bị ghi 8 tỷ mà không hỏi, như trước hàng này.** Gặp khi dự án đã nhớ «Tỷ đồng» hay «Triệu đồng» mà tệp thuê ghi `8,000` dưới cột «Giá». Người nạp chọn «Tỷ đồng» thì cả cột «Giá thuê» cũng ra 8 tỷ. Cách tránh khi máy đang nhớ đơn vị: để trống đơn vị, hoặc đặt tiêu đề «Giá thuê».
2. **Cột viết lẫn dấu chấm và dấu phẩy vẫn không được hỏi, như trước hàng này.** `8,000 ; 9,000 ; 12.000` dưới «Giá», chưa ai nói đơn vị, vẫn ghi 8, 9 và 12 tỷ, kể cả khi là tệp thuê.
3. **Phí môi giới ngoài khoảng 0 đến 5 % cũng giữ cuộc gọi** khi có gõ «thực nhận», kể cả kết quả «không nghe máy». Chặt hơn chữ anh đã duyệt ở AC-1 (không gửi giá chưa đọc được).
4. **Ở chế độ gọi, tự xoá trống ô giá chào** thì ô «thực nhận» cũng trống và cuộc gọi không đổi giá, như trước hàng này.
5. **Bấm Enter lần hai muộn hơn 0,6 giây ở hồ sơ căn** là bấm «Thôi»: câu hỏi đóng, giá chưa lưu, chữ còn nguyên, phải bấm «Lưu» lại.
6. **Dự án nhớ Đồng:** cột `12,000 ; 12,000 ; 4,650,000` bị hỏi cả ba ô. Viết bằng dấu chấm thì ô cuối được ghi 4,65 triệu.
7. **Đi qua một ô trả lời mà không gõ thì không phải câu trả lời.** Luật này áp cho mọi cột của màn Nạp tệp, rộng hơn chữ của AC-10 (một câu cho cả cột giá).

## Phép đo cần biết

- **Lời đo của E2b đã đổi sau khi thấy đỏ,** trước vòng bốn. Bài từng đòi câu hỏi còn đó ở mọi nhịp Enter; Enter muộn là bấm «Thôi» nên bài đỏ. Đã sửa bài, không sửa mã. AC-3 (hồ sơ căn hỏi lại giá) chỉ hứa không lưu, và cả bốn nhịp vẫn đòi không lần lưu nào.
- **Bảy ca kiểm cũ bấm thêm «Đổi giá» sau «Lưu»,** vì hồ sơ căn nay hỏi khi giá đổi quá 20%. Không điều kiện nào bị bớt.
- **Số «15 trong 6.000 cột, 23 ô» ở Treo-10 đo ngày 26/12** trên bản cũ, chưa đo lại. Đừng dựa vào nó để quyết.
- **Người chấm chụp lại chín ảnh màn ở Mac Studio,** ảnh nào cũng lệch 171 tới 3.088 điểm so với ảnh hồ sơ, rải ở viền chữ. Vòng ba cũng lệch như vậy. Nguyên nhân là hai máy vẽ chữ khác nhau: điều này mới suy ra, chưa đo. Ảnh được chấm là ảnh hồ sơ.

## Dòng trả lời

```text
Đẩy hàng giá lên GitHub công khai, kèm phần tả hai chỗ nạp tệp còn có thể ghi sai giá: ___
/acceptance-gate:signoff gia-chua-ro-don-vi Ngoài-1: ___; Ngoài-2: ___; Thêm-1: ___; Thêm-2: ___; Đo-1: ___; cắt/hoãn: ___; Treo: ___; gộp: khi CI xanh; ký hay trả: ___
```

- **Dòng đầu, đẩy công khai:** kho này ai cũng đọc được. Mục 1 và mục 2 của «Giới hạn đã biết» tả hai chỗ mà bản chính hôm nay vẫn có thể ghi sai giá. Có chữ ký mà thiếu dòng này thì máy ghi chữ ký và chưa đẩy.
- **Dòng hai, chữ «gộp: khi CI xanh»:** gửi nguyên là cho gộp luôn vào bản chính khi CI xanh. Chưa muốn gộp thì đổi thành «gộp: chưa».

## Sau khi anh ký

1. Máy ghi chữ ký vào hồ sơ.
2. Anh cho đẩy ở dòng đầu thì máy đẩy nhánh lên GitHub và mở PR. Chưa cho thì nhánh nằm lại trên máy này.
3. Anh để «gộp: khi CI xanh» thì máy gộp khi CI xanh.

Bản chính đã ghép vào nhánh và hồ sơ `gia-so-tran-dung-don-vi` đã đo lại, nên không còn lượt đo dài nào. Bản chính có thêm hàng khác trước lúc gộp thì phải ghép và xét lại.
