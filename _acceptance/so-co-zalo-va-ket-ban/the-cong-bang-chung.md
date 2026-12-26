# Thẻ Cổng Bằng chứng: Tìm chủ nhà trên Zalo và mời kết bạn

Đầu chủ ghi số chủ nhà, bấm «Tìm trên Zalo» thì biết số ấy có Zalo không, rồi tự bấm gửi lời mời từ Zalo của sàn. Mời được ở Bảng hàng, Liên hệ và Hộp thư. Đồng nghiệp cùng giữ căn thấy ai đã mời, ngày nào.

**Vòng hai: bị chặn vì bộ chấm, không có phép nào đỏ**

Không mục nào dưới đây làm mất hay lộ dữ liệu, và không mục nào gửi lời mời tới nhầm người. 

**Cách trả lời:** mỗi ô «Anh chọn» có một mã, từ 1.1 đến 6.12. Anh trả lời được một lần cho mọi ô, chỉ nêu mã ô nào anh muốn khác lời khuyên. Riêng Mù-1 và 1.2 cần câu trả lời riêng trong dòng ký. Nên đọc hai ô ấy và 1.1 trước.

## Trước hết: một phép đo lượt này không đọc được

**Không lần nào có đủ 16 phép cùng được ghi là đạt.** Vòng hai chạy hai lần trên đúng một bản. Lần đầu hụt một phép, lần chạy lại hụt một phép khác. Mỗi phép hụt đều được ghi là đạt ở lần còn lại.

- **Đồng nghiệp thấy dấu đã mời, không mời lại trong 30 ngày**
  - Lần đầu, 19:36: Đạt, được ghi nhận
  - Lần chạy lại, 21:16: **Hụt:** chạy xong và đạt lúc 21:57, nhưng kết quả nộp lên bị hỏng nên không được ghi nhận
- **Mọi kết cục khác nói đúng sự thật**
  - Lần đầu, 19:36: **Hụt:** chạy xong và đạt lúc 20:01, hỏng cùng kiểu
  - Lần chạy lại, 21:16: Đạt, được ghi nhận

Lỗi nằm ở bộ chấm, không ở sản phẩm: máy nộp nhầm đoạn cuối nhật ký của lần chờ trước. Kết luận chung giữ là «bị chặn», không đổi thành «đạt».

**Phần nào vẫn có kết quả ở lần chạy lại:** bài của phép hụt ở tầng cơ sở dữ liệu cũng chạy trọn trong một phép khác của chính lần này, và đạt. Trong đó có hai ca giữ «một lần bấm, một lời mời». **Phần nào không:** bài trên trình duyệt cho hai người bấm cùng lúc và cho dấu đã mời ở hai màn thì không phép nào khác chạy thay. Bài ở Hộp thư thì có.

**Nên biết thêm:** hai ca trên trình duyệt của chính phép này từng đỏ ở máy khác, ngoài vòng chấm: bấm «Gửi lời mời» ngay sau khi sửa lời chào thì cú bấm không ăn, không gửi gì. Đang tìm gốc; phải rõ trước khi phát hành. Chi tiết ở «Giới hạn khác nên biết».

- **Mù-1. Phép «đồng nghiệp thấy dấu đã mời»**
  - Lối đi và giá: **Ghi hạn chế:** ký được ngay; hồ sơ giữ dấu là lượt chấm cuối không có kết quả máy cho phép này.**Dựng bàn đo:** chưa ký, chấm lại, thêm khoảng 100 phút. Vẫn có thể vướng lỗi ấy: giám sát đo được khoảng 4% mỗi phép dài.**Trả lại:** chưa ký, vòng dừng ở đây.
  - Lời khuyên: Ghi hạn chế

## Chi tiết: hai nhật ký gốc

Hai nhật ký đều kết bằng mã thoát 0. Bản chép nằm trong hồ sơ, thư mục _acceptance/so-co-zalo-va-ket-ban/evidence/:

- e5-lan-dau.txt, lần đầu, phép «mọi kết cục».
- e4-lan-chay-lai.txt, lần chạy lại, phép «dấu đã mời».
- Phép chạy thay ở tầng cơ sở dữ liệu là E7: nhật ký ghi 6 tệp, 154 ca, đều đạt. Nhật ký không in tên từng ca; danh sách ca của sáu tệp ấy trên đúng bản này cũng là 154, và có hai ca kể trên.

## Một chỗ chưa đạt trọn tiêu chí

Tiêu chí 5 hứa: khi chưa rõ lời mời cũ đã đi chưa, phải tìm lại trên Zalo rồi mới mời được. **Có một tình huống chưa giữ trọn lời hứa ấy.**

- **Khi nào:** chủ nhà có hai số, người trên Zalo gắn với số thứ hai. Lời mời tới người ấy đã quá 30 ngày, hoặc chưa rõ đã đi chưa. Đầu chủ bấm «Tìm trên Zalo», máy chỉ hỏi số thứ nhất và không thấy ai.
- **Đầu chủ thấy gì:** nút «Kết bạn» với người ở số thứ hai mở lại, dù chưa ai hỏi lại Zalo về người đó.
- **Xấu nhất:** chủ nhà nhận hai lời mời từ Zalo của sàn. Mỗi lời mời vẫn do một người tự bấm; máy không tự gửi. Không gửi nhầm người, không lộ hay mất dữ liệu.

Giới hạn này đã ghi vào hợp đồng trước vòng hai. Người chấm của lần chạy lại xếp nó là chưa đạt đúng tiêu chí 5, mức vừa. **Nếu không có phép bị hụt ở Mù-1 thì kết luận cũng là «chờ anh quyết», không phải «đạt».** Mới thấy khi đọc mã, chưa dựng lại.

- **1.2. Chủ nhà có hai số**
  - Lối đi và giá: **Ghi giới hạn:** ký được ngay. Sửa ở một hàng sau, cùng lượt với 4.1 và 4.2, **trước khi nối Zalo thật ở bản phát hành**. Lúc ấy anh thử Zalo thật lại một lần.**Trả lại để sửa ngay:** chưa ký. Phải sửa phần cơ sở dữ liệu, anh thử lại Zalo thật, rồi chấm lại trọn vòng.
  - Lời khuyên: Ghi giới hạn

## 1. Nên đọc trước trong các ô còn lại

- **1.1 Nút «Tìm trên Zalo» khi số gõ chưa đủ, trên điện thoại**
  - Người dùng gặp gì: Nút trông cao 28, rộng 102 điểm. Phần chừa quanh nút để ngón tay chạm cao 44 điểm, đủ mức sản phẩm đang theo.
  - Đã đo tới đâu: Số trên lấy từ ảnh chụp khổ 360 và từ mã. **Bài kiểm chưa canh nút này.** Hồ sơ từng ghi rằng đã có bài đo vùng chạm 44; câu ấy chưa đúng với nút này. Bốn tình huống khác cũng chưa có bài đo tràn ngang: chưa nối Zalo ở Bảng hàng, chưa nối ở Liên hệ, cột «Zalo», liên hệ không phải chủ nhà của căn mình giữ. Bốn chỗ ấy không có nút nào của Zalo.
  - Lời khuyên: Nhận. Thêm bài canh ở hàng sau.

## 2. Năm chỗ khác ảnh duyệt, anh đã nhận

Lời anh ở phiên giám sát, 19:34 ngày 26/12: «Nhận như hiện nay». Không cần chọn lại.

1. Hộp thư, đầu cuộc trò chuyện: dòng dưới tên là mã căn; có nút «Xong».
2. Hộp thư, sau khi mời: còn ô trả lời kèm câu «Chưa gửi được lúc này.»
3. Hộp thư, danh sách: dòng đang mở không tô nền; lúc đang tìm thì không có ba thẻ «Đang mở», «Chờ trả lời», «Đã xong».
4. Liên hệ: nút lọc của cột «Zalo» bị cắt khi cả bảng chỉ có chữ ngắn, vẫn bấm được. Sửa ở hàng sau.
5. Bảng hàng: trình đơn của chủ nhà xếp «Sửa» trước «Tìm trên Zalo».

## 3. Khác ảnh duyệt, anh chưa thấy

### 3.1 Điện thoại: nút của Zalo thấp hơn, và «Tìm trên Zalo» sát mép trái

Các nút trông cao khoảng 28 đến 30 điểm thay vì 44; phần chạm quanh nút vẫn 44. Dưới ô số đang gõ, nút nằm sát mép trái thay vì thẳng cột với ô số. Ở máy tính thì thẳng cột. Khoảng cách từ dòng chủ nhà tới khối Zalo lệch vài điểm.

**Lời khuyên:** nhận chiều cao nút; chỗ sát mép trái sửa ở lượt sau.

### 3.2 «Đang tìm…» có vòng quay

Ảnh duyệt chỉ có chữ.

**Lời khuyên:** giữ, vì cho biết máy còn đang làm.

### 3.3 Hộp thư, lúc soạn lời chào

Có thêm nút «Thôi». Câu «Gửi từ Zalo của sàn, chủ nhà không thấy tên bạn.» nằm dưới ô thay vì trong ô, số đếm chữ sang bên trái. Ở máy tính, dòng bên danh sách còn nút «Kết bạn», mở đúng lời chào đang soạn.

**Lời khuyên:** giữ.

### 3.4 Hộp thư trên điện thoại, ngay sau khi mời

Thông báo «Đã gửi lời mời kết bạn…» che gần hết ô trả lời cho tới khi tự tắt. Cuộc chưa có tin ghi «Chủ nhà nhắn tới Zalo của sàn thì tin hiện ở đây.» ở đầu khung, thay cho «Chưa có tin nào.» ở cuối khung.

**Lời khuyên:** giữ: lúc ấy chưa nhắn được, nên ô bị che không cản việc gì.

### 3.5 Hộp thư trên máy tính, khi chưa chọn cuộc nào

Khung «Chọn một cuộc trò chuyện để đọc.» nền trắng, có biểu tượng, chữ đậm hơn. Dòng chủ nhà không có «số đuôi».

**Lời khuyên:** giữ: theo Hộp thư anh đã ký.

Không phải khác biệt để chọn: ảnh đại diện là vòng tròn có chữ vì người thử không có ảnh; tên, số, căn, ngày là dữ liệu thử; phần quanh khối Zalo theo bản chính hôm nay (cột trái, thanh dưới, tên sàn, «Lịch sử» của căn). Vì có thêm cột trái và cột «Zalo», ở máy tính khổ 1440 bảng Liên hệ phải kéo ngang mới thấy «Ngày tạo»; gập cột trái thì vừa.

## 4. Khi số của chủ nhà đổi

Số của chủ nhà đổi khi màn đang mở: Bảng hàng, Liên hệ và danh sách Hộp thư nay bỏ kết quả của số cũ. Sáu chỗ dưới đây vẫn có thể còn chữ của số cũ. **Không chỗ nào gửi được lời mời nhầm người:** máy chủ chặn lúc bấm.

- **4.1 Nhóm «Số khác» trong Hộp thư**
  - Người dùng thấy gì: Chủ nhà có hai số, một số vừa đổi: còn nói theo kết quả của số trước. Mới đọc mã
  - Lời khuyên: Nhận, sửa ở hàng sau, cùng lượt với 1.2, vì đều phải sửa máy chủ và anh phải thử Zalo thật lại
- **4.2 Cuộc đã có tin, số đổi thêm lần nữa sau khi tìm**
  - Người dùng thấy gì: Câu «Số này không có Zalo…» còn đó tới khi tìm lại hay mở lại trang. Mới đọc mã
  - Lời khuyên: Nhận, sửa ở hàng sau, cùng lượt với 1.2, vì đều phải sửa máy chủ và anh phải thử Zalo thật lại
- **4.3 Số mới trùng ba số cuối với số cũ**
  - Người dùng thấy gì: Người của số cũ còn trên màn trong lúc chờ máy chủ của sàn trả lời, rồi mất hẳn
  - Lời khuyên: Để như vậy: trang không giữ trọn số nên không so được
- **4.4 Số đổi đúng lúc đang tìm, chủ nhà mới về tay sau khi trang đã mở**
  - Người dùng thấy gì: Câu của số cũ có thể còn trên màn
  - Lời khuyên: Để như vậy: rất hiếm, đóng hồ sơ hoặc tìm lại là hết
- **4.5 Số đổi hai lần liền, lần hỏi ở giữa máy chủ không trả lời**
  - Người dùng thấy gì: Câu của số trước có thể còn trên màn
  - Lời khuyên: Để như vậy: rất hiếm, đóng hồ sơ hoặc tìm lại là hết
- **4.6 Sàn ngắt tài khoản Zalo cũ, nối tài khoản khác, trang vẫn mở sẵn**
  - Người dùng thấy gì: Còn hiện điều đã biết bằng tài khoản cũ. Bấm gửi thì báo «Chưa đi: Sàn đã đổi số Zalo.»
  - Lời khuyên: Để như vậy: tải lại trang là hết

## 5. Đã làm ngoài mười hai tiêu chí

- **5.1 Tin nhắn hay ghi chú không đi được sau khi đã sang cuộc khác thì có thông báo «Cuộc trò chuyện với [Tên]: …». Bản chính hôm nay im lặng**
  - Ở đâu: Hộp thư
  - Nếu bỏ ra: Người gửi không biết tin chưa đi
  - Lời khuyên: Giữ
- **5.2 Dịch vụ Zalo còn bản cũ thì tin nhắn báo «Chưa đi: Zalo của sàn chưa làm được việc này.»**
  - Ở đâu: Hộp thư
  - Nếu bỏ ra: Hiện câu chung hơn
  - Lời khuyên: Giữ
- **5.3 Bấm hay chạm đúp không còn gửi nhầm tin nhắn. Tiêu chí chỉ hứa điều này cho lời mời**
  - Ở đâu: Hộp thư
  - Nếu bỏ ra: Lỗi gửi nhầm trở lại; ba hàng khác đang dựa vào khoá này
  - Lời khuyên: Giữ
- **5.4 Có kết nối lại thì nút «Gửi» chờ 0,6 giây mới nhận bấm**
  - Ở đâu: Hộp thư
  - Nếu bỏ ra: Như 5.3
  - Lời khuyên: Giữ
- **5.5 Dòng của hồ sơ đang mở rời bộ lọc thì «Trước», «Sau» vẫn đi tiếp từ chỗ cũ. Tiêu chí chỉ hứa ở Liên hệ**
  - Ở đâu: Bảng hàng, Đã gửi
  - Nếu bỏ ra: Phải tách riêng cho Liên hệ
  - Lời khuyên: Giữ
- **5.6 Bảng Liên hệ không còn chậm theo số chủ nhà. Ngay sau một lần nạp lớn vẫn có thể mất khoảng 6 giây**
  - Ở đâu: Liên hệ
  - Nếu bỏ ra: Bảng chậm khi sàn đông chủ nhà
  - Lời khuyên: Giữ
- **5.7 Zalo không nói rõ quan hệ thì người đã biết là bạn vẫn ghi «Đã là bạn». Bảng anh duyệt ghi «chưa rõ» và cho mời**
  - Ở đâu: Cả ba nơi
  - Nếu bỏ ra: Bạn cũ bị hỏi mời lại
  - Lời khuyên: Giữ. Đổi lại, người đã huỷ kết bạn chưa mời lại được tới khi Zalo nói rõ

## 6. Phần nhẹ

- **6.1 Tài liệu khái niệm ghi sai quyền xem quan hệ Zalo**
  - Hệ quả: Màn không khác gì; máy đang dùng đúng quyền. Người làm hàng sau có thể hiểu nhầm
  - Lời khuyên: Sửa chữ ở lượt sau
- **6.2 Con số 20 lời mời mỗi ngày có thêm một bản chép không ai đọc**
  - Hệ quả: Không ai gặp. Đổi ở bản chép thì không có tác dụng
  - Lời khuyên: Dọn ở lần sửa máy chủ kế tiếp
- **6.3 Chữ nút «Gửi lời mời» lấy chung với nút mời thành viên**
  - Hệ quả: Hôm nay giống nhau. Đổi chữ bên kia thì nút này đổi theo
  - Lời khuyên: Tách ở lượt sau
- **6.4 Chạy các phép cạnh nhau có thể làm một phép báo hỏng oan**
  - Hệ quả: Chỉ mất giờ chạy lại, không cho qua nhầm
  - Lời khuyên: Sửa ở lượt sau
- **6.5 Khung Hộp thư, bảng Liên hệ và bộ lọc không được máy tự so trạng thái trước khi chụp**
  - Hệ quả: Người chấm ảnh vẫn đã xem từng khung
  - Lời khuyên: Bổ sung ở lượt sau
- **6.6 Một dòng ghi chú trong công cụ chụp ảnh nằm lệch chỗ**
  - Hệ quả: Không ai gặp
  - Lời khuyên: Bỏ qua
- **6.7 Vài bài đếm lời mời ngay khi màn ghi «Đã mời», không chờ dịch vụ Zalo làm xong mọi việc**
  - Hệ quả: Bài kiểm trên màn có thể không thấy một lời mời thừa đi ra muộn hơn. Chưa lượt nào thấy gửi thừa, kể cả lần anh thử thật sáng 26/12. Có sáu chỗ như vậy: hai người bấm cùng lúc (hai chỗ), bấm đúp ở Bảng hàng, bấm đúp ở Hộp thư, và hai ca chủ nhà có hai số. Ở tầng cơ sở dữ liệu có bài riêng, đếm thẳng số lời mời được ghi nên không phụ thuộc thời điểm: cùng một lần bấm gửi hai lần, và hai người bấm cùng lúc với hai mươi chủ nhà, mỗi lần đều chỉ một lời mời
  - Lời khuyên: Ghi giới hạn, siết các chỗ này ở hàng sau
- **6.8 Trang đọc lại danh sách đúng lúc một lần tìm trên Zalo sắp xong**
  - Hệ quả: Suy từ mã, chưa thấy xảy ra. Tên và câu báo vừa hiện có thể biến mất. Bấm «Tìm trên Zalo» lại hoặc tải lại trang là có lại. Đang soạn lời chào thì ô soạn đóng, chữ đã gõ còn nguyên. Không gửi nhầm, không gửi thừa
  - Lời khuyên: Nhận, sửa ở hàng sau
- **6.9 Tài liệu khái niệm còn ghi cuộc trò chuyện chỉ đổi liên hệ khi Trưởng nhóm gộp**
  - Hệ quả: Màn không khác gì. Từ hàng này còn một lối nữa: liên hệ cũ đã bị xoá và không còn là chủ căn nào, thì cuộc sang liên hệ mới khi Đầu chủ tìm thấy người ấy. Người làm hàng sau có thể hiểu nhầm ai nhận tin và ghi chú cũ
  - Lời khuyên: Sửa chữ ở lượt sau, trước khi làm tiếp phần Hộp thư
- **6.10 Một ghi chú trong mã nói rộng hơn quyền thật khi đọc kết quả tìm và mời**
  - Hệ quả: Không ai gặp; quyền thật vẫn chặt
  - Lời khuyên: Sửa chữ ở lượt sau
- **6.11 Bài kiểm ở Liên hệ «danh sách tải lại giữa lúc soạn thì người nhận không đổi»**
  - Hệ quả: Bài trên trình duyệt không làm danh sách tải lại thật, nên chưa chứng được điều này ở Liên hệ. Có bài riêng của khối Zalo đo đúng việc ấy và đạt
  - Lời khuyên: Nhận, siết bài ở hàng sau
- **6.12 Bài kiểm «sáu chỗ cùng câu, cùng ngày»**
  - Hệ quả: Bài đọc từng chỗ, chưa so đủ sáu chỗ với nhau và với ngày mời thật. Một màn ghi ngày khác thì có thể không bị phát hiện. Chưa thấy chỗ nào sai
  - Lời khuyên: Nhận, siết bài ở hàng sau

Vòng một còn nêu ba bài kiểm yếu: bài tìm số đủ trên màn, bài từ chối mời khi hết phiên, và bài đếm đủ tình huống. Cả ba đã được siết trong bản đang chấm.

## 7. Kết quả từng tiêu chí

- **1. Tìm được ở mọi nơi có số**
  - Kết quả: Đạt
- **2. Không thấy, lỗi, chậm, hết lượt đều nói rõ**
  - Kết quả: Đạt. Trừ sáu chỗ ở nhóm 4
- **3. Một lần bấm là một lời mời, đúng người, đúng chữ**
  - Kết quả: Đạt
- **4. Đồng nghiệp thấy dấu, không mời lại trong 30 ngày**
  - Kết quả: Lượt này không có kết quả máy, xem Mù-1; lượt đầu đạt
- **5. Mọi kết cục khác nói đúng sự thật**
  - Kết quả: Đạt. Trừ chủ nhà có hai số, ô 1.2
- **6. Chưa nối Zalo thì không hiện gì thừa**
  - Kết quả: Đạt
- **7. Đúng người, đúng sàn**
  - Kết quả: Đạt
- **8. Tên, ảnh, số, lời chào không nằm lại**
  - Kết quả: Đạt
- **9. Không hàng loạt, không tự gửi**
  - Kết quả: Đạt
- **10. Một khối, bốn khổ, mọi tình huống**
  - Kết quả: Đạt. Trừ các chỗ đã khai ở nhóm 1, 2 và 3
- **11. Zalo thật**
  - Kết quả: Đạt. Anh thử 06:47–06:50 ngày 26/12, đạt cả sáu bước. Sau đó anh chọn «Khỏi thử lại» (14:26 ngày 26/12). Phần màn đổi sau buổi ấy chỉ được chứng bằng Zalo giả, 11 cảnh; phần máy chủ nói chuyện với Zalo không đổi
- **12. Bảng Liên hệ cho biết ai chưa mời, đi lần lượt được**
  - Kết quả: Đạt

## Ba điều chưa biết về Zalo thật

- **Chủ nhà mời sàn trước**
  - Đoán sai thì người dùng thấy: Màn ghi «Chưa kết bạn với Zalo của sàn.» hoặc «Zalo của sàn đã mời, đang chờ trả lời.» thay cho «Người này đã mời kết bạn với Zalo của sàn.» Trường hợp sau phải đồng ý trên điện thoại giữ số của sàn
- **Người chặn tìm bằng số**
  - Đoán sai thì người dùng thấy: Màn nói Zalo từ chối lần tìm, không nói người ấy chặn. Không gắn nhầm ai
- **Hạn mức thật của Zalo**
  - Đoán sai thì người dùng thấy: Zalo chặn sớm hơn 100 lần tìm và 20 lời mời thì tìm bị từ chối, mời thì hiện «Chưa rõ lời mời đã đi chưa.» Mời quá mức còn có thể làm số của sàn bị hạn chế

## Giới hạn khác nên biết

- Ghi nhầm số ở một liên hệ rồi mới ghi sang đúng người thì cuộc trò chuyện vẫn nằm ở liên hệ cũ. Sàn chưa chuyển được, tạm thời chỉ gọi điện.
- Tới khi có hàng ZL-3, số mới do chính người trong cuộc trò chuyện đưa vẫn mở lại được lối mời, màn không nhắc gì.
- Zalo không trả lời lúc gửi thì không ai biết lời mời đã đi chưa. Màn bắt tìm lại trước khi mời tiếp. Zalo vẫn không nói rõ mà mời lần nữa thì chủ nhà có thể nhận hai lời mời.
- Lời mời chưa rõ của chủ nhà có hai số: tìm ra người ở số kia thì mời được ngay người ấy, nên có thể có hai lời mời ở hai tài khoản.
- Bấm «Gửi lời mời» rồi rời trang mà lời mời không đi thì không có thông báo. Mở lại chủ nhà ấy thì màn nói đúng và lời chào còn nguyên.
- Trong 0,6 giây từ lúc hộp lời chào hiện ra, cú bấm «Gửi lời mời» không có tác dụng, để bấm đúp không gửi luôn.
- Tìm lại cùng một số mà Zalo trả về người đang gắn với liên hệ khác: màn vẫn nói về người tìm được trước, không nhắc.
- Hai người dùng chung một Zalo mà xoá một người thì liên hệ của người kia bị nhắc xoá mãi. Chưa có cách báo «không phải người này».
- Xoá dữ liệu của một người từng có trên Zalo thì vài chủ nhà khác trở về «Chưa tìm», màn không giải thích.
- Xoá một liên hệ thì các lần đã tìm và đã mời người ấy hôm nay thôi tính vào hạn mức ngày.
- Một lần trên máy khác, bấm «Tìm trên Zalo» ở ô thêm chủ nhà mà màn đứng im. Chạy lại đều đạt, **chưa biết nguyên nhân**. Gặp lại thì bấm thêm lần nữa, không gửi gì.
- Phép so ảnh với bản chính đỏ một lần lúc 15:20 ngày 26/12, phần chủ nhà khi sàn chưa nối Zalo, khổ 360. Lặp lại 21 lần đều đạt, **chưa rõ gốc**.
- Hai ca của phép «đồng nghiệp thấy dấu đã mời» (ket-ban-da-moi, dòng 60 trên CI của PR 455, dòng 81 ở máy M6-01 lúc quá tải) đỏ cùng một kiểu: bấm «Gửi lời mời» ngay sau khi sửa lời chào thì cú bấm không ăn. Hộp còn mở, chữ còn nguyên, không có câu lỗi, không gửi gì; bấm lại thì được là suy từ mã, chưa đo. Có thể cùng gốc, **đang tìm; phải rõ trước khi phát hành**.
- Bài kiểm «Tìm trên Zalo» ở Bảng hàng: một lần đỏ ngày 26/12 ở lượt ghim của hàng khác, khổ 414. Điểm bấm lệch khớp số cuộn của trang nằm sau; vì sao trang cuộn thì **chưa rõ, chưa dựng lại được**. Menu đứng yên trên màn, không có gì được gửi đi. Lặp riêng 8 lần ở Mini M6: đạt cả 8. Trên máy này, đúng bản đang chấm: đạt 16/16. Sửa bài sau 31/12.
- Hôm nay sản phẩm chưa có trang khách, nên điều «trang khách không có tên, ảnh Zalo» đo bằng cách mở mọi trang mà không đăng nhập. Có trang khách thì phải đo lại.
- Khi đưa lên phải theo thứ tự: dịch vụ Zalo trước, sản phẩm và cơ sở dữ liệu sau. Ngược thứ tự thì có chủ nhà hiện «chưa rõ» tới lần tìm sau.

## Giới hạn nhỏ, hiếm gặp

- Dấu đã mời ghi nhầm không sửa hay xoá bằng tay được, chỉ tìm lại. Anh duyệt 25/12.
- Số bị gỡ khỏi chủ nhà đúng lúc đang tìm số ấy thì màn nói «Zalo không trả lời.», dù Zalo đã trả lời. Bấm tìm lại là đúng.
- Cùng một lần tìm hỏng, Bảng hàng và Liên hệ nói rõ hơn Hộp thư ở hai trường hợp: sàn vừa đổi số Zalo, dịch vụ còn bản cũ. Hộp thư chỉ nói «Chưa tìm được. Bạn thử lại.»
- Mỗi lần tìm từ Hộp thư, sàn hỏi Zalo thêm một câu: đã là bạn chưa. Vẫn tính một lượt tìm.
- Lời mời chưa rõ đã đi chưa, hay đã quá 30 ngày, thì trong Hộp thư phải tìm lại đúng người ấy trước khi tìm số thứ hai của chủ nhà.
- Nút tìm lại ở Bảng hàng và Liên hệ luôn dùng số thứ nhất. Lời mời chưa rõ mà người ấy ở số thứ hai thì câu hỏi về lời mời có thể chưa tự gỡ được.
- Đang ghi «đang chờ trả lời» cho lời mời gửi từ điện thoại của sàn mà lần tìm sau không đọc được quan hệ thì nút «Kết bạn» mở lại, đúng bảng anh duyệt.
- Chủ nhà có hai người trên Zalo, đúng lúc màn không đọc lại được quan hệ: thẻ của người thứ hai có thể ghi dấu đã mời của người thứ nhất. Máy chủ xét lại lúc bấm nên không gửi nhầm. Mới đọc mã.
- Ô thêm chủ nhà: đã tìm thấy, quá hai phút mới tìm lại mà lần sau hỏng thì kết quả đầu mất. Không gửi gì sai.
- Ô thêm chủ nhà: gõ thiếu số, bấm tìm, rồi gõ đủ và tìm lại thì câu nhắc «cần 10 chữ số» còn nằm đó tới khi lưu hay huỷ. Mới đọc mã.
- Đóng hồ sơ một căn rồi mở lại đúng căn ấy thì trang không đọc lại chủ nhà. Có từ trước hàng này.
- Hộp thư: bấm «Gửi lại» một tin rồi sang cuộc khác mà không gửi được thì thông báo không nêu là cuộc nào.
- Tên và ảnh Zalo tìm từ Liên hệ và Bảng hàng bị xoá khỏi cơ sở dữ liệu 2 phút sau khi xong việc. Bộ nhớ đệm ảnh của trình duyệt nằm ngoài lời hứa này.
- Xoá dữ liệu của một người đúng lúc cuộc trò chuyện đang chuyển sang liên hệ khác: sản phẩm tự làm lại tối đa ba lần, rồi nói là chưa xoá.
- Xoá một người đúng lúc hai liên hệ khác của họ đang được gộp: một bên bị huỷ, không ghi dở, bấm lại là được.
- Một liên hệ đã gỡ có thể được nêu là «mang cùng số» dù số khác, khi cùng một tài khoản Zalo từng nhắn ở cả hai. Trưởng nhóm xem tên và số cuối trước khi xoá.
- Vừa bị nhắc xoá vừa bị gộp cùng lúc, hoặc mất câu trả lời của lần xoá: liên hệ còn lại chỉ được nhắc khi mở lại trang.
- Bài quét «không tự gửi» đọc từng tệp, không lần theo sang tệp khác. Việc máy đọc hồ sơ Zalo có hai lớp giữ; bỏ một lớp thì bài không thấy gì đổi.
- Bộ chụp ảnh trong hồ sơ Hộp thư đã ký còn chờ câu cũ «Đã thấy trên Zalo.» Ai chụp lại về sau thì cảnh ấy đỏ cho tới khi đổi câu chờ.

## Cách làm người dựng tự chọn, không có trên trang anh duyệt

- Sửa lời chào rồi bấm «Thôi» hay Esc thì hỏi «Bỏ thay đổi?»
- Hết phiên hay hết quyền giữa lúc soạn: lời chào đã sửa còn đó để chép.
- Đang soạn lời chào mà về danh sách Hộp thư thì «Kết bạn» mở lại đúng chữ ấy.
- Hết lượt hay hết phiên thì trong «…» có dòng ổ khoá nói lý do, thay vì mục «Tìm trên Zalo» biến mất.
- Không đọc được quan hệ thì ô của cột «Zalo» để trắng.
- Đổi sàn hay đổi người ngay trên trang thì Bảng hàng và Liên hệ dựng lại từ đầu.
- Quyền xem số chủ nhà không còn kèm quyền đọc kết quả một lần tìm.
- Các bài cũ đã ký về số thao tác, bảng quyền và câu «Đã thấy trên Zalo.» của Hộp thư đổi kỳ vọng, vì hàng này thêm một quyền, một bảng và các cửa mới.

## Ba câu mới trên màn, anh chưa xem

- «Cuộc trò chuyện với [Tên]: …», khi tin hay ghi chú không đi sau khi đã sang cuộc khác.
- «Chưa đi: Các việc trước chưa xong.», khi lời mời hết giờ chờ các việc Zalo khác của sàn.
- «Chưa đi: Zalo của sàn chưa làm được việc này.», khi dịch vụ Zalo còn chạy bản cũ.

## Cách chấm

Vòng một không đạt đúng một phép: hai cảnh chụp nhầm tình huống, ảnh không khớp ảnh anh duyệt. Bản chấm vòng hai chỉ sửa phép đo và hồ sơ, không đổi sản phẩm. Các phép chạy cạnh nhau trên ba cơ sở dữ liệu thay cho nối đuôi; không phép nào đổi điều nó đo.

Lần đầu của vòng hai bị chặn vì một phiếu kết quả nộp nhầm đuôi nhật ký; phép ấy chạy xong và đạt, nhưng máy không nhận phiếu thiếu dấu. Vòng hai được chạy lại gần trọn trên đúng bản ấy; ba phép soát khuôn và màu của giao diện giữ kết quả vòng một, vì từ đó không tệp nào chúng xét bị đổi. Lần chạy lại này vướng đúng lỗi ấy ở một phép khác, là Mù-1. Bộ chấm chỉ cho chạy lại một lần nên tôi dừng ở đây.
