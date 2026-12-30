# Thiết kế — ket-ban-va-nhan-tin-khach (hàng ZL-8a)

Mở Hộp thư, «Tìm trên Zalo» và «Kết bạn» cho Đầu khách, chỉ với khách mình phụ trách. Không dựng màn mới, không thêm loại lời gọi nào tới Zalo: mọi thứ gửi đi dùng đúng đường của
ZL-2 và ZL-4.

## Cách làm

- **Thêm một vế vào luật «ai thấy cuộc này».** ZL-3 có ba vế: giữ căn của chủ nhà ấy, được giao tay, có quyền toàn sàn. Vế thứ tư: người ấy có vai Đầu khách, đang phụ trách liên hệ ấy, liên hệ là
  người mua hay người thuê, đã kiểm bằng một lần «Tìm trên Zalo» ra đúng người, và không đang là chủ nhà một căn nào. Luật nằm ở hàm `app.messaging_in_charge` mà kế hoạch ZL-3 đặt ra, mọi cửa cùng dùng; «Chưa giao» tính từ hàm ấy nên khách đã có người lo tự rời chỗ ấy.
  Câu «người phụ trách» của ZL-3 cũng thêm trường hợp này.
- **Vế giao tay tạm không áp trong lúc người ấy là khách mua.** ZL-3 cho Trưởng nhóm giao một người chưa nhận ra cho Đầu chủ. Khi người ấy được nhận ra là khách mua mà lần giao còn hiệu lực thì Đầu chủ đọc được tin khách mua bằng cửa sau. Lần giao không bị xoá, nên không phải huỷ thay Trưởng nhóm.
- **Mỗi dòng mang phía của nó (Hỏi-6),** theo bảng ở đầu hợp đồng. Ghi sẵn lúc dòng ra đời thay vì tính lại từ lịch sử căn, nên gộp liên hệ và xoá tin đăng không làm sai. Tin tới của người vừa bán vừa mua thì máy không đoán: chỉ Trưởng nhóm và Quản trị sàn đọc cho tới khi Trưởng nhóm gắn phía.
  Người viết thì máy biết vai, nên tin đi và ghi chú không phải chờ. «Chờ trả lời», «Xong» và thứ tự danh sách tính từ các dòng của từng phía; dòng giao và dòng gọi xác nhận luôn thuộc phía chủ nhà.
- **Không lưu ai được giao.** Quyền suy từ người phụ trách ở Liên hệ, như Hộp thư chủ nhà suy từ người giữ căn. Đổi người phụ trách thì cuộc đi theo ngay, không có bước chuyển nào để quên.
- **Cuộc trò chuyện nhận thêm khách mua.** Phép ghép tin với liên hệ ở ZL-2 chỉ nhận chủ nhà; hàng này cho nhận thêm liên hệ loại người mua, người thuê. Ghép bằng mã người Zalo đã thấy ở lần «Tìm trên Zalo», không bằng số người nhắn tự khai.
- **Dấu bạn bè gắn với ba thứ:** Zalo nào của sàn, số nào, người Zalo nào. Số đổi thì mời, nhắn trước và trả lời đều khoá tới khi tìm lại; sàn đổi Zalo thì cuộc cũ chỉ đọc. Khoá 30 ngày gắn với người Zalo nên không mất.
- **Khoá hay mở thì hỏi đúng hàm của ZL-3,** không thêm luật gộp riêng cho khách mua như bản nháp trước. Luật ZL-3 khoá sẵn và chỉ mở khi có căn cứ; với người chưa từng là chủ nhà, một bên của lần gộp được tìm ra là đủ. Luật chặt hơn đã cân: chỉ số của liên hệ được giữ, có từ trước lần gộp, mới mở được. Nó khoá hẳn ca thường gặp nhất: khách đổi số, sàn lập liên hệ mới theo số mới rồi gộp vào liên hệ cũ, và số cũ không còn Zalo.
  Với chủ nhà, ZL-3 có lối gọi xác nhận để gỡ; lối ấy cần số của người đang đứng tên căn, nên khách mua không dùng được. Giá của việc theo ZL-3: Trưởng nhóm gộp nhầm thì câu trả lời tới nhầm người (Hỏi-7).
- **Câu nhắc sau khi gộp.** Đầu cuộc trò chuyện hôm nay chỉ có tên khách, không có số và không có dấu của lần gộp; hai cuộc của cùng một khách đứng cạnh nhau với cùng một tên. `contacts` đã ghi `merged_into`, `removed_by`, `removed_at` ở liên hệ bị gộp, ZL-3 ghi số nào ra ai, nên câu nhắc chỉ đọc, không thêm bảng. Tắt khi có một tin sàn gửi sau lần gộp đã tới (tin bị từ chối hay chưa rõ không tính), riêng từng cuộc; nhiều lần gộp hay nhiều số thì lấy lần gộp gần nhất và số tìm ra gần nhất; suy từ tin, không lưu trạng thái đã xem. Số đuôi là ba số cuối, và chỉ hiện với người vốn mở được số của khách ấy (`app.contact_phones` trả số): Đầu khách phụ trách và Trưởng nhóm. Người khác đọc được cuộc, như Quản trị sàn, chỉ thấy ngày gộp và người gộp.
- **Câu nhắc khi thêm số cho khách đã từng gộp.** Ghi thẳng số mới vào liên hệ đã gộp, lúc khách đã nhắn từ số ấy, thì cuộc khoá mà không có lối mở nào: đã thử bỏ số, gỡ rồi tạo lại, gộp lại, đổi Zalo của sàn. Ghi số ấy thành liên hệ riêng, tìm, rồi mới gộp thì mở; thứ tự ấy cũng tránh được ca khoá khi khách đã gộp đổi số.
- **K chỉ thấy một câu cho mọi ca bị luật ấy khoá,** vì các câu của ZL-3 nói «số của chủ nhà», và ca khoá sau khi gộp chỉ có ở người từng là chủ nhà.
- **Tin đầu tiên** chỉ đặt được khi người ấy đã là bạn, hoặc đã tự nhắn tới sàn. Luật nằm ở cơ sở dữ liệu, không chỉ ở nút.
- **Trần của phía khách** đếm trong cùng giao dịch với việc được đặt, cạnh trần cả sàn, nên hai người bấm cùng lúc không vượt được. Đó là mức nhiều nhất, không phải phần để dành: Đầu chủ dùng hết 100 lượt thì phía khách cũng hết.
- **Dịch vụ Zalo (Hỏi-5).** Chủ kho duyệt cho dịch vụ theo việc làm được, ở Hỏi-4 của ZL-2; xem bảng dưới. Danh sách ấy chỉ nói về chủ nhà, nên mở cho khách mua là việc mới. Dịch vụ vẫn không biết một liên hệ là khách mua hay chủ nhà.

| | Đã duyệt: làm được thêm (nguyên văn) | Vẫn không làm được (nguyên văn) | Hàng này xin thêm |
| --- | --- | --- | --- |
| Khi báo về | «Ghi tin chủ nhà gửi tới, ghi kết quả của việc gửi, gắn cuộc với một liên hệ» | «Sửa hay xoá tin đã có, tạo tin đi, đụng ghi chú» | Ghi cả tin khách mua gửi tới; gắn cuộc với cả liên hệ là khách mua |
| Khi nhận việc | «Lấy chữ của đúng tin đang chờ gửi, hay đúng một số cần tìm» | «Lấy lịch sử cuộc, ghi chú, tên người bấm» | Tin đang chờ gửi và số cần tìm có thể là của khách mua; cả lời chào của đúng lời mời đang chờ, như ZL-4 với chủ nhà |
| Hỏi thêm hai câu | «Số này là liên hệ nào của sàn này. Người bấm còn giữ căn của chủ nhà này không» | «Đọc danh bạ, kho hàng, thành viên, hay bất cứ gì của sàn khác» | Một câu nữa: người bấm còn phụ trách khách này không |

Nguồn: trang sáu câu của ZL-2 (`f60f029a6`, chưa đẩy; bản chép ở issue 243, 24/12 08:48 giờ quốc tế). Chủ kho trả lời «Duyệt trang mới» cho cả trang, 11:07 ngày 24/12, không trả lời riêng câu này. Cột «Vẫn không làm được» giữ nguyên cho khách mua.

## Bảng quyền

Thêm một cột và nửa cột vào bảng của ZL-3, phần chủ nhà giữ nguyên:

| Việc, với cuộc của khách mua hay người thuê | Đầu khách phụ trách | Đầu khách khác | Đầu chủ, kể cả được giao tay | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- | --- |
| Xem, trả lời, nhắn trước | có | — | — | toàn sàn | toàn sàn |
| Ghi chú nội bộ, Xong, mở lại | có | — | — | toàn sàn | toàn sàn |
| Tìm trên Zalo, kết bạn, thấy dấu quan hệ Zalo | có | — | — | toàn sàn | — |
| Gắn phía cho dòng chưa rõ | — | — | — | toàn sàn | — |
| Đổi người phụ trách | — | — | — | ở Liên hệ, như hôm nay | — |

Đầu khách phụ trách chỉ đọc dòng phía khách mua; Đầu chủ giữ căn chỉ đọc dòng phía chủ nhà; Trưởng nhóm và Quản trị sàn đọc mọi dòng. Người có cả vai Đầu chủ và Đầu khách được cộng quyền của hai vai: giữ căn của ai và cũng phụ trách người ấy thì đọc và làm được cả hai phía, kể cả khi người ấy đang là chủ nhà.

Hôm nay Quản trị sàn không đọc được Liên hệ. Theo bảng này họ đọc được tên và tin riêng của mọi khách mua (Hỏi-1).

## Luật của ZL-3 mà hàng này đổi

Chủ kho đã duyệt phạm vi ZL-3 lúc 17:37 ngày 24/12; ZL-3 chưa có khái niệm «phía». Duyệt hàng này là đổi các luật sau của nó, sau khi ZL-3 đã chạy:

| Luật của ZL-3 (đọc ở `f504e1d6d`) | Hàng này đổi thành |
| --- | --- |
| Đầu khách không có Hộp thư (AC-1, AC-2) | Có, chỉ với khách mình phụ trách |
| Ai thấy cuộc thì đọc cả lịch sử, kể cả ghi chú (AC-4) | Giữ nguyên với người chỉ là chủ nhà. Người mang cả loại khách mua thì Đầu chủ chỉ đọc phía chủ nhà |
| Giao tay có hiệu lực tới khi Trưởng nhóm hay Quản trị sàn đổi | Thêm: tạm không áp trong lúc người ấy là khách mua |
| Người phụ trách là người giữ căn hay được giao tay | Thêm: Đầu khách phụ trách liên hệ |
| Khách mua nhắn tới thì vào «Chưa giao» (AC-6) | Chỉ khi chưa nhận ra, hay không có Đầu khách nào phụ trách |
| Trưởng nhóm tìm và mời, trừ khách mua (AC-2) | Thêm khách mua, tính vào phần lượt của phía khách |
| Dấu quan hệ Zalo: người giữ căn và Trưởng nhóm đọc (AC-2) | Thêm Đầu khách phụ trách, với khách của mình |
| Dòng gọi xác nhận: ai đọc được cuộc thì thấy (AC-12) | Thuộc phía chủ nhà, như dòng giao |
| «Chờ trả lời», «Xong» là một dấu cho cả cuộc | Với người vừa bán vừa mua: mỗi phía một dấu |
| Giao tay được mọi cuộc cho người có quyền trả lời | Giao mới một cuộc của khách mua thì bị từ chối (AC-6) |
| Dòng báo người chưa nhận ra ở Hộp thư của Đầu chủ | Thêm «Không phải chủ nhà của bạn thì nhờ Trưởng nhóm.» (AC-6) |
| Cuộc của người lạ khai số một khách mua: «Bản này chưa gắn được cuộc trò chuyện với khách mua.» | «Số này là của một khách mua trong sàn.», Trưởng nhóm có «Tìm trên Zalo», người được giao thấy «Nhờ Trưởng nhóm tìm.» (AC-6) |

Giữ nguyên, không sửa: luật khoá sau khi gộp và lối gọi xác nhận (AC-7, AC-12), hạn 30 ngày, hộp «Lưu thành liên hệ».

## Luật sản phẩm có phải đổi chữ không

Không cần. Chủ kho nhận Hỏi-5 ngày 24/12, và chữ của SP-1 vẫn đúng sau hàng này:

- SP-1 nói mọi truy vấn đi qua một cửa, dưới vai không sở hữu bảng. Hàm của dịch vụ vẫn đi qua `withCompany`, và vai `quy_hang_messaging` không sở hữu bảng nào.
- SP-1 không kể tên ngoại lệ nào, kể cả của ZL-1 và ZL-2. Hai lần mở ấy ghi ở quyết định 0093 và 0101, tệp luật giữ nguyên.
- Hàng này làm giống vậy: người dựng viết một trang quyết định nối tiếp 0101, chép lời chủ kho ở Hỏi-5, kể đúng các việc và câu hỏi hẹp mới. Trang 0101 ghi câu hỏi hẹp thứ ba phải có lời chủ kho; lời ấy là Hỏi-5.

Phần đọc luật lúc làm vẫn phải kiểm lại: hàng dựng ra mà dịch vụ cần đọc quá các việc ở Hỏi-5 thì dừng và hỏi chủ kho, không sửa chữ cho khớp.

Chủ kho muốn tệp luật nói thẳng ngoại lệ thì đây là câu soạn sẵn, thêm vào cuối «Vì sao» của SP-1, bằng commit riêng của chủ kho: «Dịch vụ Zalo của sàn là ngoại lệ có lời chủ kho (quyết định 0093): chỉ làm đúng những việc chủ kho đã duyệt, với tin của chủ nhà và của khách mua.»

## Rủi ro và cách chặn

| Rủi ro | Hậu quả | Chặn bằng |
| --- | --- | --- |
| Đầu khách đọc được tin chủ nhà | Lộ giá thật và ghi chú với chủ nhà | Đang là chủ nhà thì không vào vế thứ tư; dòng cũ mang phía chủ nhà thì không đọc được (AC-1, AC-7, AC-8) |
| Đầu chủ đọc được chuyện mua và ghi chú của Đầu khách | Lộ ngân sách của khách, Đầu khách mất khách | Phía của từng dòng; giao tay không áp cho khách mua (AC-6, AC-12) |
| Tin chưa rõ phía nằm chờ Trưởng nhóm | Đầu chủ hay Đầu khách trả lời chậm một người vừa bán vừa mua | Đầu chủ thấy «Có tin mới, Trưởng nhóm đang xem.»; Đầu khách không thấy gì, vì câu ấy cho biết khách mình vừa thành chủ nhà; Trưởng nhóm gắn bằng một lần bấm (AC-12) |
| Màn vô tình cho biết ai là chủ nhà | Đầu khách tìm thẳng chủ nhà | Hộp thư nói một câu chung cho mọi ca bị chặn (AC-8). Chỗ lộ có sẵn ở Liên hệ thì không sửa ở hàng này |
| Nhắn nhầm người sau khi đổi số | Lộ việc mua nhà của một khách | Dấu bạn bè gắn số, người và Zalo của sàn (AC-2) |
| Trưởng nhóm gộp nhầm hai khách | Câu trả lời tới nhầm người; Đầu khách bên được giữ đọc hết tin và ghi chú của khách kia | Chỉ Trưởng nhóm gộp được, hộp gộp hỏi hai người có là một không (ZL-3), câu nhắc trên ô viết (AC-2). Không chặn hẳn: Hỏi-7 |
| Phía khách dùng hết lượt | Đầu chủ không hỏi được chủ nhà | Mức nhiều nhất cho phía khách (AC-4) |
| Zalo khoá số của sàn vì mời nhiều | Mất kênh nhắn tin của cả sàn | Không tăng trần chung 20 lời mời; mỗi lời mời một lần bấm |
| Khách chưa tìm mà nhắn tới | Đầu khách không biết khách đã nhắn | Trưởng nhóm thấy ở «Chưa giao»; Hộp thư nói trước điều ấy (AC-6) |

<!-- <<<UX-SPEC-TEMPLATE -->
## Đặc tả UX

### 1. Luồng

- Suôn sẻ: Liên hệ, mở hồ sơ khách → «Tìm trên Zalo», thấy đúng người → «Kết bạn», sửa lời chào, «Gửi lời mời» → khách đồng ý → tìm lại: «Đã là bạn» → viết, «Gửi» → khách trả lời, tin hiện ở Hộp thư (điểm ra: Hộp thư)
- Biên: khách đã nhắn tới trước, khách đã là bạn sẵn, hết lượt của phía khách, khách vừa thành chủ nhà
- Lỗi & quay lại: tìm hay mời không xong → câu nói lý do, chữ còn nguyên → bấm lại; tin chưa đi → «Gửi lại»; mất quyền giữa chừng → chữ còn để chép → về danh sách

### 2. Kiểm kê màn

| Màn | MỘT việc của màn | Vào từ / ra tới |
|---|---|---|
| Hộp thư | Đầu khách: đọc và trả lời khách của mình | Mục «Hộp thư», hồ sơ liên hệ / hồ sơ liên hệ |
| Liên hệ | Đầu khách: biết khách nào chưa kết bạn và mời | Trình đơn / hồ sơ khách, Hộp thư |

### 3. Bảng trạng thái

Câu của «Tìm trên Zalo», «Kết bạn» và của tình trạng kết nối lấy đúng bảng chữ chung bản 4 của ZL-2, ZL-4. Dưới đây là phần riêng của phía khách.

<!-- <<<UX-STATE-TABLE -->
| Trạng thái | Màn | Hiển thị gì | Người làm gì tiếp |
|---|---|---|---|
| ST-inbox-khach-loading | Hộp thư | Khung xương của danh sách | Chờ |
| ST-inbox-khach-trong | Hộp thư | «Chưa có khách nào của bạn nhắn tới. Mở Liên hệ để mời khách kết bạn.» | «Mở Liên hệ» |
| ST-inbox-khach-error | Hộp thư | Câu lỗi chung, «Thử lại» | Thử lại |
| ST-inbox-khach-nhac | Hộp thư | «Khách chưa tìm trên Zalo mà nhắn tới thì Trưởng nhóm có thể thấy trước.» | Tìm khách trên Zalo |
| ST-inbox-khach-la-ban | Hộp thư | Khung cuộc trống, «Đã là bạn với Zalo của sàn.», ô viết | Viết, «Gửi» |
| ST-inbox-khach-da-moi | Hộp thư | «Đã mời kết bạn 24/12 · [Tên]» (Đầu khách thấy tên chỉ khi chính mình mời) rồi «Khách đồng ý thì nhắn được.» | Chờ, hoặc «Tìm trên Zalo» để xem lại |
| ST-inbox-khach-cho-tra-loi | Hộp thư | «Chờ trả lời» ở dòng và trong cuộc | Trả lời |
| ST-khach-chan | Liên hệ | «Không nhắn được cho liên hệ này từ Hộp thư. Nhờ Trưởng nhóm.» | Nhờ Trưởng nhóm |
| ST-inbox-khach-mat-quyen | Hộp thư | «Bạn không còn xem được cuộc trò chuyện này.» chữ đang viết còn để chép | Về danh sách |
| ST-inbox-khach-tin-dung | Hộp thư | «Chưa đi.» ở tin bị dừng vì hồ sơ khách vừa đổi, khi người gửi vẫn phụ trách khách | «Gửi lại» |
| ST-inbox-chua-ro-phia | Hộp thư, Trưởng nhóm | Dấu «Chưa rõ phía» ở dòng tin, hai nút «Về căn đang bán», «Về việc mua» | Bấm một nút; bấm lại để sửa |
| ST-inbox-cho-gan-phia | Hộp thư, Đầu chủ, và người có cả hai vai | «Có tin mới, Trưởng nhóm đang xem.» | Hỏi Trưởng nhóm |
| ST-inbox-giao-tam-dung | Hộp thư, Đầu chủ được giao tay | «Người này là khách mua. Trưởng nhóm lo tiếp cuộc trò chuyện này.» | Về danh sách |
| ST-inbox-giao-khach | Hộp thư, Trưởng nhóm | «Khách mua thì đổi người phụ trách ở Liên hệ.» | «Mở Liên hệ» |
| ST-inbox-chua-nhan-ra-dau-chu | Hộp thư, Đầu chủ | Câu của ZL-2, thêm «Không phải chủ nhà của bạn thì nhờ Trưởng nhóm.» | Tìm chủ nhà, hay nhờ Trưởng nhóm |
| ST-khach-tim-lai | Hộp thư, Liên hệ | «Số của khách đã đổi. Tìm lại trên Zalo trước khi nhắn.» | «Tìm trên Zalo» |
| ST-inbox-khach-vua-gop | Hộp thư | Trên ô viết: «Gộp từ hai liên hệ ngày 24/12, [Tên] gộp. Tìm ra người này bằng số đuôi 0xx. Chưa chắc là khách của bạn thì gọi trước.»; Quản trị sàn: cùng câu, bỏ vế số đuôi; ô viết và «Gửi» vẫn dùng được | Đọc lại tin cũ, gọi, hay gửi |
| ST-khach-them-so-da-gop | Liên hệ | Dưới ô số, khi liên hệ khách mua đã từng gộp: «Khách có số mới thì ghi số ấy thành liên hệ riêng, tìm trên Zalo, rồi nhờ Trưởng nhóm gộp.»; Trưởng nhóm thấy «… rồi mới gộp.», vì chỉ Trưởng nhóm gộp được | Tạo liên hệ riêng; hay vẫn lưu |
| ST-khach-dang-khoa | Hộp thư, Liên hệ | «Cuộc này đang khoá gửi. Nhờ Trưởng nhóm.», cho mọi lý do khoá khác của ZL-3; Trưởng nhóm thấy câu của ZL-3 | Nhờ Trưởng nhóm, hay gọi |
| ST-khach-zalo-thu-hai | Hộp thư, Liên hệ | «Số này ra một Zalo khác đang nhắn với sàn. Nhờ Trưởng nhóm.» | Nhờ Trưởng nhóm trả lời; hay ghi số ấy thành liên hệ riêng rồi tìm |
| ST-khach-sai-zalo-san | Hộp thư, Liên hệ | «Cuộc này thuộc số Zalo trước của sàn. Gọi khách, hoặc tìm lại trên Zalo.» | Gọi, hay «Tìm trên Zalo» |
| ST-inbox-so-khach-mua | Hộp thư, Trưởng nhóm và người được giao | «Số này là của một khách mua trong sàn.», Trưởng nhóm có nút «Tìm trên Zalo»; người được giao: «… Nhờ Trưởng nhóm tìm.» | Tìm để đưa cuộc sang Đầu khách |
| ST-khach-het-tim | Hộp thư, Liên hệ | «Hôm nay đã hết lượt tìm khách trên Zalo.» | Mai tìm tiếp |
| ST-khach-het-moi | Hộp thư, Liên hệ | «Hôm nay đã hết lượt mời khách kết bạn.» | Mai mời tiếp |
| ST-khach-het-ca-san | Hộp thư, Liên hệ | «Hôm nay sàn đã hết lượt tìm trên Zalo.» · «Hôm nay sàn đã hết lượt mời kết bạn.» | Mai làm tiếp |
| ST-contacts-cot-zalo | Liên hệ | Sáu chữ của cột «Zalo» ở ZL-4 cho khách của mình; «—» cho người khác | Lọc «Chưa tìm», đi lần lượt bằng «Sau» |
<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- Enter trong Hộp thư gửi tin, Shift+Enter xuống dòng, như ZL-2. Enter trong ô lời chào xuống dòng, chỉ nút mới gửi, như ZL-4.
- Dưới ô viết: «Gửi từ Zalo của sàn, khách không thấy tên bạn.»
- Lời chào có sẵn (Hỏi-4): «Chào anh chị, em ở sàn [Tên sàn]. Em xin kết bạn để tiện gửi căn phù hợp cho anh chị ạ.» Sửa được, tối đa 150 ký tự.
- Đầu chủ mở Hộp thư chỉ thấy thêm: một câu ở dòng báo người chưa nhận ra, câu «Trưởng nhóm đang xem» với người vừa bán vừa mua, và câu nói vì sao một cuộc được giao biến mất.

### 5. Xuất xứ component

| Component | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng) |
|---|---|---|
| Danh sách, khung đọc, ô viết | dùng | ZL-2 dựng |
| Khối người Zalo, ô lời chào, cột «Zalo» | dùng | ZL-4 dựng ở `messaging/ui` |
| Câu nhắc ở đầu danh sách | dùng | Dòng chữ phụ có sẵn |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: danh-sách-chi-tiết (master-detail)
Căn cứ: Hộp thư chủ kho chọn 08/12 («Lối A») và duyệt lại 24/12 ở ZL-2; hàng này không đổi khuôn, chỉ mở cho một vai nữa.

### 7. Thẻ việc

| Trường | Giá trị |
|---|---|
| Ai dùng | Đầu khách |
| Việc chính | Đọc và trả lời khách mình phụ trách |
| Tần suất | mỗi ngày nhiều lần |
| Số bản ghi | vài chục |
| Thiết bị | cả hai |
<!-- UX-SPEC-TEMPLATE>>> -->
