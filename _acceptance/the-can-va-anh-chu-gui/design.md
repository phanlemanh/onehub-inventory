# Thiết kế — the-can-va-anh-chu-gui (hàng ZL-7)

Đầu chủ kèm thẻ căn vào tin nhắn và đưa ảnh chủ nhà gửi vào ảnh của căn. Đứng trên Hộp thư của ZL-2
(`_acceptance/hop-thu-doc-va-tra-loi`, chưa vào bản chính) và ảnh căn của hàng 15. Viết theo lối khuyên của ba câu hỏi; chủ kho chọn khác thì
sửa trước khi dựng.

## Thẻ căn đi ra

**Dựng từ đâu.** Từ đúng luật che mà «Gửi cho khách» đang dùng, qua đúng một cửa của mô-đun `sharing` (`customerCopies`). Không có luật
che thứ hai cho Hộp thư. Danh sách phần gửi được đã duyệt ở hàng 16a, ở đây không thêm không bớt:

| Có trong thẻ | Không bao giờ có |
| --- | --- |
| loại hình, số phòng ngủ, diện tích, toà, dự án, hướng, nội thất, dải tầng (thấp, trung, cao), giá chào | mã căn, tầng chính xác, giá đáy, tên và số chủ nhà, ghi chú, trạng thái, pháp lý, lịch sử gọi, tên người giữ căn |

Phần nào căn chưa có thì bỏ trống dòng ấy, không ghi gạch. Mã căn hiện trong menu và trên thẻ ở ô viết cho người của sàn nhận ra, ghi rõ là không gửi đi.

**Đi ra thế nào (Hỏi-1).** Lối khuyên: phần chữ của thẻ nối vào sau lời người viết, cách một dòng trống, trong cùng một tin chữ. Chủ nhà nhận
đúng một tin. Dịch vụ không đổi gì: vẫn là việc gửi chữ của ZL-2, cùng luật «nhiều nhất một lần». Lối khác: kèm ảnh bìa «Gửi được»; dịch vụ
phải đọc được byte của một ảnh và có thêm loại việc mới. ZL-8 cần chính phần ấy để gửi cho khách.

**Căn nào kèm được.** Chỉ căn của chính chủ nhà này mà người bấm đang giữ, đang chào và đủ điều kiện, theo luật `notSendableWhy` sẵn có. Căn của
chủ nhà này mà chưa gửi được vẫn hiện trong menu với lý do, không bấm được. Căn của chủ khác không có trong menu.

**Đúng thứ đã xem.** Bấm chọn căn thì máy chủ trả phần chữ, ô viết hiện nguyên văn. Lúc bấm «Gửi», máy chủ dựng lại từ căn lúc ấy. Khác thứ người bấm vừa xem (giá vừa
đổi) hay căn thôi gửi được thì không đi, và màn đưa thẻ mới để xem lại. Trình duyệt không gửi chữ của thẻ lên; nó gửi mã căn và dấu
băm của phần chữ đã xem. Tin lưu lại nguyên văn phần chữ đã đi, nên giá đổi về sau không làm tin cũ đổi theo.

Sau lúc bấm, ở chỗ ZL-2 xét lại quyền trước khi cho tin đi, cơ sở dữ liệu so căn thêm một lần: căn đã khác hay thôi gửi được thì tin thành «Chưa đi» kèm lý do. Chỗ ấy không có phiên của người và không dựng được chữ thẻ, nên không so chữ mà so dấu của căn: lúc bấm, một hàm trong cơ sở dữ liệu tính dấu từ các cột mà chữ thẻ và điều kiện gửi dựa vào, cùng người giữ và chủ nhà của căn, rồi lưu ở dòng tin; lúc cho đi, chính hàm ấy tính lại và so. Hàm không quyết trường nào được gửi, luật che vẫn chỉ có một. E3 đổi từng cột một để chứng hai bên không lệch: chữ thẻ đổi thì dấu phải đổi. Đây là câu hỏi hẹp thứ ba sau hai câu chủ kho đã duyệt ở Hỏi-4 của ZL-2: «căn này còn như lúc bấm không», chỉ trả có hay không và lý do. Trang cổng nói ra câu ấy. Một luật cho cả
hai lúc: căn khác thứ đã xem thì không đi. «Gửi lại» một tin có thẻ: căn còn y như thế thì đi đúng tin ấy; đã khác thì không đi, dưới tin ấy hiện câu mời kèm lại căn. Ô viết và thẻ đang
chọn không bị đụng tới.

Chữ gửi lên mà không kèm căn, lại trùng nguyên chữ một tin có thẻ của cuộc ấy, thì không đi (`409 has-units`): tab mở từ trước bản này gửi lại một tin có thẻ đúng như vậy, và
không ai xét căn. Lần bấm đã lưu vẫn nhận lại tin của nó. Màn nói câu mời kèm lại căn. Lối này không thêm quyền hay hàm nâng quyền nào.

Mỗi tin một thẻ. Chữ và thẻ cộng lại tối đa 2.000 ký tự. Có thẻ mà không viết gì vẫn gửi được: thẻ là nội dung. Ngăn «Ghi chú nội bộ» không có nút kèm; thẻ đã
chọn ở ngăn «Trả lời» đứng yên ở đó.

## Ảnh đi vào

**Tin ảnh mang thêm gì.** Dịch vụ đưa về hai địa chỉ ảnh (nhỏ, lớn) và lời kèm nếu có, trong đúng lời gọi đang đưa tin về. Sản phẩm giữ địa chỉ ở dòng tin, sau
cùng luật «ai đọc được cuộc»: mọi Đầu chủ đang giữ một căn của chủ nhà này, như ZL-2, nên hai người cùng có căn của một chủ thì cùng xem được ảnh ấy. Sau ZL-3 thì thêm người được giao cuộc, Trưởng nhóm và Quản trị sàn, với mọi cuộc họ đọc được, kể cả ảnh giấy tờ chưa ai thêm vào căn. Hàng này không có luật đọc riêng: hỏi đúng luật đọc cuộc của Hộp thư. Người đọc mà không giữ căn thì chỉ xem: kèm thẻ và thêm ảnh đều đòi đang giữ đúng căn ấy. Địa chỉ không ra trình duyệt, không vào nhật ký. Máy chủ đọc ảnh mà không đăng nhập Zalo; cách ấy chạy được thì ai có địa chỉ cũng mở được ảnh. Chưa biết, AC-10 đo. Nếu Zalo đòi đăng nhập thì phần xem ảnh phải thiết kế lại, qua dịch vụ. Sản phẩm không tự chép ảnh về: ảnh chỉ vào kho của sàn khi một người bấm.

**Xem ảnh.** Trình duyệt hỏi cửa của sản phẩm theo mã tin; sản phẩm xét quyền rồi đọc ảnh ở Zalo và trả về. Đây là ngoại lệ chủ kho cho ngày 25/12 («Cho tải ảnh») với AC-9 của hàng nối Zalo: một tệp duy nhất, chỉ tải về, không dùng phiên đăng nhập Zalo của sàn. Chỉ đọc địa chỉ `https` thuộc hai miền ảnh
của Zalo (`.zadn.vn`, `.zdn.vn`), không theo chuyển hướng, tối đa 20 MB, tối đa 10 giây, và chỉ trả ra thứ là ảnh theo byte đầu. Ảnh trả theo dòng chảy, không gom trọn trong bộ nhớ: nền chạy chặn câu trả lời gom trọn quá 4,5 MB, Quỹ hàng đã vướng. Hai bản gửi lên thì mỗi bản tối đa 4 MB, theo hàng 15. Miền ảnh của tin
nhắn chưa đối chứng với Zalo thật: lần thử của ZL-2 và AC-10 ghi lại miền thật; miền lạ thì ảnh rơi về câu «chưa tải được», không mở rộng im lặng.

**Đưa vào căn (Hỏi-2).** Lối khuyên: ảnh chủ nhà gửi liền nhau (không có tin nào khác xen giữa, cách nhau dưới 5 phút) xếp thành một nhóm như Zalo, dưới nhóm có một
nút «Thêm 3 ảnh vào căn S1.01-0905». Bấm một ảnh thì mở ảnh lớn, có nút thêm riêng ảnh ấy: dùng khi trong nhóm có ảnh không nên
lấy, như ảnh giấy tờ. Chủ nhà có nhiều căn thì nút là «Thêm 3 ảnh vào căn…», bấm ra menu các căn mình giữ của chủ nhà này. Máy không đoán căn.

Trình duyệt vẽ lại ảnh thành hai bản như khi tải tay (bỏ thông tin ẩn như nơi chụp), rồi gửi lên một cửa của Hộp thư. Cửa ấy xét: tin là ảnh của chủ nhà này, căn
là căn người bấm giữ của chủ nhà này, ngăn Nội bộ còn chỗ, tin chưa vào căn ấy; rồi gọi đúng hàm thêm ảnh của hàng 15, luôn vào ngăn Nội bộ. Ảnh và dấu «đã
đưa» ghi trong một lần. Cửa không nhận tên ngăn.

**Dấu và chống trùng.** Mỗi ảnh nhớ nó đã vào căn nào; góc ảnh có dấu ✓, dưới nhóm một dòng cho mỗi căn: «Đã vào ảnh của căn S1.01-0905», hay «2/3 ảnh đã vào căn S1.01-0905». Dấu không nói ngăn, vì ảnh có thể đã sang «Gửi được»;
câu báo lúc vừa thêm xong mới nói «Nội bộ». Người đọc được cuộc mà không giữ căn ấy thì chỉ thấy «Đã vào ảnh của một căn khác»: cửa không trả mã căn hay mã nội bộ của căn, vì ZL-2 (AC-12) không để căn người khác giữ có mặt ở Hộp thư. Bấm hai lần, hai người bấm cùng lúc, hay hai thẻ trình duyệt
thì vẫn một ảnh. Vào được 2 trên 3 ảnh thì nói rõ ảnh nào chưa và vì sao, «Thử lại» chỉ thử ảnh vừa lỗi.

Nút của cả nhóm chỉ có khi chưa ảnh nào trong nhóm vào căn nào. Đã có ảnh vào rồi thì thêm tiếp từ ảnh lớn, từng ảnh: người trước có thể đã cố ý bỏ lại ảnh giấy tờ, nên màn không mời lấy nốt. Đưa sang căn khác
cũng từ ảnh lớn. Gỡ ảnh khỏi căn ở hồ sơ căn thì dấu mất. Chống trùng theo tin, không theo hình: chủ nhà gửi lại cùng ảnh ở tin mới thì là một ảnh mới.

**Ai chuyển sang «Gửi được».** Như ảnh tải tay của hàng 15: Đầu chủ đang giữ căn, và Trưởng nhóm. Chuyển ở hồ sơ căn, từng ảnh. Hộp thư không có nút nào đưa thẳng sang
«Gửi được».

**Sẵn sàng bán.** Nói thẳng để khỏi hiểu nhầm: theo luật chủ kho đã duyệt ở hàng 15, điều kiện Sẵn sàng bán là mã căn, giá chào, pháp lý và tình trạng ở; ảnh không nằm
trong đó. Ảnh từ Zalo và ảnh tải tay đi cùng một đường nên cho cùng một kết quả: số ảnh Nội bộ tăng, điều kiện Sẵn sàng bán không đổi.

## Khi ảnh không lấy được

| Chuyện | Màn nói |
| --- | --- |
| Zalo trả là không còn ảnh | «Zalo không còn giữ ảnh này. Nhờ chủ nhà gửi lại.» |
| Zalo không trả lời, mất mạng | «Chưa tải được ảnh.» và «Thử lại» |
| Quá 20 MB | «Ảnh lớn hơn 20 MB. Nhờ chủ nhà gửi bản nhỏ hơn.» |
| Không phải ảnh đọc được, ảnh hỏng | «Ảnh này không đọc được. Nhờ chủ nhà gửi lại.» |
| Ngăn Nội bộ đủ 20 ảnh | «Ảnh Nội bộ của căn này đã đủ 20. Gỡ bớt ở hồ sơ căn rồi thêm lại.» |
| Bàn giao căn lúc đang thêm | «Bạn không còn giữ căn này nên ảnh chưa vào.» Hết giữ mọi căn của chủ nhà này thì cả cuộc đóng lại, theo ZL-2 |
| Ảnh gửi dạng tệp, tin ảnh có trước hàng này | Câu của ZL-2: mở Zalo của sàn trên điện thoại để xem |

Hết hạn ở Zalo là điều chưa biết: địa chỉ ảnh sống bao lâu chưa đối chứng. AC-10 đo lại sau ít nhất một ngày.

## Dữ liệu cá nhân

- Ảnh chủ nhà gửi có thể là sổ, căn cước, mặt người. Trước khi có người bấm, sàn không giữ bản nào. Bấm rồi thì bản trong căn ở ngăn Nội bộ: chỉ người giữ căn và Trưởng nhóm xem. Ảnh trong cuộc trò chuyện thì ai đọc được cuộc cũng xem được, gồm Trưởng nhóm và Quản trị sàn sau ZL-3; trang cổng nói thẳng điều này.
- Dưới nút thêm không có câu nhắc dài; ảnh lớn cho người bấm nhìn rõ trước khi lấy.
- Chủ nhà đòi xoá dữ liệu: Trưởng nhóm bấm lệnh sẵn có. Tin, địa chỉ ảnh và dấu «đã đưa» mất cùng cuộc trò chuyện (ZL-2). **Ảnh đã vào căn (Hỏi-3)**, lối khuyên: ảnh
  còn ở Nội bộ do chính người ấy gửi thôi đọc được ngay trong lần xoá, không hoàn tác được, và byte bị xoá liền sau đó, không chờ 30 ngày; ảnh người phụ trách đã chuyển sang «Gửi được» là ảnh của căn
  đang chào nên ở lại; căn đã xoá thì không ai dùng ảnh nữa nên ảnh mất luôn, dù ở ngăn nào (chủ kho: «Xoá luôn», 25/12). Hộp xoá cho thấy từng ảnh ở lại ấy, thu nhỏ, kèm mã căn và lối mở đúng ảnh, TRƯỚC khi bấm: xoá xong thì dấu nguồn mất, không còn cách nào tìm ra ảnh nào từng là của người ấy. Ảnh đã gỡ khỏi căn mà byte còn trong 30 ngày cũng bị xoá hẳn. Ảnh tải tay không
  có dấu nguồn nên không tự tìm ra được; đây là giới hạn đã có từ trước.
- Ảnh ở lại ấy mang một dấu có hay không: người gửi đã xin xoá dữ liệu. Không tên, không mã liên hệ, không mã Zalo. Căn chứa nó bị xoá thì ảnh mang dấu mất hẳn trong cùng giao dịch, byte đi ở lần dọn kế. Căn đã xoá không lấy lại được
  và không ai xem được ảnh của nó nữa. Đây là giám sát mở rộng từ lời «Xoá luôn» của chủ kho (G-2512-792), chủ kho chưa nói riêng về ca này. Ảnh khác trong căn đã xoá vẫn giữ byte không hạn: có sẵn từ trước, ngoài hàng này.
- Byte trên bản thật nằm ở kho tệp, không cùng giao dịch với cơ sở dữ liệu. Vì vậy thứ tự là: chặn đọc trước, trong cùng lần xoá; xoá byte sau; xoá hỏng thì lần dọn kế tiếp
  làm nốt, ảnh vẫn không ai đọc được.
- Lần dọn kế tiếp không có hạn chắc chắn: nó chạy khi Trưởng nhóm ghi ảnh hay xoá dữ liệu một liên hệ, hoặc khi có người chạy lệnh dọn. Đầu chủ xoá căn thì chính họ không dọn được ảnh của căn ấy, vì căn đã xoá không còn là của ai. Không nới quyền
  cho họ: nới quyền là việc chủ kho phải nói (G-2512-800). Khuyên một lượt dọn theo lịch ở hàng vận hành sau.

### Ảnh sống bao lâu, ai xoá được

| Thứ được lưu | Sống tới khi | Ai xoá |
| --- | --- | --- |
| Địa chỉ ảnh và lời kèm ở dòng tin, kể cả khi chưa ai bấm thêm | cùng tin nhắn, theo luật ZL-2 chủ kho đã xác nhận 24/12 («Đúng như vậy»): tới khi xoá dữ liệu cá nhân của chủ nhà; người chưa nhận ra thì 30 ngày. Ảnh thật vẫn ở Zalo | không ai xoá lẻ; mất cùng cuộc khi Trưởng nhóm xoá dữ liệu cá nhân |
| Ảnh đã vào căn, hai bản, trong kho ảnh của căn | có người gỡ; «Hoàn tác» có ngay lúc gỡ, màn không có chỗ nào khác để lấy lại; ảnh đã gỡ giữ 30 ngày, rồi byte bị xoá hẳn khi sàn ghi ảnh lần kế hay khi chạy lệnh dọn: luật ảnh tải tay của hàng 15, quyết định 0064 | người đang giữ căn, và Trưởng nhóm |
| Ảnh đã vào căn, khi chủ nhà đòi xoá dữ liệu | theo Hỏi-3; chưa có lời nào của chủ kho trả lời, nên là câu hỏi ở Cổng Phạm vi | Trưởng nhóm, bằng lệnh xoá sẵn có |
| Ảnh «Gửi được» ở lại sau lần xoá dữ liệu ấy | có người gỡ (30 ngày, như trên), hay căn bị xoá (mất hẳn, không chờ 30 ngày) | người đang giữ căn, và Trưởng nhóm |
| Dấu «đã đưa» (tin nào, ảnh nào, ai bấm, lúc nào) | cùng tin nhắn | mất cùng cuộc |

## Mô hình

- `ConversationEntry` thêm: thẻ căn của tin đi (căn nào, nguyên văn phần chữ đã đi); địa chỉ ảnh và lời kèm của tin ảnh.
- Thực thể mới `ConversationPhoto` «Ảnh từ cuộc trò chuyện», của mình vì RESO không có: tin nào, ảnh nào của căn nào, ai bấm, lúc nào. Mỗi tin một ảnh còn dùng cho mỗi căn. Nằm ở `messaging`; ảnh
  vẫn là `ListingPhoto` của `listings`. `listings` không biết Hộp thư tồn tại: ảnh có thêm một khoá nguồn, là mã ngẫu nhiên không nói lên ai, mỗi căn chỉ một ảnh còn dùng cho một khoá. Chính `listings` giữ ràng buộc ấy, nên
  hoàn tác lần gỡ khi ảnh đã được thêm lại thì `listings` từ chối: «Ảnh này đã có lại trong căn.»
- Dòng tin ảnh có thêm giờ đầu tiên Zalo trả là không còn ảnh; mất mạng hay lỗi khác thì không ghi. Đây là nguồn của số đo «Zalo không còn giữ ảnh».
- Thao tác mới: `addPhotoFromConversation`, chỉ Đầu chủ, «của mình». Gửi thẻ dùng thao tác gửi tin sẵn có.
- `messaging` phụ thuộc thêm `sharing` (cửa luật che). Trang quyết định mới ghi việc này và việc giữ địa chỉ ảnh.
- Một di trú mới, số tạm 080; không phép đo nào trỏ vào số cố định. ZL-3, ZL-5 và hàng này cùng sửa `messaging_place_task`, `messaging_refusal` và ràng buộc của `conversation_entries`, nên di trú này viết từ bản cuối của hai hàng kia. Hàng này còn sửa `messaging_store_message` (giữ địa chỉ ảnh, lời kèm) và `messaging_service_work` (đưa dòng tin vào lần xét lại); không sửa `messaging_service_report`, vì hàm ấy chuyển nguyên tin cho `messaging_store_message`. Nó thêm:
  - bảng `conversation_photos`: sàn, dòng tin, căn, ảnh, người bấm, giờ; luật theo dòng ép buộc. Vai ứng dụng đọc được khi đọc được cuộc, thêm được khi giữ căn ấy; không sửa. Hộp xoá đọc theo luật thường khi liên hệ còn trong danh sách: sau ZL-3, Trưởng nhóm đọc được mọi cuộc. Người đã gỡ khỏi Liên hệ thì không ai đọc được cuộc của họ nữa, nên có một hàm hẹp `app.photo_keys_of_removed_contact`, chỉ trả mã ảnh cho người được xoá dữ liệu của cả sàn (chủ kho đồng ý 26/12); cửa của hộp vẫn chỉ mở cho người được xoá liên hệ ấy. Vai của dịch vụ Zalo không có quyền nào;
  - cột ở dòng tin: căn của thẻ đã gửi (cột riêng, không dùng chung với «căn mà tin này hỏi» của ZL-5: dùng chung thì gửi thẻ sẽ làm màn Hôm nay hiện là đã hỏi chủ nhà), nguyên văn chữ của thẻ, dấu của căn lúc bấm, địa chỉ ảnh nhỏ và lớn, lời kèm của ảnh (cột riêng, vì ZL-2 cấm tin không phải chữ có cột chữ), giờ Zalo trả là không còn ảnh. Địa chỉ chỉ mã máy chủ đọc, không cửa nào trả ra;
  - hàm tính và so dấu của căn, chỉ trả có hay không và lý do; lời gọi của dịch vụ đi qua hàm ấy, không đọc được bảng căn;
  - cột khoá nguồn ở `listing_photos`, để trống với ảnh tải tay, và ràng buộc mỗi căn một ảnh còn dùng cho một khoá; cột có hay không «người gửi đã xin xoá» cho ảnh ở lại, và một trigger khi căn bị xoá đánh dấu xoá hẳn các ảnh mang nó;
  - một hàm xử ảnh theo Hỏi-3 trước khi cuộc bị xoá, gọi ở cả hai lối: lệnh xoá dữ liệu cá nhân, và lối xoá cuộc ZL-3 thêm. Không lối nào xoá cuộc mà bỏ qua hàm ấy.
- Trang quyết định mới «Thẻ căn và ảnh từ Hộp thư»; số để trống, giám sát cấp lúc dựng.
- Giao thức với dịch vụ: tin ảnh thêm trường tuỳ chọn, không đổi `accepts`. Sản phẩm lên trước, dịch vụ sau; dịch vụ bản cũ thì ảnh hiện như ZL-2.

## Luật sản phẩm

- **SP-1:** bảng mới có luật theo dòng ép buộc, đi qua `withCompany`. Dịch vụ không được đọc thêm dữ liệu nào; hàm cho tin đi hỏi thêm đúng một câu có hay không về căn của thẻ.
- **SP-3:** mỗi tin một lần bấm, một người, kể cả tin có thẻ.
- **SP-4:** thẻ dựng từ luật che, không lọc ở giao diện. Ảnh vào thẳng ngăn Nội bộ, «Gửi cho khách» không đọc ngăn ấy.

<!-- <<<UX-SPEC-TEMPLATE -->
## Đặc tả UX

### 1. Luồng

- Kèm căn: cuộc đang mở → «Kèm căn» → chọn căn → thẻ hiện trên ô viết, đúng chữ chủ nhà sẽ nhận → viết thêm nếu muốn → «Gửi» → «Đã chuyển».
- Lấy ảnh: nhóm ảnh trong cuộc → «Thêm 3 ảnh vào căn S1.01-0905» → «Đang thêm…» → dấu «Đã vào ảnh của căn S1.01-0905», bấm vào mở hồ sơ căn.
- Biên: chủ nhà có nhiều căn → chọn căn ở menu; chỉ lấy một ảnh → bấm ảnh, thêm từ ảnh lớn; vào được một phần → nói ảnh nào chưa.
- Lỗi: giá vừa đổi → thẻ mới, bấm «Gửi» lần nữa; Zalo không còn ảnh → nhờ gửi lại; ngăn đủ → gỡ bớt ở hồ sơ căn.

### 2. Kiểm kê màn

| Màn | MỘT việc của màn | Vào từ / ra tới |
|---|---|---|
| inbox | Đọc và trả lời chủ nhà của căn mình giữ | Dải biểu tượng / hồ sơ căn |
| contacts | Hộp «Xoá tên và số» sẵn có, thêm phần ảnh; Trưởng nhóm biết ảnh nào mất, ảnh nào ở lại trước khi bấm | Hồ sơ liên hệ / ảnh ở hồ sơ căn |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->
| Trạng thái | Màn | Hiển thị gì | Người làm gì tiếp |
|---|---|---|---|
| ST-inbox-card-menu | inbox | Menu «Kèm căn»: các căn mình giữ của chủ nhà này, mã và giá; căn chưa gửi được có ổ khoá và lý do | Chọn căn |
| ST-inbox-card-menu-locked | inbox | «Không còn đang chào» · «Chưa đủ điều kiện gửi» dưới mã căn, dòng này không bấm được | Chọn căn khác |
| ST-inbox-card-ready | inbox | Thẻ trên ô viết: mã căn kèm «Mã căn không gửi đi», nguyên văn phần chữ, nút «Bỏ thẻ» | Viết, «Gửi», hoặc «Bỏ thẻ» |
| ST-inbox-card-changed | inbox | «Căn vừa đổi nên tin chưa đi. Xem lại thẻ rồi bấm «Gửi».», thẻ mới, chữ đang viết còn nguyên | Xem lại, «Gửi» |
| ST-inbox-card-gone | inbox | «Căn này không gửi được nữa nên tin chưa đi.» kèm một lý do: «Không còn đang chào» · «Chưa đủ điều kiện gửi» · «Bạn không còn giữ căn này» · «Căn không còn là của chủ nhà này»; thẻ bị bỏ, chữ còn nguyên | Chọn căn khác, hoặc gửi chữ |
| ST-inbox-card-stopped | inbox | Dưới tin đã bấm: «Chưa đi: căn vừa đổi.» hay «Chưa đi: căn không gửi được nữa.» kèm một trong bốn lý do như trên | Kèm lại căn, hoặc gửi chữ |
| ST-inbox-card-resend | inbox | Bấm «Gửi lại» mà căn đã khác: «Căn đã khác lúc soạn tin này. Kèm lại căn rồi gửi.» dưới tin ấy; ô viết còn nguyên | Kèm lại căn |
| ST-inbox-card-too-long | inbox | «Chữ và thẻ dài quá 2.000 ký tự. Rút bớt chữ.» | Rút bớt |
| ST-inbox-card-sent | inbox | Một tin: lời viết, rồi phần chữ của thẻ; tên người bấm, giờ, trạng thái như mọi tin | |
| ST-inbox-photo-loading | inbox | Ô ảnh chờ, đúng khổ | Chờ |
| ST-inbox-photos | inbox | Nhóm ảnh; dưới nhóm nút «Thêm 3 ảnh vào căn S1.01-0905», nhiều căn thì «Thêm 3 ảnh vào căn…» | Bấm thêm, hoặc bấm ảnh |
| ST-inbox-photo-large | inbox | Ảnh lớn, «1/3», nút trước và sau, nút «Thêm ảnh này vào căn S1.01-0905» | Thêm, xem tiếp, đóng |
| ST-inbox-photos-pick | inbox | Menu các căn mình giữ của chủ nhà này | Chọn căn |
| ST-inbox-photos-adding | inbox | «Đang thêm 2/3…» thay nút | Chờ |
| ST-inbox-photos-added | inbox | Dấu ✓ ở góc ảnh, «Đã vào ảnh của căn S1.01-0905» dưới nhóm, bấm mở hồ sơ căn; vừa thêm xong thì có thêm câu báo «Đã thêm 3 ảnh vào ảnh Nội bộ của căn S1.01-0905.» | Mở hồ sơ căn |
| ST-inbox-photos-some | inbox | Dấu ✓ chỉ ở ảnh đã vào, mỗi căn một dòng: «2/3 ảnh đã vào căn S1.01-0905»; không có nút của cả nhóm | Bấm ảnh chưa vào để thêm riêng |
| ST-inbox-photos-view-only | inbox | Người đọc được cuộc mà không giữ căn nào của chủ nhà này (Trưởng nhóm, Quản trị sàn, người được giao): nhóm ảnh và ảnh lớn, không nút thêm, không «Kèm căn», không nút mờ | Xem |
| ST-inbox-photos-other-unit | inbox | Ảnh đã vào căn người khác giữ: dấu ✓, «Đã vào ảnh của một căn khác», không mã căn, không lối mở; không có nút của cả nhóm | Bấm ảnh để thêm riêng vào căn mình |
| ST-inbox-photos-not-mine | inbox | «Bạn không còn giữ căn này nên ảnh chưa vào.» | Chọn căn khác, hoặc thôi |
| ST-inbox-photos-partly | inbox | «Đã vào 2/3 ảnh.», lý do ở đúng ảnh chưa vào, nút «Thử lại» | Thử lại |
| ST-inbox-photo-gone | inbox | «Zalo không còn giữ ảnh này. Nhờ chủ nhà gửi lại.» ở chỗ của ảnh | Nhắn chủ nhà |
| ST-inbox-photo-failed | inbox | «Chưa tải được ảnh.», «Thử lại» | «Thử lại» |
| ST-inbox-photo-bad | inbox | «Ảnh này không đọc được. Nhờ chủ nhà gửi lại.» | Nhắn chủ nhà |
| ST-inbox-photo-too-large | inbox | «Ảnh lớn hơn 20 MB. Nhờ chủ nhà gửi bản nhỏ hơn.» | Nhắn chủ nhà |
| ST-inbox-photos-full | inbox | «Ảnh Nội bộ của căn này đã đủ 20. Gỡ bớt ở hồ sơ căn rồi thêm lại.» | Mở hồ sơ căn |
| ST-inbox-photo-old | inbox | Câu của ZL-2: mở Zalo của sàn trên điện thoại để xem | Xem trên điện thoại |
| ST-contacts-erase-photos | contacts | Trong hộp xoá: «Ảnh người này gửi qua Zalo», «2 ảnh Nội bộ: xoá hẳn.», từng ảnh «Gửi được» thu nhỏ, «1 ảnh Gửi được: giữ lại, vì căn đang dùng.», «Mở ảnh ở căn S1.01-0905» | Mở ảnh để gỡ trước, hoặc xoá |
| ST-contacts-erase-no-photos | contacts | Người này không có ảnh nào từ Zalo: hộp y như hôm nay, không có phần ảnh | Xoá, hoặc thôi |
| ST-contacts-erase-photos-failed | contacts | «Chưa đọc được ảnh người này gửi.», «Thử lại»; chưa có nút xoá tới khi đọc được | «Thử lại» |
<!-- UX-STATE-TABLE>>> -->

Các trạng thái khác của Hộp thư giữ nguyên theo hồ sơ ZL-2.

### 4. Hành vi

- «Kèm căn» nằm ở hàng dưới của ô viết, bên trái nút «Gửi», chỉ ở ngăn «Trả lời». Chưa gửi được (mất kết nối, hết phiên) thì ẩn cùng nút «Gửi»; thẻ đã chọn còn nguyên.
- Không nút mờ: việc bị chặn thì một dòng chữ có ổ khoá nói lý do, theo Hộp thư.
- Thẻ đã chọn giữ theo cuộc như chữ đang viết: sang cuộc khác rồi quay lại vẫn còn, tải lại trang thì mất.
- Tin mất câu trả lời thì gửi lại đúng nó vẫn là một tin, kể cả khi trang đã tải lại, đã đăng nhập lại hay thẻ đã bị bỏ. Thẻ trình duyệt giữ
  mã của lần bấm và dấu băm của tin, tối đa 30 phút, không giữ chữ, tên, số hay mã căn. Điểm này đổi câu «Không ghi xuống máy» của hồ sơ
  ZL-2 (`hop-thu-doc-va-tra-loi/design.md`, dòng 193); chữ đang viết vẫn không ghi. Khi nào giữ, khi nào thành tin mới: bảng «Giữ hay bỏ lần bấm» dưới mục này.
- Nhóm ảnh: 1 ảnh hiện to; 2 trở lên xếp lưới, tối đa 9 ô, còn nữa thì ô cuối ghi «+3». Ảnh chỉ tải khi cuộn tới.
- Ảnh lớn mở trong hộp thoại; phím mũi tên sang ảnh, Esc đóng, tiêu điểm trở về đúng ảnh.
- Đang thêm mà sang màn khác: ảnh đã xong thì giữ, ảnh chưa tới thì chưa vào; quay lại thấy đúng dấu của từng ảnh.
- Ở 360: nút thêm đủ chiều ngang ngón tay; menu căn là menu như ở máy tính.
- Kết quả thêm được đọc cho trình đọc màn. Ảnh có tên đọc «Ảnh 1/3 chủ nhà gửi lúc 08:10», không đoán nội dung.

#### Giữ hay bỏ lần bấm

Tin đã bấm mà mất câu trả lời, rồi ô viết lại có đúng tin ấy và được bấm lần nữa. «Giữ»: vẫn là tin cũ, chủ nhà nhận một tin. «Bỏ»: là
một tin mới. Luật gọn: tin chỉ có chữ thì giữ tới khi ô rỗng; tin có thẻ mà đã hiện trong cuộc thì giữ tới khi thẻ bị bỏ hay đổi căn; máy
chủ đã trả lời rõ thì bỏ ngay. «Tin hiện trong cuộc» là nhận theo mã của lần bấm, nên tin của đồng nghiệp gửi cùng căn không tính.
Ca đo ở `src/modules/messaging/ui/inbox/press-rule.test.ts`, mỗi dòng một ca.

| Tin | Chuyện xảy ra giữa hai lần bấm | Lần bấm | Ca đo | So với điều ZL-2 đã ký |
| --- | --- | --- | --- | --- |
| tin chữ | Bấm lại y nguyên | giữ | `nothing happens in between` | như ZL-2 |
| tin chữ | Sửa chữ rồi sửa lại như cũ | giữ | `they are changed and changed back` | như ZL-2 |
| tin chữ | Sửa chữ, tin hiện trong cuộc, sửa lại như cũ | giữ | `they are changed, the message comes into the conversation, and they are changed back` | như ZL-2 |
| tin chữ | Tin hiện trong cuộc, sửa chữ rồi sửa lại như cũ | giữ | `the message comes into the conversation, they are changed and changed back` | như ZL-2 |
| tin chữ | Tải lại trang rồi viết lại | giữ | `the page is loaded again` | **khác ZL-2** |
| tin chữ | Tải lại trang, viết lại, rồi tin mới hiện trong cuộc | giữ | `the page is loaded again, they are written, and then the message comes into the conversation` | **khác ZL-2** |
| tin chữ | Xoá hết ô | bỏ | `the box was emptied` | như ZL-2 |
| tin chữ | Tin hiện trong cuộc, rồi xoá hết ô | bỏ | `the message came into the conversation, and the box was emptied` | như ZL-2 |
| tin chữ | Tải lại trang, tin đã hiện trong cuộc trước khi viết | bỏ | `the page was loaded again, and the message was in the conversation before they were written` | như ZL-2 |
| tin chữ | Tải lại trang, tin hiện ra lúc ô đang có câu khác | bỏ | `the page was loaded again, and the message came while the box held other words` | như ZL-2 |
| tin chữ | Tải lại trang, viết lại, xoá hết ô | bỏ | `the page was loaded again, they were written, and the box was emptied` | như ZL-2 |
| tin chữ | Tải lại trang, viết lại, tin hiện trong cuộc, xoá hết ô | bỏ | `the page was loaded again, they were written, the message came, and the box was emptied` | như ZL-2 |
| tin chữ | Quá 30 phút, trang đã tải lại | bỏ | `half an hour went by, and the page was loaded again` | như ZL-2 |
| có thẻ | Bấm lại y nguyên | giữ | `nothing happens in between` | mới |
| có thẻ | Bỏ thẻ, xoá hết ô; chưa ai thấy tin | giữ | `the card is dropped and the box emptied, and nobody saw the message` | mới |
| có thẻ | Tin hiện trong cuộc, sửa chữ bên thẻ rồi sửa lại | giữ | `the message comes into the conversation, and the words beside the card are changed and changed back` | mới |
| có thẻ | Sửa chữ bên thẻ, tin hiện trong cuộc, sửa lại | giữ | `the words beside the card are changed, the message comes, and they are changed back` | mới |
| có thẻ | Tải lại trang rồi chọn lại | giữ | `the page is loaded again` | mới |
| có thẻ | Tải lại trang, chọn lại thẻ, rồi tin mới hiện trong cuộc | giữ | `the page is loaded again, the card is chosen, and then the message comes into the conversation` | mới |
| có thẻ | Tin hiện trong cuộc, rồi bỏ thẻ | bỏ | `the message came into the conversation, and the card was dropped` | mới |
| có thẻ | Tin hiện trong cuộc, rồi đổi sang căn khác | bỏ | `the message came into the conversation, and another unit was chosen` | mới |
| có thẻ | Bỏ thẻ, rồi tin hiện trong cuộc | bỏ | `the card was dropped, and then the message came into the conversation` | mới |
| có thẻ | Tải lại trang, tin đã hiện trước khi chọn thẻ | bỏ | `the page was loaded again, and the message was in the conversation before the card was chosen` | mới |
| có thẻ | Tải lại trang, chọn thẻ, tin hiện trong cuộc, bỏ thẻ | bỏ | `the page was loaded again, the card was chosen, the message came, and the card was dropped` | mới |
| tin chữ | Kèm thêm thẻ bên chữ | tin mới; màn nói tin trước chưa rõ đã lưu chưa | `a card was put beside words that were lost, and that is said` | mới |
| mọi tin | Máy chủ trả lời là đã gửi | bỏ ngay | `it went` | như ZL-2 |
| mọi tin | Máy chủ từ chối, có lý do | bỏ ngay | `it was refused, with the reason` | như ZL-2 |
| mọi tin | Từng mất câu trả lời, nay thẻ trình duyệt đã thuộc người khác | giữ | `the same message: the tab is of another person now` | sửa lỗi: máy chủ từ chối trước khi tìm tin |

Dòng «kèm thêm thẻ» không phải bấm lại đúng tin cũ: chữ kèm thẻ là một tin khác, nên màn nói «Tin vừa bấm chưa rõ đã lưu chưa. Xem cuộc trò chuyện đã có chưa rồi hãy gửi.» cho tới khi tin cũ hiện trong cuộc hoặc một tin khác đã đi.

Hai dòng «khác ZL-2» đổi câu «Không ghi xuống máy» (`hop-thu-doc-va-tra-loi/design.md`, dòng 193) như đoạn trên đã nêu, và lên thẻ ký.

#### Thẻ chưa về

Chọn căn rồi thì thẻ cần một lần hỏi máy chủ. Trong lúc ấy chỗ của thẻ hiện mã căn và «Đang lấy thẻ…», có «Bỏ thẻ». Bấm «Gửi» hay Enter:
0 tin đi, chữ còn nguyên, màn nói «Chưa lấy xong thẻ nên tin chưa đi. Xem thẻ rồi bấm «Gửi».». Thẻ về thì đứng vào chỗ ấy và người viết bấm
lại; không tự gửi hộ. Thẻ không lấy được hay bị bỏ thì chữ gửi bình thường. Ngăn ghi chú không bị chặn. Rời cuộc rồi quay lại vẫn chờ đúng thẻ
ấy; chọn hai căn liền nhau thì căn chọn sau đứng lại. Ca đo: nhóm `while the card is on its way` trong `write-box.test.tsx`.

#### Thẻ vừa thay thì cú bấm thứ hai không gửi

Người viết bấm «Gửi» hai cái liền, hoặc Enter hai lần. Giữa hai lần ấy điều sắp gửi có thể đổi mà họ chưa kịp đọc. Từ lúc điều mới được
vẽ ra, «Gửi» và Enter bị giữ 600 ms; quá đó thì bấm là đi. Khoá là của hàng ZL-4 (`own-press.ts`), hàng này chỉ nói cho nó điều đang phải đọc.

| Chuyện xảy ra giữa hai lần bấm | Cú thứ hai |
| --- | --- |
| Căn đổi, thẻ mới đứng vào chỗ thẻ cũ | bị giữ |
| Thẻ đang chờ vừa về | bị giữ |
| Căn không gửi được nữa, thẻ biến mất, còn chữ | bị giữ |
| Thẻ đang chờ hoá ra không lấy được, còn chữ | bị giữ |
| Chưa rõ tin đã đi chưa, thẻ và chữ còn nguyên | bị giữ |
| Thẻ đổi lúc người ấy đang gõ thêm | bị giữ, gõ thêm không mở khoá |
| Thẻ đứng đó đã lâu, người ấy vừa gõ xong | đi ngay |
| Người ấy tự bấm «Bỏ thẻ» | đi ngay |

Cú bị giữ không báo gì: màn đã nói vì sao thẻ đổi, và chữ còn nguyên. Ca đo: nhóm `a card nobody read yet does not go with the second
press of a double one` trong `write-box.test.tsx`, mỗi dòng ba ca (chuột, chạm, Enter), riêng «Bỏ thẻ» một ca.

### 5. Xuất xứ component

| Component | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng) |
|---|---|---|
| Bong bóng tin, dòng tin, ô viết của Hộp thư | mở rộng | cùng khối của ZL-2, thêm chỗ cho thẻ và nhóm ảnh |
| `DropdownMenu`, `Button`, `Dialog`, `Skeleton`, `Item` | dùng | có sẵn trong kho |
| Vẽ lại ảnh thành hai bản | dùng | hàm của hàng 15 |
| Lưới ảnh trong tin | ghép | từ ô ảnh nhỏ của kho; không cài khối mới |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: danh-sách-chi-tiết (master-detail), họ Hộp thư (`inbox`), không đổi.
Căn cứ: hàng này thêm hai việc trong cuộc trò chuyện đã có; chủ kho chọn dáng ba vùng ở ZL-2 ngày 24/12 («Chốt như vậy»).

### 7. Thẻ việc

| Trường | Giá trị |
|---|---|
| Ai dùng | Đầu chủ |
| Việc chính | Gửi chủ nhà thông tin căn đang chào, và lấy ảnh chủ nhà gửi vào căn |
| Tần suất | mỗi ngày |
| Số bản ghi | vài ảnh mỗi lần |
| Thiết bị | cả hai |
<!-- UX-SPEC-TEMPLATE>>> -->

## Rủi ro

- Bản mẫu và mọi ảnh dựng từ mã Hộp thư của ZL-2 ở `fa2b81ded8257e15109cdf8a3ee378d537b29887` (`feat/hop-thu-zalo`, chép 24/12). Nhánh ấy còn đổi; lúc dựng phải đối chiếu lại.
- Địa chỉ ảnh có thể hết hạn ở Zalo trước khi có người bấm. Đổi lại sàn không giữ ảnh giấy tờ mà không ai quyết. Đo ở AC-10.
- Miền chứa ảnh của tin nhắn đọc từ mã thư viện, chưa đối chứng.
- Hàng này dựng sau khi ZL-2, ZL-4 và ZL-3 vào bản chính. Cùng một ngày chờ ở AC-10, nhiều khả năng xong sau 27/12; `du-bao.json` dự báo cả mốc 31/12.
- Vai của ứng dụng sửa được cả bảng `listing_photos` từ hàng làm ra bảng (di trú 026), nên cơ sở dữ liệu không tự chặn việc gỡ dấu `erased_at` của ảnh đã xoá theo người gửi. Mã hôm nay không có chỗ nào gỡ; tệp ảnh thì mất ở lần dọn kế, gỡ dấu cũng không lấy lại được. Chặn ở cơ sở dữ liệu là việc riêng của bảng ấy.
- Trần 4,5 MB chỉ có ở nền chạy thật, nên Zalo giả tại máy không chứng được ảnh lớn. Chủ kho chọn 25/12: mở và thêm một ảnh trên 5 MB trên bản thử ngay sau khi gộp (AC-10); trước đó thẻ bằng chứng ghi «chưa đo». Hỏng thì ảnh lớn chưa xem được cho tới bản sửa.
