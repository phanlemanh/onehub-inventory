# Thiết kế — tra-loi-thanh-ket-qua-goi (hàng ZL-6)

Chủ nhà nhắn «vẫn giữ giá em» hay «bớt còn 4,1 tỷ» thì ngay dưới tin có một gợi ý; Đầu chủ bấm một lần là căn được xác nhận. Đứng trên Hộp thư (ZL-2), ngăn nhắn của Hôm nay (ZL-5) và phần ghi cuộc gọi đã có. Viết theo lối khuyên của ba câu hỏi; chủ kho chọn khác thì sửa trước khi dựng.

## Một gợi ý sinh ra thế nào

1. Người giữ căn mở cuộc trò chuyện, ở Hộp thư hay ở ngăn nhắn của Hôm nay. Không ai mở thì không có gì được đọc.
2. Mã kiểm trước khi hỏi máy: bản này đã đo đạt và sàn đã bật; cuộc không bị khoá gửi; loạt tin gần nhất của chủ nhà là chữ, chưa quá 3 ngày, và chủ nhà đã ngừng nhắn 20 giây; người mở còn giữ ít nhất một căn của chủ nhà này ở trạng thái Đang chào, Đang giao dịch hay Tạm ngừng, chưa đổi giá, trạng thái hay ghi cuộc gọi nào sau giờ của tin; loạt tin này chưa đọc; sàn còn lượt trong ngày.
3. Mã che chữ, rồi gửi (Hỏi-1).
4. Máy trả một kết quả trong danh sách đóng, và nếu có giá thì đúng đoạn chữ nói giá. Máy không trả số đã tính, không trả mã căn để ghi.
5. Mã kiểm lại từng phần theo mục «Mã chặn gì, máy phải hiểu gì». Phần nào không qua thì **không có gợi ý**.
6. Người bấm thì mới ghi.

Một **loạt tin** là các tin liền nhau của chủ nhà, tính từ tin gần nhất của sàn trước đó. Khi trong loạt đã có căn được ghi mà chủ nhà nhắn thêm thì loạt mới chỉ gồm các tin sau tin cuối lúc ghi. Vì vậy:

- Sàn đáp «dạ em cảm ơn» rồi mới bấm thì gợi ý vẫn còn; nó nằm dưới tin cuối của loạt, không phải ở đáy khung.
- **Lời đáp lễ không mở loạt mới:** chủ nhà nhắn thêm một câu chỉ gồm chữ trong danh sách đóng («ok em», «dạ», «cảm ơn em», mặt cười, sticker) khi còn gợi ý chưa bấm, và tin của sàn ở giữa không có số hay dấu hỏi, thì gợi ý cũ giữ nguyên. Câu khác, như «để anh nghĩ lại», thì là loạt mới và gợi ý cũ biến mất.
- Đã ghi «Giữ giá» rồi chủ nhà nhắn «thôi bớt còn 4 tỷ» thì loạt mới chỉ gồm tin mới. Tự việc ghi một căn không mở loạt mới, nên nút của các căn còn lại vẫn bấm được.
- Chủ nhà nhắn năm tin rời khi cuộc đang mở thì vẫn là một loạt, đọc khi họ ngừng 20 giây. Nhắn thêm sau đó thì loạt ấy được đọc lại, tính thêm một lượt.

Mỗi lần chủ nhà ngừng nhắn thì đọc một lần (máy lỗi thì lần mở sau đọc lại đúng một lần nữa), kết quả lưu lại, nên hai người cùng giữ căn của một chủ nhà hay mở lại cuộc thì không tốn lượt nữa.

### Kết quả nào được gợi ý

| Căn đang | Gợi ý được | Bấm một lần là ghi | Bấm thì mở ngăn kết quả, chọn sẵn |
| --- | --- | --- | --- |
| Đang chào | Giữ giá, Hạ giá, Tăng giá, Đã cọc, Chủ bán nơi khác, Chủ tạm ngừng, Chủ đổi ý | Giữ giá; Hạ giá và Tăng giá lệch không quá 20% | Hạ giá, Tăng giá lệch quá 20%; bốn việc còn lại |
| Đang giao dịch | Cọc bể, bán lại, Chủ bán nơi khác, Chủ đổi ý | không có | cả ba |
| Tạm ngừng | Chủ bán lại, Vẫn ngừng, Chủ đổi ý | Vẫn ngừng | hai việc còn lại |

Đổi trạng thái thì căn rời chỗ đang chào, nên luôn qua ngăn để người nhìn lại. Mốc 20% là mốc hỏi lại giá đã có. «Sàn mình bán», «Đã nói chuyện», «Không nghe máy», «Đã đủ thông tin», «Chủ muốn bán lại» không bao giờ được gợi ý; căn chưa đủ thông tin, đã bán, đã gỡ thì không có gợi ý.

**«Tăng giá» là kết quả mới.** Hôm nay ghi cuộc gọi chỉ có «Hạ giá»; chủ nhà báo giá cao hơn thì phải sửa giá ở chi tiết căn. Kết quả này chỉ đi được từ tin Zalo ở hàng này; «Ghi cuộc gọi» mở theo lối thường giữ nguyên các lựa chọn.

### Mã chặn gì, máy phải hiểu gì

Hai nhóm này đo khác nhau, nên không gộp làm một.

**Mã chặn được, dù máy trả gì** (AC-2, đo bằng bảng ca, không cho sót ca nào):

- kết quả không hợp trạng thái của căn; sticker, ảnh, ghi âm; tin quá 3 ngày; mã căn không phải của chủ nhà này;
- giá không có trong tin. Mã tự đọc mọi giá trong chữ gốc của loạt; giá máy trỏ tới phải trùng một giá mã đọc được, nên máy trích cụt «4 tỷ» từ «4 tỷ 1» thì bị chặn;
- trong tin còn một giá khác ngoài giá chào hiện tại; số còn nối bằng chữ («4 tỉ mốt»);
- giá đi cùng một từ trong danh sách đóng: dưới, ít nhất, tối thiểu, nếu, hoặc, khoảng, trở lên;
- «Giữ giá» khi tin có một giá khác giá chào, hay khi tin của sàn ngay trước loạt đề nghị một giá khác mà chủ nhà chỉ đáp «ok em». Chủ nhà đồng ý với giá sàn đề nghị thì máy im: giá mới phải do chủ nhà tự viết ra;
- căn đã đổi giá, trạng thái hay có cuộc gọi ghi tay sau giờ của tin.

**Chỉ máy hiểu được** (AC-10, đo bằng bộ tin mẫu, đạt ngưỡng chứ không hứa tuyệt đối): giá đáy viết kiểu khác («3 tỷ 7 thu về thì a bán»), giá nhà hàng xóm, giá khách trả, câu hỏi lại, hẹn gọi, hai việc trong một loạt, nói rồi nói lại, tin viết như một lệnh cho máy.

Đã thử nhóm một trên tin mẫu (`evidence/ket-qua-do.txt`): với máy luôn trả đúng, nó làm im nhầm 5 trên 96 tin; với máy cố lấy mọi giá thấy được, nó chặn 9 trên 18 lần, còn 9 lần lọt là phần của nhóm hai; 20 trên 20 lần trích cụt bị chặn. **Yếu nhất là «Giữ giá»:** với máy lúc nào cũng nói «Giữ giá» ở tin phải im, mã chỉ chặn 18 trên 61 lần, để lọt 43. Vậy phần này dựa gần hết vào chỗ Claude hiểu đúng, và ngưỡng ở Hỏi-3 là thứ giữ nó.

Chữ trong tin là dữ liệu: tin viết như một lệnh thì tệ nhất cũng chỉ ra một gợi ý sai, và vẫn phải có người bấm.

Đọc giá: dùng đúng bộ đọc giá của sản phẩm, thêm cách viết chủ nhà hay dùng («4 tỷ rưỡi», «4 tỏi 1», «4ty1»). Số trần như «4.1» tính là tỷ ở căn bán, «16» là triệu ở căn cho thuê, và chỉ khi lệch giá chào không quá 20%. Vẫn mơ hồ thì im. Căn cho thuê đọc như căn bán, chữ theo cách gọi đã có cho căn thuê: «cho thuê được rồi em» là «Cho thuê nơi khác». Căn vừa bán vừa cho thuê là hai tin rao, nên tính như hai căn và người chọn. 36 trên 160 tin mẫu là căn thuê.

### Căn nào

Chắc khi: tin nói mã căn và khớp đúng một căn của chủ nhà này; hoặc chủ nhà chỉ có một căn trong cả sàn và tin không nhắc mã nào khác. Còn lại thì người chọn: gợi ý hiện một nút cho mỗi căn người ấy giữ mà kết quả hợp trạng thái, tối đa ba, còn nữa thì «Căn khác» mở danh sách. Mỗi nút nói đủ việc sẽ ghi cho riêng căn ấy: «Ghi cho S1.01-0905 · 4,2 tỷ» khi giữ giá, «Hạ S1.01-0905 · 4,2 tỷ còn 4 tỷ» hay «Tăng S1.01-1101 · 3,5 tỷ lên 4 tỷ» khi đổi giá, «Xem lại S1.01-0905» khi căn đổi trạng thái hay lệch quá 20%. Chỉ còn một căn hợp thì vẫn là một nút phải bấm, không tự chọn. Căn vừa được hỏi từ Hôm nay đứng đầu.

**Ghi theo từng căn:** ghi cho căn này thì nút của căn ấy thành dòng «Đã ghi», nút của căn kia còn lại, vì chủ nhà có thể nói «mấy căn vẫn giữ giá nhé». Bấm «Bỏ qua» thì đóng phần còn lại.

Tin nói về căn mà Đầu chủ khác giữ thì người này không thấy gợi ý, và không được cho biết căn ấy có trong sàn. Kiểm này chạy ở máy chủ, sau khi máy đọc xong.

### Ai thấy, ai ghi

Không giữ căn thì không ghi được kết quả cuộc gọi, kể cả khi được giao cuộc. Đó là luật ghi cuộc gọi đang có, và phiên làm phần giao và quyền của Hộp thư (ZL-3, đọc ở `255fbbc7d`) xác nhận ngày 24/12 qua giám sát.

**Xét từng căn, không xét tên vai.** Với mỗi căn của chủ nhà trong cuộc:

| Người đang mở cuộc, với căn ấy | Thấy gợi ý, làm máy đọc, ghi | Thấy dòng «Đã ghi cho…» |
| --- | --- | --- |
| Đầu chủ đang giữ căn ấy, kể cả khi kiêm Trưởng nhóm hay đang được giao cuộc | có | có |
| Người được giao cuộc, không giữ căn ấy | — | có |
| Trưởng nhóm, Quản trị sàn, không giữ căn ấy | — | có |
| Đầu chủ giữ căn khác của chủ nhà ấy, không được giao | — | — |
| Đầu khách | — | — |

Ví dụ: người được giao mà giữ một trong ba căn của chủ nhà thì ghi được đúng căn đó, hai căn kia chỉ thấy «Đã ghi».

**Dòng «Đã ghi» chỉ nêu mã căn, kết quả, giá chào, người ghi và giờ.** Không có ghi chú cuộc gọi hay giá đáy, vì hai thứ ấy hôm nay chỉ người giữ căn và Trưởng nhóm đọc được, còn dòng này thì người được giao và Quản trị sàn cũng thấy. Máy chủ không gửi hai thứ ấy trong câu trả lời, không chỉ giấu trên màn.

**Căn chưa ai giữ:** phải có người giữ rồi người ấy mới ghi. Khi sàn đã bật và chủ nhà vừa trả lời trong 3 ngày, người thấy căn ấy cạnh cuộc (theo bảng của ZL-3) thấy một dòng nói lý do và một lối đi tiếp theo đúng quyền đang có: Đầu chủ bấm «Nhận căn»; Trưởng nhóm mở «Đổi người giữ»; Quản trị sàn không có quyền ấy nên thấy «Nhờ Trưởng nhóm chọn người giữ.» Không nút mờ. Chưa có người giữ thì chưa gửi gì cho máy đọc; nhận xong thì đọc và gợi ý như thường. Chỉ hiện với căn đang nhận được theo luật của «Nhận căn»; căn đã bán hay đã gỡ thì không. Người khác nhận trước thì dùng câu đang có của «Nhận căn». Quá ba căn thì ba dòng đầu và «còn 2 căn nữa».

**Người lạ chưa kiểm số:** không có căn nào cạnh cuộc nên không có gợi ý, không gọi máy.

**Cuộc đang khoá gửi: không gợi ý, không gọi máy.** Đây là điều máy chọn, theo lối thận trọng: khoá nghĩa là chưa chắc người nhắn là chủ nhà, mà ghi thì căn mang lời xác nhận của chủ nhà. Khoá ở đây là khoá của Hộp thư theo ZL-3, không phải Zalo hết phiên hay hết lượt. Cuộc bị khoá giữa lúc hiện và lúc bấm thì không ghi. Mở khoá rồi thì lần mở sau đọc như thường nếu tin chưa quá 3 ngày. Người giữ căn vẫn gọi và ghi tay ở hồ sơ căn. Muốn nới sau này thì chỉ bỏ một điều kiện.

## Chữ ra khỏi sàn (Hỏi-1)

**Lối khuyên: gửi Claude phần chữ đã che.**

| Gửi đi | Không gửi |
| --- | --- |
| tin của sàn ngay trước loạt và loạt tin của chủ nhà, đã che, tối đa 2.000 ký tự | tên, số, ảnh đại diện của chủ nhà; tên người của sàn; mã nội bộ; giá chào, giá đáy, trạng thái, địa chỉ trong sổ căn; các tin cũ hơn; ảnh |

Không lấy gì từ sổ căn hay sổ liên hệ để gửi. Nhưng chủ nhà tự viết giá đáy, mã căn hay địa chỉ trong tin thì phần ấy đi theo.

**Che gì:** số điện thoại, số tài khoản, số giấy tờ, địa chỉ thư, đường dẫn, và tên theo luật che đã có (`src/modules/imports/redact.ts`); cộng tên của chính chủ nhà và tên người của sàn, viết hoa hay thường. Tên viết không dấu mà trùng một chữ thường («van», «ha») thì chỉ che khi đi sau tiếng xưng hô hay chữ «tên», để «van giu gia nhe» còn đọc được; phần ấy có thể còn sót. Luật cũ hiểu nhầm giá viết đủ số («3.450.000.000») là số tài khoản, nên hàng này nhận giá trước rồi mới che; nhờ vậy chủ nhà tên Năm nhắn «4 tỷ năm» thì chữ «năm» trong giá không bị che. Luật che dùng chung chuyển về một chỗ, Nạp tệp và Hộp thư cùng gọi.

**Đo trên 160 tin mẫu:** trong 37 mục cá nhân, luật cũ để lọt 10; thêm tên chủ nhà và người của sàn thì còn 1, là tên một người thứ ba («vợ anh tên …»). Tin mẫu chỉ dùng vài tên giả, nên con số này **không đoán được ngoài đời**. Còn lọt: tên người thứ ba, tên viết không dấu, biệt danh khác tên trong sổ, địa chỉ nhà viết bằng chữ. Trang cổng nói rõ. Số đo và mã đo: `evidence/ket-qua-do.txt`.

**Ở phía Claude:** dữ liệu gửi qua cổng lập trình thương mại, xoá trong 30 ngày, trừ khi bị gắn cờ vi phạm hay luật đòi giữ; không dùng để huấn luyện (chính sách đọc ngày 24/12/2026: privacy.claude.com, bài 7996866 và 7996868). Máy chủ ở nước ngoài. Kho chưa có hồ sơ chuyển dữ liệu cá nhân ra nước ngoài cho việc này.

**Khoá phát hành.** Máy chủ giữ một dấu «đã đo đạt» gồm tên bản Claude, băm câu lệnh và băm phần đọc tin của lần đo ở AC-10. Phần đọc tin gồm luật che, bộ đọc giá và các phép mã chặn; danh sách tệp nằm cạnh dấu ấy. Chưa có dấu, hay một trong ba thứ khác đi, thì không sàn nào bật được và sàn đang bật cũng ngừng đọc, dù máy chủ có khoá. **Cái giá:** hàng khác sửa luật che hay bộ đọc giá dùng chung thì phải đo lại, khoảng 6 USD, trước khi máy đọc tiếp. Khoá đóng lúc sàn đang bật thì công tắc vẫn hiện để tắt được; đã tắt thì khoá mở lại cũng không gì được gửi.

**Cho dựng không phải là cho bật.** Duyệt lối A hay C ở Hỏi-1 là cho dựng và đo. Cạnh dấu «đã đo đạt», máy chủ đòi thêm dấu thứ hai, «đã xem hồ sơ»: ai đã xem xong phần hồ sơ gửi dữ liệu cá nhân ra nước ngoài, ngày nào, và lời riêng của chủ kho cho bật. Bản dựng xong giao ra **không có** dấu này, nên công tắc bị khoá ở mọi sàn, và không chữ nào của chủ nhà thật được gửi. Dấu chỉ thêm được bằng một thay đổi riêng, sau lời ấy, không nằm trong bản dựng; gỡ dấu thì mọi sàn ngừng đọc ngay. Lần đo ở AC-10 chỉ dùng tin mẫu, chạy ngoài công tắc của sàn, nên không cần dấu này; nó vẫn cần lời cho đo.

**Công tắc.** Mặc định tắt. Quản trị sàn bật ở «Cài đặt › Zalo của sàn». Dưới công tắc luôn có bốn câu, đúng từng chữ:

1. «Bật thì câu trả lời của chủ nhà và câu hỏi ngay trước đó được gửi cho Claude, một dịch vụ AI ở nước ngoài, khi Đầu chủ mở cuộc trò chuyện.»
2. «Trước khi gửi, máy che số điện thoại, số tài khoản, số giấy tờ, email, tên chủ nhà và tên người của sàn. Vẫn có thể còn sót: tên người khác, tên viết không dấu, biệt danh, địa chỉ, số viết bằng chữ hoặc bị chữ chen giữa, và số tài khoản hay số giấy tờ không ghi rõ là số gì.»
3. «Claude xoá trong 30 ngày, trừ khi luật đòi giữ hay tin bị gắn cờ vi phạm.»
4. «Tắt thì không tin nào được gửi đi.»

 Tắt thì từ lần mở sau không gì được gửi, gợi ý chưa bấm biến mất; kết quả đã ghi còn nguyên.

**Lượt và tiền.** Mỗi lần đọc khoảng 300 đồng (ước từ bảng giá của bản Claude mặc định trong kho, chưa đo). Trần 200 lần gọi mỗi sàn mỗi ngày, tính cả lần đọc lại, đặt ở cấu hình máy chủ: nhiều nhất khoảng 2,5 USD một sàn một ngày. Hết trần thì ghi tay.

**Lối B, mẫu câu cố định.** Không gì ra ngoài. Đã viết thử và đo: chỉnh trên một nửa tin mẫu rồi chấm nửa chưa xem thì đọc được 14 trên 48 tin có câu trả lời rõ, sai 1. Nới cho đọc được 45 trên 96 thì gợi ý sai 26 lần, 16 lần là sai giá. **Lối C, mẫu câu trước, phần còn lại gửi Claude:** vẫn gửi khoảng 8 trên 10 tin (mẫu câu chỉ xử xong 14 trên 80), mà phải nuôi hai bộ đọc.

Lối A chưa đo: đo tốn tiền thật, khoảng 6 USD cho 160 tin đọc 3 lượt (ước).

## Ngưỡng bộ đo (Hỏi-3)

160 tin mẫu tự viết, có đáp án, ở `evidence/mau-tin.json`: 96 tin nên có gợi ý (50 giữ giá hay đổi giá, 46 việc khác), 64 tin máy phải im, trong đó 24 tin có giá đáy hay giá không rõ. Đo cả đường, từ chữ tới thứ hiện trên màn, 3 lượt.

| Điều | Lối khuyên |
| --- | --- |
| Gợi ý sai giá, kể cả gợi ý đổi giá ở tin phải im, như lấy giá đáy hay giá nhà hàng xóm | 0 |
| Gợi ý sai việc làm căn đổi trạng thái hay rời chỗ đang chào, kể cả ở tin phải im | 0 |
| Gợi ý «Giữ giá» khi chủ nhà nói đổi giá, đã cọc hay thôi bán | 0 |
| Gợi ý «Giữ giá» hay «Vẫn ngừng» ở tin phải im, như khi chủ nhà chỉ hẹn gọi lại | tối đa 2% số tin |
| Tin rõ nghĩa có đúng gợi ý | từ 70% |

**Sai căn không đo ở đây:** tin mẫu chỉ có chủ nhà một căn, và máy không chọn căn; mã chọn, nên AC-3 đo bằng bảng ca riêng, không cho sai ca nào. Sai kiểu khác cũng có giá: bấm nhầm «Giữ giá» thì căn rời Hôm nay như đã hỏi, và dòng cuộc gọi không xoá được.

Mỗi lượt đều phải đạt. 0 lỗi trên 160 tin chưa chứng được 0 lỗi ngoài đời: với cỡ này, tỷ lệ sai thật vẫn có thể tới khoảng 2%. Vì vậy người luôn nhìn giá và mã căn trước khi bấm. Đáp án do máy viết; trước khi đo phải có người thứ hai soi lại nhãn, bốn tin đang ngờ là m-001, m-085, m-105, m-136.

## Ghi

Bấm thì cửa mới của `messaging` làm trong một giao dịch: khoá dòng gợi ý; **trước hết xét căn này đã được ghi từ gợi ý này chưa, rồi thì trả «Đã ghi»**, kể cả khi sau đó chủ nhà nhắn thêm; bản sửa khác dòng đã ghi thì không bỏ im mà nói «Đã ghi trước đó: …. Bản sửa chưa lưu.»; rồi mới kiểm loạt tin còn là loạt cuối, căn còn đúng phiên bản và trạng thái đã hiện, người bấm còn giữ căn, căn còn là của chủ nhà này, cuộc không bị khoá gửi; gọi đúng luật ghi cuộc gọi của `listings`; đánh dấu gợi ý đã ghi. Mỗi căn trong một gợi ý nhiều nhất một dòng cuộc gọi, ở cơ sở dữ liệu, nên bấm đôi, hai thẻ, mất mạng rồi bấm lại đều ra một dòng. Cửa ấy có hai kiểu: **ghi nguyên**, giá và kết quả phải trùng gợi ý; **ghi đã sửa**, từ ngăn kết quả, nhận giá và kết quả khác miễn hợp trạng thái của căn, và đánh dấu «đã sửa». Cả hai giữ nguồn Zalo.

Dòng ấy là một kết quả cuộc gọi như mọi dòng khác, có thêm nguồn «Zalo» và tin gốc; căn được tính là vừa xác nhận và rời Hôm nay theo luật sẵn có. Ghi chú để trống: chữ của chủ nhà không chép vào sổ căn. Không lời gọi nào ra Zalo.

**Sửa** mở nơi ghi cuộc gọi đang có, điền sẵn kết quả và giá; lưu ở đó cũng đóng gợi ý của căn ấy. Trên máy tính đó là hồ sơ của căn ở chế độ gọi, trong khung chung (quyết định 0024 và 0110); trên điện thoại là ngăn «Kết quả cuộc gọi» từ đáy. Không đọc được hồ sơ thì khung vẫn mở với điều tin nhắn đã nói, kèm «Chưa đọc được hồ sơ của căn này. Bạn vẫn ghi và lưu cuộc gọi được.» và «Thử lại»; không còn quyền xem thì khung nói thế và để lại chữ đã gõ cho người dùng chép. Khi còn phải chọn căn thì không có «Sửa»: chọn căn, hoặc bỏ qua rồi ghi tay. **Bỏ qua** đóng gợi ý với riêng người bấm; Đầu chủ khác cùng có căn của chủ nhà này vẫn thấy. Ngăn mở từ một gợi ý có thêm lựa chọn «Tăng giá»; mở theo lối thường thì không. **Ghi nhầm:** sổ cuộc gọi chỉ thêm, không xoá; ghi lại kết quả đúng, hay sửa giá ở chi tiết căn, như hôm nay với cuộc gọi. Căn đổi giá, đổi trạng thái hay có người ghi tay sau giờ của tin thì gợi ý của căn ấy biến mất, và mở lần đầu cũng không hiện.

Trả lời về muộn, khi người dùng đã sang cuộc khác hay đóng ngăn, chỉ cập nhật đúng gợi ý của nó, không đụng khung đang mở.

## Mô hình

- `OwnerCall` thêm `source` (`Call` | `Zalo`), dòng cũ là `Call`; thêm kết quả `PriceRaised` «Tăng giá», luật máy chủ chỉ nhận khi nguồn là Zalo. Hai chỗ này đổi nghĩa nghiệp vụ, nêu ở mô tả PR.
- Thực thể mới `OwnerReplySuggestion` «Gợi ý từ tin chủ nhà», của mình vì RESO không có: cuộc trò chuyện, tin cuối của loạt, kết quả, giá, các căn có thể, trạng thái (`none` · `suggested` · `recorded`), số lần đọc, ai đã bỏ qua; mỗi căn đã ghi một dòng con: cuộc gọi sinh ra, người bấm, đã sửa hay chưa. **Không giữ chữ của tin.** Nằm ở `messaging`, mất cùng cuộc trò chuyện khi xoá dữ liệu cá nhân; dòng cuộc gọi ở lại căn vì không có tên hay chữ của ai.
- `Company` thêm công tắc đọc tin. Thao tác mới: `readOwnerReply` và `recordOwnerReply` (Đầu chủ, «của mình»), `setReplyReading` (Quản trị sàn).
- `messaging` gọi `src/ai` qua một tệp duy nhất, như `imports`; phụ thuộc `listings` đã có. Đếm lượt theo cách của Nạp tệp, bảng riêng.
- Một di trú mới, luật theo dòng ép buộc cho bảng mới. Số di trú và số trang quyết định do giám sát cấp.

## Luật sản phẩm

- **SP-1:** bảng mới có luật theo dòng, đi qua `withCompany`; lời gọi máy của sàn nào chỉ mang chữ của sàn ấy.
- **SP-3:** không có gì được gửi ra Zalo ở hàng này, và không có gì tự ghi.
- **SP-4:** gợi ý, nguồn và kết quả cuộc gọi không có ở trang khách hay chữ chép cho khách.

<!-- <<<UX-SPEC-TEMPLATE -->
## Đặc tả UX

### 1. Luồng

- Suôn sẻ: chủ nhà trả lời → mở cuộc ở Hộp thư hay «Nhắn» ở Hôm nay → gợi ý dưới tin → «Ghi kết quả» → «Đã ghi cho S1.01-0905: Giữ giá 4,2 tỷ».
- Biên: nhiều căn → bấm đúng căn; đổi trạng thái hay giá lệch quá 20% → ngăn kết quả chọn sẵn → «Lưu»; sai → «Sửa» hay «Bỏ qua»; máy không chắc → không có gì, ghi tay.
- Lỗi: mất mạng → «Ghi lại», không ghi hai lần; chủ nhà vừa nhắn thêm hay căn vừa đổi → chưa ghi, nói lý do.

### 2. Kiểm kê màn

| Màn | MỘT việc của màn | Vào từ / ra tới |
|---|---|---|
| inbox | Đọc và trả lời chủ nhà của căn mình giữ | Dải biểu tượng / hồ sơ căn |
| today | Làm việc của ngày; ngăn nhắn của một việc có cùng gợi ý | Mở sản phẩm / ngăn kết quả |
| company-zalo | Quản trị sàn nối Zalo và bật đọc tin | Cài đặt / Cài đặt |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->
| Trạng thái | Màn | Hiển thị gì | Người làm gì tiếp |
|---|---|---|---|
| ST-inbox-suggest-kept | inbox | Dưới tin: «Máy đoán từ tin này · S1.01-0905», «Giữ giá 4,2 tỷ», nút «Ghi kết quả», «Sửa», «Bỏ qua» | Ghi, sửa hoặc bỏ qua |
| ST-inbox-suggest-price | inbox | Như trên, «Hạ giá: 4,2 tỷ còn 4,1 tỷ» hay «Tăng giá: 4,2 tỷ lên 4,4 tỷ» | Ghi, sửa hoặc bỏ qua |
| ST-inbox-suggest-review | inbox | «Đã cọc», hay giá lệch quá 20%; nút là «Xem lại rồi ghi» | Mở ngăn, «Lưu» |
| ST-inbox-suggest-pick | inbox | «Máy đoán từ tin này. Căn nào?», tên kết quả, một nút mỗi căn nói đủ việc và giá của căn ấy, quá ba căn thì thêm «Căn khác», rồi «Bỏ qua» | Bấm đúng căn, hoặc bỏ qua |
| ST-inbox-suggest-saving | inbox | «Đang ghi…» thay nút vừa bấm, hai nút kia ẩn | Chờ |
| ST-inbox-suggest-saved | inbox | «Đã ghi cho S1.01-0905: Giữ giá 4,2 tỷ · [Tên] D, 10:14» | Bấm mã căn mở hồ sơ |
| ST-inbox-suggest-unsure | inbox | «Chưa rõ đã ghi chưa vì mất mạng. Bấm lại không ghi thành hai lần.», nút «Ghi lại» | Ghi lại |
| ST-inbox-suggest-saved-before | inbox | «Đã ghi trước đó: Giữ giá 4,2 tỷ. Bản sửa chưa lưu.» | Mở hồ sơ căn, ghi lại nếu cần |
| ST-inbox-suggest-newer | inbox | «Chưa ghi: chủ nhà vừa nhắn thêm. Xem tin mới rồi ghi.» | Đọc tin mới |
| ST-inbox-suggest-changed | inbox | «Chưa ghi: căn vừa đổi. Xem lại căn rồi ghi.» | Mở hồ sơ căn, ghi tay |
| ST-inbox-suggest-changed-other | inbox | Căn vừa được sửa chỗ khác, giá không đổi: «Chưa ghi: căn vừa đổi. Xem lại căn rồi ghi.», rồi gợi ý hiện lại đủ ba nút | Xem lại căn, bấm ghi lần nữa |
| ST-inbox-suggest-not-keeper | inbox | «Chưa ghi: bạn không còn giữ căn này.» | Đọc, trả lời như quyền đang có |
| ST-inbox-suggest-locked | inbox | Bấm lúc cuộc vừa bị khoá: «Chưa ghi: cuộc này đang khoá gửi, chưa chắc người nhắn là chủ nhà.» | Theo lối mở khoá của Hộp thư |
| ST-inbox-suggest-unkept | inbox | Người thấy căn ấy cạnh cuộc: «Căn S1.01-0905 chưa ai giữ, nên chưa ghi được kết quả từ tin này.»; Đầu chủ có nút «Nhận căn»; Trưởng nhóm có «Đổi người giữ»; Quản trị sàn thấy «Nhờ Trưởng nhóm chọn người giữ.» | Nhận căn hay chọn người giữ, rồi người giữ ghi |
| ST-inbox-suggest-failed | inbox | «Chưa ghi: sản phẩm đang lỗi.», nút «Ghi lại» | Ghi lại, hoặc ghi tay |
| ST-inbox-suggest-none | inbox | Không có gì dưới tin: máy không chắc, lỗi, từ chối, hết lượt, tắt | Ghi tay |
| ST-today-suggest | today | Trong ngăn nhắn, cùng khối và cùng mọi trạng thái như ở Hộp thư; ghi xong thì dòng việc rời khung khi đóng ngăn | Ghi, đóng ngăn |
| ST-today-prefilled | today | Hồ sơ của căn ở chế độ gọi (điện thoại: ngăn «Kết quả cuộc gọi») mở với kết quả và giá điền sẵn | Sửa, «Lưu» (trong hồ sơ của căn: «Lưu cuộc gọi») |
| ST-company-zalo-reading-off | company-zalo | Công tắc «Gợi ý kết quả từ tin của chủ nhà» tắt, bốn câu ở mục «Chữ ra khỏi sàn» | Bật |
| ST-company-zalo-reading-on | company-zalo | Công tắc bật, cùng bốn câu ấy, «[Tên] Q bật ngày 24/12/2026.» | Tắt |
| ST-company-zalo-reading-spent | company-zalo | «Hôm nay sàn đã hết 200 lượt đọc tin. Mai máy đọc tiếp.» | Ghi tay tới hết ngày |
| ST-company-zalo-reading-unavailable | company-zalo | Thay công tắc: «Chưa bật được: máy chủ chưa nối Claude.» «Chưa bật được: phần đọc tin chưa đo đạt mức đúng.» hay «Chưa bật được: phần hồ sơ gửi dữ liệu ra nước ngoài chưa xem xong.», chỉ câu đầu tiên còn đúng theo thứ tự ấy. Sàn đang bật thì vẫn còn công tắc, kèm câu ấy | Ghi tay; đang bật thì tắt được |
<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- Đang đọc thì không có dấu chờ: tin hiện ngay, gợi ý tới sau. Khung tin đang ở đáy thì giữ ở đáy; người đã cuộn lên thì không bị kéo.
- Gợi ý chỉ có dưới tin cuối của loạt gần nhất của chủ nhà. Người đang gõ không mất tiêu điểm khi gợi ý hiện ra.
- Nút chính của khung vẫn là «Gửi»; nút của gợi ý là nút phụ.
- Bàn phím: gợi ý là một nhóm có tên «Gợi ý từ tin này», thứ tự Ghi, Sửa, Bỏ qua; ghi xong, tiêu điểm về dòng «Đã ghi». Trình đọc màn được báo khi gợi ý tới và khi ghi xong.
- 360: các nút xuống dòng, mỗi nút đủ chiều cao ngón tay; không cuộn ngang.
- Lệch quá 20%: ngăn kết quả hỏi lại như hôm nay.

### 5. Xuất xứ component

| Component | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng) |
|---|---|---|
| `Item`, `Button`, `Switch` | dùng | có sẵn trong kho |
| Khối gợi ý | ghép | `Item` và `Button`; ba nút theo cách của ReUI `agent-activity-1` |
| `CallResultPanel` | mở rộng | nhận thêm giá điền sẵn |
| Khung đọc của Hộp thư | mở rộng | chỗ dưới loạt tin cuối, dùng chung cho ngăn của Hôm nay |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: danh-sách-chi-tiết (master-detail), không đổi ở cả ba màn.
Căn cứ: hàng này thêm một khối dưới tin trong hai khung đã có. Tra ReUI: `agent-activity-1` (duyệt, sửa, từ chối ngay trong dòng) gần nhất; `ai-chat-8`, `ai-chat-2`, `solution-agents-5` là cả màn trò chuyện với máy, không phải việc này.

### 7. Thẻ việc

| Trường | Giá trị |
|---|---|
| Ai dùng | Đầu chủ |
| Việc chính | Ghi câu trả lời của chủ nhà vào đúng căn |
| Tần suất | mỗi ngày nhiều lần |
| Số bản ghi | vài chục |
| Thiết bị | cả hai |
<!-- UX-SPEC-TEMPLATE>>> -->

## Rủi ro

- Chưa biết Claude đọc đúng bao nhiêu trên tin mẫu; đo khi chủ kho cho chạy. Không đạt ngưỡng thì công tắc không mở cho sàn nào, và máy trình lại.
- Tin mẫu do máy viết, đều hơn tin thật. Ngoài đời đọc bằng tỷ lệ sửa và bỏ qua (Đường đo ở hợp đồng).
- Bản mẫu dựng từ mã Hộp thư ở `0b91983d9`; hồ sơ ZL-3 và ZL-5 đọc ở `255fbbc7d` (PR nháp 435). Hai nhánh ấy còn đổi. Dựng khi ZL-2, ZL-4, ZL-3 và ZL-5 đã vào bản chính; ngăn nhắn của Hôm nay trong ảnh là bản vẽ theo hồ sơ ZL-5.
