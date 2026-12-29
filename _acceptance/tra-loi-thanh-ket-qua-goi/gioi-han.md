# Giới hạn đã biết, đọc cùng thẻ Cổng Bằng chứng

**Che chữ trước khi gửi Claude:**

- Tên người thứ ba mà chủ nhà nhắc tới: không che khi viết chữ thường. Viết HOA cũng còn sót khi trước tên không có tiếng xưng hô và tên không mở đầu bằng một họ. Tên viết không dấu trùng một chữ thường, biệt danh khác tên trong sổ và địa chỉ viết bằng chữ cũng có thể còn sót.
- Số viết bằng chữ, hay bị chữ chen giữa, trong một tin hay qua nhiều tin: không che.
- Số điện thoại, số tài khoản có chữ cái viết thay chữ số vì trông giống: che như số thật. Còn sót hai dạng. Một, số tài khoản hay giấy tờ dùng chữ giống số mà quanh đó không có chữ nào chỉ tài khoản, nhất là khi ngắt thành nhiều nhóm. Hai, số viết trùng khuôn một mã căn có tên toà.
- Mã cửa, mã cổng, mật khẩu: quanh câu trả lời có chữ nói tới (trong câu hỏi, trong câu trả lời, hay ba tin ngay trên) thì không gửi gì cả, nên không có gợi ý, dù mã viết kiểu gì và đứng ở đâu. Vài chữ còn nghĩa khác, như cửa, cổng, khoá, mã: máy không gửi khi gần đó còn một số không rõ là giá, diện tích, ngày, số căn hay số điện thoại. Còn sót khi không có chữ nào trong danh sách ở gần, hay khi chữ ấy còn nghĩa khác mà mã không có dạng một số như vậy. Chiều ngược lại: câu viết không dấu có chữ trùng mặt chữ cũng có thể không được gửi; chỉ mất gợi ý. Trong 160 tin mẫu, một tin không được gửi (m-150, hỏi mã cửa), và đáp án của nó vốn là không có gợi ý.
- Tên người của sàn trùng một chữ thường thì chữ ấy trong câu cũng có thể bị che, và nay danh sách tên gồm cả người đã rời sàn. Thử với một sàn mang 116 tên, ghép từ 58 tên phổ biến: 21 trong 160 tin mẫu bị che thêm một hai chữ, giá trong tin vẫn còn, một tin (m-093) mất chữ nói lên kết quả. Chỉ mất gợi ý. Với tên người dùng trong lượt đo thì không tin nào đổi.
- Người bị gỡ khỏi sàn rồi được mời lại bằng tên khác: sổ thành viên chỉ giữ tên mới. Tên cũ chỉ được che khi còn là tên người viết ở một tin trong chính cuộc ấy.
- Tên toà gồm toàn chữ cái giống chữ số, viết cách số căn bằng dấu cách, mà số căn có thêm chữ «A»: giá đứng sau có thể bị che nhầm. Chỉ mất gợi ý.
- Số tài khoản, số giấy tờ dưới tám chữ số hoặc viết giống giá, khi quanh đó không có chữ nào trong danh sách chữ chỉ tài khoản và giấy tờ: không che. Máy nhìn 20 dòng phía trên câu trả lời.
- Số bàn không kèm mã vùng: đếm theo số chữ số, ngắt nhóm kiểu nào cũng vậy. Từ tám chữ số thì che, trừ khi viết đúng kiểu giá tròn chục nghìn. Bảy chữ số bắt đầu bằng 2 tới 9 thì che. Đứng ngay sau chữ và gạch nối thì từ bảy chữ số là che.
- Ngoại lệ là mã căn đứng cạnh giá, vì cộng lại cũng bảy, tám chữ số. Máy giữ lại khi số đầu đọc được là tầng và số căn, và một trong hai điều: giá có phần lẻ, nằm cùng tin với mã căn; hoặc ngay sau giá là đơn vị tiền, khi ấy giá ở tin kế cũng được giữ. Số bàn nào viết giống hệt như vậy thì có thể còn sót.
- Có đơn vị tiền ngay sau mà giá vẫn có thể bị che; chỉ mất gợi ý. Vài ví dụ, không phải danh sách đủ: mã căn không kèm tên toà, cộng với giá đủ tám chữ số; mã căn bốn chữ số không kèm tên toà, giá ba chữ số không có phần lẻ; giá từ mười trở lên có hai số lẻ mà số cuối khác 0; giá nối liền mã căn bằng gạch nối, không khoảng trắng. Mã căn ghi cả số toà trước gạch nối thì không dính ví dụ nào ở đây.
- Không có đơn vị tiền ngay sau thì che thêm: giá có hai số lẻ kết thúc bằng 0; giá gửi ở tin ngay sau mã căn; giá đứng sát ngày hay giờ khi cộng lại đủ bảy chữ số. Giá hay ngày viết liền sau chữ và gạch nối cũng bị che. Chỉ mất gợi ý.
- «tk», «ck», «mb» cũng là chữ của nghề (thiết kế, chiết khấu, mặt bằng). Máy chỉ bỏ qua khi mọi số dài quanh đó đều viết như giá, không đứng ngay sau, và gần đó không có chữ chỉ người hay nơi nhận tiền. Còn lại coi là nói về tài khoản. Số tài khoản viết giống hệt giá thì vẫn có thể còn sót ở những chỗ được bỏ qua ấy.
- Chiều ngược lại: quanh câu trả lời có chữ như vậy thì giá viết đủ số cũng bị che, nên không có gợi ý. Giá viết kèm «tỷ», «triệu» vẫn còn. Chỉ mất gợi ý, không lộ gì.
- Hai số đứng sát nhau mà cộng lại đủ tám chữ số, như số căn rồi tới giá không kèm đơn vị, cũng bị che như số bàn; ở hai tin liền nhau thì cả câu không gửi. Giá thuê viết liền không dấu chấm cũng vậy. Chỉ mất gợi ý.

**Quyền đọc mới, chủ kho cho ngày 26/12/2026 («Che nốt»), nêu tên hàm để thấy lúc ký:**

- Hàm `app.reply_names_to_hide(mã cuộc trò chuyện)` trả đúng một cột: tên mọi người từng ở sàn, kể cả người đã khoá hay đã gỡ. Không mã người, không email, không ngày. Chỉ trả cho Đầu chủ đang giữ một căn của chính chủ nhà trong cuộc ấy, và chỉ tên của sàn đang chọn; ai khác gọi thì rỗng, và rỗng thì không gửi gì. Tên chỉ dùng để che trước khi gửi, không tới trình duyệt, không vào nhật ký.

**Ai đọc lại được kết quả đã ghi (chủ kho có thể đổi ý):**

- Đầu chủ đã ghi kết quả cho một căn, sau đó căn sang tay người khác: người ấy vẫn được đọc lại đúng dòng mình đã ghi, chừng nào còn là Đầu chủ. Lý do: mạng rớt ngay sau khi ghi mà bấm lại thì màn phải nói «Đã ghi», không báo nhầm là chưa. Màn cuộc trò chuyện không hiện dòng ấy cho họ nữa. Muốn cắt hẳn thì được, đổi lại lần bấm lại ấy sẽ báo không ghi được.

**Chủ nhà đang bán mà cũng tìm mua (chủ kho trả lời ở thẻ ký):**

- Nhắn cả hai chuyện trong một cuộc thì máy đọc cả lời mua ấy, đã che số và tên biết trước, và có thể gợi ý nhầm giá cho căn đang bán (chưa đo). Không có gì được ghi khi chưa ai bấm. Trước khi ZL-8 vào, máy không biết câu nào là lời mua. Vì vậy chưa bật cho sàn nào trước khi ZL-8 vào.
- Khoá tới khi ZL-8 vào (khuyến nghị), hay chấp nhận bật sớm: `___`

**Câu trả lời có kèm ảnh:**

- Chủ nhà gửi ảnh, ghi âm, tệp hay sticker rồi nhắn chữ ngay sau thì không có gợi ý, dù câu chữ đọc rõ: máy không xem được thứ gửi kèm, mà nó có thể nói khác câu chữ. Zalo trên điện thoại tách ảnh và chữ thành hai tin (chủ kho xác nhận ngày 28/12/2026), nên «gửi ảnh kèm một câu» luôn rơi vào ca này. Đầu chủ ghi tay như thường. Đây là lời AC-2 đã duyệt; ca giữ nó ở `tests/goi-y-tra-loi-loat.test.ts` và `tests/db/goi-y-tra-loi-doc.db.test.ts`.

**Chủ nhà nhắn chuyện mua (đọc từ mã ngày 28/12, chưa đo):**

- Người được ghi là chủ nhà của một căn mà nhắn về việc họ đi mua căn khác: máy vẫn đọc tin ấy như tin về căn của họ. Giá họ trả cho căn khác có thể thành gợi ý sai. Lời dặn máy bảo bỏ qua giá khách trả và giá nhà khác, và Đầu chủ phải bấm mới ghi; bộ 160 tin mẫu không có tin nào kiểu này. Cửa gửi còn khoá nên nay chưa có chữ nào tới Claude. Câu quyết nằm ở hàng ZL-8a.

**Công tắc của sàn:**

- Quản trị sàn tắt khi gợi ý đã hiện trên màn của người giữ căn: người ấy bấm thì kết quả vẫn được ghi. Lần bấm không gửi chữ nào ra ngoài; gợi ý biến mất ở lần đọc sau.
- Tắt đúng lúc một lượt đọc vừa bắt đầu: lượt ấy vẫn có thể gửi đi. Khe dài vài mili giây.
- **Tìm thấy ở lượt thử, đã sửa trước vòng chấm.** Bật công tắc, sang trang khác rồi bấm Quay lại của trình duyệt: màn nói «tắt» trong khi đang bật. Nay công tắc đọc lại khi hiện ra, khi thẻ được nhìn lại và khi có mạng lại.
- Có một trạng thái và một câu chưa nằm trong bảng trạng thái chủ kho đã duyệt: máy chủ không trả lời thì không vẽ công tắc, và ghi «Chưa rõ đang bật hay tắt. Tải lại trang để xem.». Trong lúc hỏi lại sau khi bấm Quay lại, chỗ công tắc trống một nhịp ngắn.
- Khi công tắc nhường chỗ cho câu «Chưa rõ…», người đang đứng bàn phím ở đó mất chỗ đứng, và trình đọc màn hình không tự đọc câu ấy.
- Công tắc không có lớp giữ chống bấm đúp: hiện ra đúng dưới ngón tay thì cú bấm thứ hai vẫn bật hay tắt. Bấm lại là về như cũ.
- Người khác bật hay tắt khi thẻ của mình vẫn mở và đang được nhìn: màn chỉ biết ở lần đọc sau.

**Sàn nối một tài khoản Zalo khác:**

- Cuộc trò chuyện của tài khoản cũ khoá gửi, nên từ lúc ấy tin ở đó không được đọc, không có gợi ý, và gợi ý đang hiện trên màn cũng không ghi được nữa. Chủ nhà nhắn tới tài khoản mới thì đọc và gợi ý như thường. Lúc bấm, màn vẫn nói câu chung của cuộc đang khoá gửi, không nói riêng là do đổi tài khoản.

**Gợi ý của máy (chủ kho có thể đổi ý):**

- Không ai sửa được chính gợi ý, và không ai gỡ được nó cho cả sàn: «Sửa» là sửa kết quả sắp ghi, «Bỏ qua» chỉ ẩn với người bấm. Đây là AC-4 của hợp đồng đã duyệt; trang Cổng Phạm vi không có câu riêng về điều này.
- Bấm «Bỏ qua» rồi tải lại trang ngay: lựa chọn vẫn tới máy chủ, nhưng nếu trang mới hỏi trước khi máy chủ ghi xong thì gợi ý có thể hiện thêm một lần. Mất mạng đúng lúc bấm thì gợi ý hiện lại, vì chưa có gì được ghi.
- **Tìm thấy ở lượt thử, đã sửa trước vòng chấm.** Bấm «Bỏ qua» rồi đóng và mở lại ngăn ngay: gợi ý hiện lại vì máy chủ chưa ghi xong. Nay màn nhớ việc bỏ qua cho tới khi máy chủ trả lời; máy chủ từ chối thì gợi ý hiện lại kèm lời báo.
- Bấm «Ghi kết quả» rồi đóng và mở lại ngăn trước khi máy chủ trả lời: nút có thể hiện lại trong lúc chờ. Bấm lần nữa không ghi hai lần: máy chủ chỉ nhận một kết quả cho mỗi gợi ý và căn. Đo ở `tests/db/goi-y-tra-loi-ghi.db.test.ts`, ca «twenty presses at once, of two screens».
- **Tìm thấy ở lượt thử, đã sửa trước vòng chấm.** Ghi xong một căn thì nút của căn kế hiện đúng chỗ ngón tay, và cú chạm thừa ghi luôn căn ấy; «Căn khác» cũng vậy khi bấm Enter hai lần. Nay nút vừa hiện không nhận cú bấm trong 0,6 giây đầu.
- **Tìm thấy ở lượt thử, đã sửa trước vòng chấm.** Gợi ý hiện hay mất làm nút «Gửi lại» của tin hỏng xê dịch. Dùng phần giữ của hàng ZL-7: danh sách tin hay khung quanh nó vừa đổi thì nút chờ khoảng 0,6 giây, dù nút có dời hay không.
- Khối gợi ý giữ nguyên mà cả danh sách xê dịch vì một tin phía trên đổi chiều cao: nút trong khối không được giữ. Chỉ «Gửi lại» được giữ khi danh sách đổi.
- Bấm «Gửi lại» trong khoảng 0,6 giây sau khi danh sách đổi: tin không đi và màn không báo gì, phải bấm lại.
- Danh sách đổi không dừng quá khoảng 2,4 giây thì nút nhận bấm lại, dù còn dời: cú bấm lúc ấy có thể gửi lại một tin hỏng khác trong cùng cuộc. Cảnh dựng: 20 trên 20 lượt. Chưa thấy lúc dùng thật.
- Bấm «Gửi lại» bằng phím Enter hay phím cách cũng phải chờ như bấm bằng tay.
- Lần đầu kéo lên tin cũ, trình duyệt mới tính chiều cao thật của từng tin: bấm «Gửi lại» ngay lúc vừa dừng tay có thể không ăn. Bấm lần nữa là được.
- **Tìm thấy ở lượt thử, đã sửa trước vòng chấm.** Bấm «Nhận căn» hai lần thì nhận luôn căn kế; đóng khung «Sửa» rồi chạm thêm một lần thì ghi luôn kết quả nằm bên dưới. Nay mọi nút dưới câu trả lời của chủ nhà đều chờ 0,6 giây sau mỗi lần khối ấy đổi, kể cả gợi ý hiện lần đầu. Ai bấm nhanh hơn thì phải bấm lại một lần.
- Câu trả lời có đường dẫn mà trong đó chữ dính liền số, đọc giống tên một toà nhà: tin ấy không có gợi ý, vì máy coi như chủ nhà nói về căn khác. Môi giới tự ghi kết quả như trước.

**Mở cuộc trò chuyện khi cơ sở dữ liệu lỗi:**

- Cơ sở dữ liệu lỗi ở phần đọc kết quả đã ghi thì cuộc trò chuyện không mở được, kể cả ở sàn chưa bật đọc tin. Chưa có bài đo. Máy không giấu lỗi này, vì mất dòng «Đã ghi» mà không ai biết thì người ta có thể ghi tay lần hai.

**Gộp hai liên hệ đúng lúc có người đang ghi:**

- Gộp hai liên hệ đúng lúc có người đang ghi kết quả gọi từ gợi ý, trên căn của một trong hai người ấy: cơ sở dữ liệu có thể huỷ việc gộp. Không ghi dở gì; hộp gộp vẫn mở và báo lỗi, bấm lại là được. Việc ghi cuộc gọi không mất. Đo trên Postgres ngày 28/12 ở một phiên khác của đợt; hàng này chưa có bài đo.

**Câu báo khi mất kết nối đúng lúc ghi (dè dặt hơn sự thật):**

- Kết nối tới cơ sở dữ liệu đứt đúng lúc chốt lần ghi: màn nói «Chưa rõ đã ghi chưa», kể cả khi thật ra đã ghi hoặc chưa ghi. Bấm «Ghi lại» gửi đúng lần bấm cũ, máy chủ nhận ra; sổ cuộc gọi không có dòng thứ hai. Đo ở `tests/db/goi-y-tra-loi-ghi.db.test.ts`, ca «stored, and the answer of the database lost».
- Đã «chưa rõ» một lần rồi bấm lại mà người ấy không còn quyền, hoặc cuộc trò chuyện không còn: màn vẫn nói «Chưa rõ đã ghi chưa», không nói lý do mới (`src/modules/messaging/ui/inbox/press.ts`). Có từ trước hàng này, chưa có bài đo.

**Chữ đang gõ trong khung «Sửa» (chủ kho chọn ở thẻ, chưa ai nhận):**

- Trên máy tính, đang gõ mà bấm nút Quay lại, mở cuộc trò chuyện khác hay bấm nút khác của gợi ý thì khung hỏi một câu, như mọi hồ sơ. Chọn «Bỏ thay đổi» thì chữ ấy mất. Khi màn tự đóng mà không hỏi được (hết phiên, cuộc không còn của mình) thì chữ còn trong cuộc trò chuyện để chép.
- Hai lúc người dùng mất giá mới, giá chốt và ngày bán đang gõ: bị đổi vai mà vẫn còn đăng nhập, khi Hộp thư thành «Không đủ quyền», lối ra «Về trang đầu»; và tự tải lại hay đóng trang. Chưa bấm lưu thì không có gì bị ghi. Đã bấm lưu mà mất câu trả lời rồi mới tải lại: lần lưu đã tới máy chủ thì dòng «Đã ghi» hiện lại và sổ có đúng một cuộc gọi; chưa tới thì sổ chưa có gì, gợi ý hiện lại như lúc đầu và giá đã gõ thì mất (đo ở máy tính, 1440). Tải lại đúng lúc lần lưu còn đang gửi rồi bấm ghi lần nữa: sổ vẫn chỉ có một cuộc gọi, theo lần tới trước; lần sau được báo giá đã ghi (ca «an edit still on the way and the offer pressed again» ở tests/db/goi-y-tra-loi-ghi.db.test.ts). Đo ở cơ sở dữ liệu, chưa đo trên trình duyệt. Ô viết tin và ghi chú của Hộp thư đang như vậy. Màn «Không đủ quyền» đã duyệt (`ST-inbox-forbidden`, `_acceptance/hop-thu-doc-va-tra-loi/design.md`), còn việc mất chữ thì chưa. Hết phiên, mất căn, cuộc bị khoá gửi hay gợi ý đổi thì chữ còn để chép, kèm mã căn và nút bỏ. Màn hết phiên và màn mất quyền đọc cuộc thì không nêu mã căn, vì lúc ấy người xem không còn được đọc căn; gõ dở hai căn thì hai ô ở đó trùng tên.
- Lưu hai lần liền nhau, lần sau gửi đi khi lần trước chưa trả lời, mà có một ô giống hệt nhau (cùng giá chốt, khác ngày): lần trước ghi xong thì ô giống nhau ấy thôi hiện để chép. Giá trị ấy đã được ghi; các ô khác nhau vẫn còn.

**Đổi sàn khi một lần bấm còn đang chờ:**

- Người của hai sàn, là quản trị ở sàn cũ mà không phải ở sàn mới, bấm công tắc ở thẻ còn vẽ cho sàn cũ: màn nói «không có quyền» thay vì tải lại trang. Không sàn nào bị bật.
- Đổi sàn ngay trong thẻ khi lần bấm chưa có câu trả lời: màn có thể hỏi lại bằng dấu của sàn cũ, bị từ chối, rồi trang của sàn mới tải lại một lần. Chữ đang gõ dở ở sàn mới có thể mất. Hết khi hàng `doi-san-tai-lai-va-che-the` vào.
- Bảng «Ghi cuộc gọi» dùng chung với Bảng hàng: kết quả về sau khi đã đổi sàn thì lời báo vẫn có thể nêu mã căn của sàn cũ. Có từ trước hàng này.
- Ngăn «Nhắn» ở Hôm nay đóng vì đổi sàn: trang có thể đọc lại thừa một lần. Hết khi hàng `doi-san-tai-lai-va-che-the` vào.

**Giữa hai sàn (thông tin, không phải lỗi):**

- Với Trưởng nhóm, người đọc mọi cuộc của sàn mình, cuộc trò chuyện và kết quả đã ghi chỉ có một lớp ngăn với sàn khác: luật theo dòng của cơ sở dữ liệu. Đó là thiết kế chung của kho. Tin nhắn, gợi ý và lần ghi có hai lớp. Bỏ từng lớp rồi đo: `rang/pha-bang.mjs`, E8.

**Lượt đo trên trình duyệt:**

- Lượt chạy có cơ sở dữ liệu tắt nút của công cụ Next.js ở góc màn (`playwright.db.config.ts`). Nút ấy chỉ có ở máy chạy thử và nằm đè lên «Lưu»; người dùng không bao giờ thấy.

**Chờ phần khác của sản phẩm:**

- Căn cho thuê: sổ căn của cả sản phẩm chưa ghi được một căn là để thuê, căn nào cũng là căn bán. Cách đọc giá tháng và ba nhãn riêng của căn thuê («Cho thuê nơi khác», «Chủ cho thuê lại», «Cọc bể, thuê lại») đã có, đã đo ở thẻ gợi ý, khung «Sửa» và dòng «Đã ghi»; nhưng hôm nay chưa ai gặp được trên màn. Khi sổ căn có loại giao dịch thì chỉ đổi một chỗ đọc.
- Trang khách là hàng 17, chưa có. Bài đo giữ chỗ bằng cách đòi trang ấy trả «không tìm thấy»: ngày trang chạy thì bài đỏ, nhắc phải tìm lại các chữ nội bộ ở đó.
- Máy chủ chưa có khoá Claude: tin hiện, ghi tay và gửi tin được đo ở cửa của máy chủ và cơ sở dữ liệu. So thời gian trên màn thì đo với năm kiểu hỏng còn lại, vì máy chủ thử của lượt chạy luôn có một khoá giả. Nhật ký lúc bỏ khoá cũng vì vậy chưa soi: khi ấy không lời gọi nào đi.
