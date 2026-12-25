# Giới hạn đã biết, đọc cùng thẻ Cổng Bằng chứng

**Che chữ trước khi gửi Claude:**

- Người đã rời sàn mà chưa từng giữ, làm hay gọi trên căn nào của sàn: tên viết chữ thường, không đi sau tiếng xưng hô, có thể còn sót. Muốn che nốt thì cần một quyền mới, đọc tên mọi thành viên cũ của sàn. Hàng này không thêm quyền ấy; chủ kho định tuyến ở Cổng Bằng chứng. Ca giữ chỗ: `tests/db/goi-y-tra-loi-doc.db.test.ts`.
- Tên người thứ ba mà chủ nhà nhắc tới, viết chữ thường: không che. Tên viết không dấu trùng một chữ thường, biệt danh khác tên trong sổ và địa chỉ viết bằng chữ cũng có thể còn sót.
- Số viết bằng chữ, hay bị chữ chen giữa, trong một tin hay qua nhiều tin: không che.
- Số tài khoản, số giấy tờ dưới tám chữ số hoặc viết giống giá, khi quanh đó không có chữ nào trong danh sách chữ chỉ tài khoản và giấy tờ: không che. Máy nhìn 20 dòng phía trên câu trả lời.
- Số bàn không kèm mã vùng: tám chữ số thì che, trừ khi viết đúng kiểu giá tròn chục nghìn. Bảy chữ số thì che khi bắt đầu bằng 2 tới 9 và viết liền hay ngắt nhóm như số điện thoại; ngắt kiểu khác thì không che. Đứng ngay sau chữ và gạch nối thì bảy chữ số trở lên luôn bị che, ngắt kiểu nào cũng vậy; vì thế mã căn không có chữ số trước gạch nối mà đi liền với giá không kèm đơn vị cũng mất gợi ý.
- «tk», «ck», «mb» cũng là chữ của nghề (thiết kế, chiết khấu, mặt bằng). Máy chỉ bỏ qua khi mọi số dài quanh đó đều viết như giá, không đứng ngay sau, và gần đó không có chữ chỉ người hay nơi nhận tiền. Còn lại coi là nói về tài khoản. Số tài khoản viết giống hệt giá thì vẫn có thể còn sót ở những chỗ được bỏ qua ấy.
- Chiều ngược lại: quanh câu trả lời có chữ như vậy thì giá viết đủ số cũng bị che, nên không có gợi ý. Giá viết kèm «tỷ», «triệu» vẫn còn, trừ một ngoại lệ: giá ngắn đứng ngay sau mã căn cũng bị che. Chỉ mất gợi ý, không lộ gì.
- Hai số đứng sát nhau mà cộng lại đủ tám chữ số, như số căn rồi tới giá không kèm đơn vị, cũng bị che như số bàn; ở hai tin liền nhau thì cả câu không gửi. Giá thuê viết liền không dấu chấm cũng vậy. Chỉ mất gợi ý.

**Ai đọc lại được kết quả đã ghi (chủ kho có thể đổi ý):**

- Đầu chủ đã ghi kết quả cho một căn, sau đó căn sang tay người khác: người ấy vẫn được đọc lại đúng dòng mình đã ghi, chừng nào còn là Đầu chủ. Lý do: mạng rớt ngay sau khi ghi mà bấm lại thì màn phải nói «Đã ghi», không báo nhầm là chưa. Màn cuộc trò chuyện không hiện dòng ấy cho họ nữa. Muốn cắt hẳn thì được, đổi lại lần bấm lại ấy sẽ báo không ghi được.

**Công tắc của sàn:**

- Quản trị sàn tắt khi gợi ý đã hiện trên màn của người giữ căn: người ấy bấm thì kết quả vẫn được ghi. Lần bấm không gửi chữ nào ra ngoài; gợi ý biến mất ở lần đọc sau.
- Tắt đúng lúc một lượt đọc vừa bắt đầu: lượt ấy vẫn có thể gửi đi. Khe dài vài mili giây.
