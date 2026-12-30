---
schema_version: 1
feature: Đầu khách kết bạn và nhắn tin với khách mình phụ trách bằng Zalo của sàn, ngay trong Hộp thư và hồ sơ liên hệ
slug: ket-ban-va-nhan-tin-khach
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [api, ui]
screens: [contacts, inbox]
status: signed-off
design_doc: _acceptance/ket-ban-va-nhan-tin-khach/design.md
approved_by: Phan Le Manh
approved_at: 2026-12-24
---

# Acceptance Contract: ket-ban-va-nhan-tin-khach

## Context

Hàng ZL-8 của lộ trình là gửi căn cho khách qua Zalo của sàn. Soạn phạm vi ngày 24/12 thì thấy hai chỗ chưa có đường đi: Đầu khách không mời khách kết bạn được
(ZL-4 đã duyệt chỉ cho Đầu chủ, với chủ nhà, và ghi «Khách mua: ZL-8»), và khách trả lời thì không Đầu khách nào đọc được. Gửi căn khi thiếu hai thứ ấy là một nửa
việc. Nên hàng tách ba phần, trang này là phần đầu:

| Phần | Làm gì | Cỡ | Chờ |
| --- | --- | --- | --- |
| **ZL-8a, trang này** | Đầu khách kết bạn, nhắn tin và đọc câu trả lời của khách mình phụ trách | 12 tiêu chí | ZL-2, ZL-4, ZL-3, ZL-5 |
| ZL-8 | Gửi tin chữ của các căn đã chọn từ ngăn «Gửi cho khách»; lưu khách ngay trong ngăn; Đã gửi | khoảng 10 | ZL-8a, 16a |
| ZL-8b | Kèm ảnh | khoảng 7 | ZL-8, và một lần đo gửi ảnh trên Zalo thử |

Chủ kho chọn «Chủ nhà trước» ngày 08/12 và để việc Đầu khách vào Hộp thư ở mục chờ ZH5, mở khi ZL-8 đã dùng thật. Trang này xin mở sớm hơn (Hỏi-1).

Hợp đồng viết theo lối khuyên của các câu hỏi trên thẻ; chọn khác thì xem bảng cuối trang.

Trong mọi tiêu chí: S là một sàn; K, K2 là hai Đầu khách; T là Trưởng nhóm; D là Đầu chủ. **Khách của K** là liên hệ do K phụ trách, loại người mua hay người thuê, không
đang là chủ nhà một căn nào của sàn. M là khách của K, Q là khách của K2. P do K phụ trách, vừa là người mua vừa đang là chủ nhà một căn D giữ. U là khách của K, trước đây là chủ nhà một căn của D. Zalo giả
là máy chủ giả ghi lại mọi lời gọi.

**Phía của một dòng (Hỏi-6):** mỗi dòng mang sẵn phía lúc nó được ghi, và phía không tự đổi về sau, kể cả khi gộp liên hệ.

| Lúc dòng được ghi, người ấy là | Tin tới | Tin đi, ghi chú | Ai đọc |
| --- | --- | --- | --- |
| Chủ nhà, không mang loại người mua hay người thuê; gồm cả chủ nhà không còn căn | chủ nhà | chủ nhà | như ZL-2, ZL-3 |
| Khách mua đã kiểm, không đang là chủ nhà | khách mua | khách mua | Đầu khách phụ trách, Trưởng nhóm, Quản trị sàn |
| Cả hai | **chưa rõ** | theo vai của người viết; Trưởng nhóm hay người hai vai viết thì chưa rõ, riêng tin hỏi về một căn thì phía chủ nhà (chủ kho, 26/12) | dòng chưa rõ: chỉ Trưởng nhóm, Quản trị sàn, và chính người viết dòng ấy khi còn mở được cuộc, tới khi Trưởng nhóm gắn phía |
| Chưa nhận ra, hay chưa là bên nào | chưa có phía | chưa có phía | như ZL-3; có phía khi người ấy lần đầu thành một trong ba dòng trên |

Dòng có từ trước hàng này: người chỉ là chủ nhà thì phía chủ nhà; người nay mang cả loại khách mua thì tin đi và ghi chú của Đầu chủ là phía chủ nhà, tin tới là chưa rõ. «Đang là chủ nhà» giữ đúng nghĩa của hàng 13a: còn đứng tên một căn chưa bị xoá khỏi sàn, kể cả căn đã bán.

## Criteria

- **AC-1 — Đầu khách có Hộp thư, chỉ với khách của mình.** (cross-layer) Given M, Q, P, U và một chủ nhà của D đều có cuộc trò chuyện; U có tin và ghi chú từ hồi là chủ nhà, và một người từng là chủ nhà đã gộp vào M · When K mở Hộp thư; gõ ở ô tìm tên của từng người, mã căn;
  mở thẳng địa chỉ từng cuộc; sàn chưa nối, đã ngắt, mất kết nối, hết phiên · Then K có mục «Hộp thư» và thấy đúng hai cuộc, của M và U, chỉ với dòng phía khách mua, không có dòng giao của Trưởng nhóm; không có ba chỗ của Trưởng nhóm, không có cột «Căn của chủ này»; tìm
  ra đúng M, U và khách khác của K chưa có cuộc, không ra Q, P, chủ nhà hay căn nào; địa chỉ của ba cuộc kia «Không đủ quyền»; bốn tình trạng của sàn cho đúng câu và đúng chỗ thay nút như ZL-2 đã duyệt, chữ
  đang viết còn nguyên. Hộp thư của Đầu chủ như trước hàng này, trừ một câu ở AC-6. Trưởng nhóm còn nguyên ba chỗ và mọi cuộc với chủ nhà, thêm các cuộc với khách.
- **AC-2 — Tìm khách của mình trên Zalo.** (cross-layer) Given M chưa được tìm · When K bấm «Tìm trên Zalo» ở hồ sơ liên hệ của M, ở «…» của dòng M trên bảng Liên hệ, ở Hộp thư; với từng kết cục: đã là bạn,
  chưa là bạn, không rõ quan hệ, không có Zalo, Zalo từ chối, Zalo im, mất kết nối, đang gắn với liên hệ khác; M có hai số ra hai người Zalo; số của M đổi; sàn nối sang số Zalo khác; M được gộp với một liên hệ khác, giữ bên nào cũng vậy · Then mỗi lần
  bấm tra đúng một số, và màn nói đang tìm số nào bằng ba số cuối; mỗi kết cục ra đúng câu và đúng nút của bảng chữ chung ZL-4; tên và ảnh Zalo chỉ hiện ở lần tìm ấy; dấu «đã là bạn», «đã mời» gắn với đúng số ấy,
  đúng người Zalo ấy, đúng Zalo ấy của sàn. Số vừa đổi thì cuộc vẫn đọc được, còn mời, nhắn trước và **trả lời** đều khoá tới khi tìm lại ra đúng người. Sàn đổi số Zalo thì cuộc cũ chỉ đọc; tìm lại mở một cuộc mới ở số Zalo nay, và nhắn được ở đó khi hai bên là bạn hay khách đã nhắn tới số ấy.
  Sau khi gộp thì theo **đúng luật khoá của ZL-3, không thêm luật riêng cho khách mua (Hỏi-7)**: không bên nào từng là chủ nhà thì cuộc của người đã được tìm ra trước lần gộp vẫn trả lời được; một bên từng là chủ nhà thì khoá tới khi số của bên ấy ra đúng người. Cuộc còn trả lời được thì trên ô viết có câu nhắc ngày gộp, ai gộp và ba số cuối đã tìm ra người này (gộp hay tìm nhiều lần thì lấy lần gộp gần nhất và số tìm ra gần nhất); ba số ấy chỉ hiện với người vốn mở được số của khách, là K và T, còn Quản trị sàn chỉ thấy ngày và người gộp; câu nhắc không chặn nút gửi, tính riêng từng cuộc, và chỉ tắt khi có một tin sàn gửi sau lần gộp đã tới; tin bị từ chối hay chưa rõ thì còn nhắc. Liên hệ khách mua đã từng gộp thì chỗ thêm hay sửa số có câu «Khách có số mới thì ghi số ấy thành liên hệ riêng, tìm trên Zalo, rồi nhờ Trưởng nhóm gộp.» (Trưởng nhóm thấy «… rồi mới gộp.»), không chặn việc lưu; làm đúng thứ tự ấy thì cuộc nhắn được. Ca nào luật ấy khoá thì K thấy đúng một câu «Cuộc này đang khoá gửi. Nhờ Trưởng nhóm.», không có nút, không nói vì sao; «Mở khoá gửi» của ZL-3 không hiện với K. M đang gắn X, mà một số khác của M ra người Zalo Y đã nhắn từ trước, thì cuộc của Y ở lại «Chưa giao», Trưởng nhóm trả lời được, và K thấy «Số này ra một Zalo khác đang nhắn với sàn. Nhờ Trưởng nhóm.»; bỏ số ấy khỏi M, ghi thành một liên hệ riêng do K phụ trách rồi tìm lại thì cuộc của Y sang K. Khoá 30 ngày của lời mời còn nguyên.
- **AC-3 — Mời khách kết bạn, một lần bấm một lời mời (SP-3).** (cross-layer) Given Zalo báo M chưa là bạn · When K bấm «Kết bạn», sửa lời chào, bấm «Gửi lời mời»; bấm đúp; trình duyệt gọi lại; bấm Enter trong ô; lời chào trống hay quá
  150 ký tự; dịch vụ chết ngay sau khi gọi; hai Đầu khách, hay K và D, cùng mời một người; tới ngày 29 và 31 · Then Zalo giả nhận đúng một lời mời, tới đúng người, đúng từng chữ; ô có sẵn lời chào cho khách (Hỏi-4), không có mã căn hay tên K;
  Enter xuống dòng; đã mời thì Trưởng nhóm thấy «Đã mời kết bạn 24/12 · [Tên]»; K thấy tên khi chính K mời, người khác mời thì K chỉ thấy «Đã mời kết bạn 24/12»; còn Quản trị sàn chỉ biết nhắn được hay không, như ZL-3; hết ngày 30 mới mời lại được; không rõ kết cục thì nói chưa rõ và không tự gửi lại.
- **AC-4 — Khách không dùng hết lượt của chủ nhà.** (cross-layer) Given trần cả sàn là 100 lượt tìm và 20 lời mời một ngày · When các Đầu khách bấm tới lượt tìm thứ 41 và lời mời thứ 9; Đầu chủ và Trưởng nhóm bấm tới hết phần cả
  sàn; Đầu chủ dùng hết 100 lượt trước khi Đầu khách nào bấm; hai người cùng bấm ở lượt cuối · Then lượt tìm thứ 41 và lời mời thứ 9 của phía khách bị từ chối, chỗ nút là một câu nói lý do, còn Đầu chủ vẫn tìm và mời được; hết trần cả sàn thì mọi vai cùng bị từ chối với câu của cả sàn, kể cả khi phía khách chưa dùng lượt nào; không lượt nào vượt trần. Trưởng
  nhóm tìm hay mời một khách mua thì tính vào phần của khách.
- **AC-5 — Nhắn cho khách: mỗi tin một lần bấm, một khách (SP-3).** (cross-layer) Given M đã là bạn mà hai bên chưa nhắn gì · When K viết và bấm «Gửi»; bấm hai lần liền; đặt thẳng ở cửa và ở cơ sở dữ liệu một tin đầu tiên cho người chưa là bạn, đã mời, chưa tìm, không rõ
  quan hệ, là bạn với số Zalo cũ của sàn, có số vừa đổi sau lần tìm, đang bị khoá sau khi gộp, mới gắn bằng số tự khai, cho Q, cho P, cho hai người, cho nhóm, không có người bấm; Zalo từ chối, im, dịch vụ chết giữa chừng; 10 phút không ai làm gì; mở, lọc, sắp xếp bảng Liên hệ · Then lần bấm ra đúng một lời gọi tới đúng M, không kèm tên K; mỗi tin ra đúng một trong ba kết cục của
  ZL-2, không bao giờ tự gửi lại; khách đã tự nhắn tới và đã được nhận ra thì nhắn được dù chưa là bạn; mọi lần đặt thẳng bị từ chối ở cả hai lớp với 0 lời gọi; 10 phút và các thao tác xem có 0 lời gọi; không màn nào có nút tìm, mời hay nhắn cho nhiều khách.
- **AC-6 — Khách nhắn tới thì tin tới đúng người.** (cross-layer) Given M đã được tìm; một khách N của K chưa được tìm; một người chưa có trong sàn · When mỗi người nhắn một câu và một ảnh; K tìm N trên Zalo; T lưu người lạ thành liên hệ loại người mua bằng số người ấy tự cho,
  đặt K phụ trách, rồi K tìm số ấy: ra đúng người, ra người khác, ra không ai; T giao tay người lạ cho D rồi người ấy được nhận ra là khách mua; T thử giao tay cuộc của M cho D · Then trong
  30 giây tin của M ở cuộc của M trong Hộp thư của K, với «Chờ trả lời», và không vào «Chưa giao»; Đầu chủ không đọc được tin ấy. Zalo cho biết số của người nhắn, và số ấy là của đúng một khách mua trong sàn, thì tin vào thẳng người phụ trách; số nằm ở hai liên hệ thì không (chủ kho, 26/12: «Vào thẳng»). Zalo không cho biết số thì tin của N và người lạ ở «Chưa giao» của T; một lần tìm ra đúng người đưa cuộc sang Hộp thư của K, kèm mọi dòng còn giữ (dòng của người chưa gắn bị xoá khi đủ 30 ngày, như ZL-3);
  số tự khai không đủ. Đã nhận ra là khách mua thì lần giao tay cho D tạm không áp dụng: D hết đọc được ngay, ở chỗ cuộc ấy là câu «Người này là khách mua. Trưởng nhóm lo tiếp cuộc trò chuyện này.»; sau này người ấy thành chủ nhà, thôi là khách mua, thì lần giao lại có hiệu lực; liên hệ do D đứng phụ trách thì cuộc ở «Chưa giao» tới khi T đổi người phụ trách; giao tay cuộc của khách mua cho Đầu chủ bị từ chối với «Khách mua thì đổi người phụ trách ở Liên hệ.»
  Dòng báo của Đầu chủ không hiện vì M; với N và người lạ, dòng ấy thêm câu «Không phải chủ nhà của bạn thì nhờ Trưởng nhóm.» Ảnh thành câu báo như ZL-2. Hộp thư của K nói trước rằng khách chưa tìm trên Zalo mà nhắn tới thì Trưởng nhóm có thể thấy trước. Ở cuộc của người lạ khai số một khách mua, câu của ZL-3 thành «Số này là của một khách mua trong sàn.», Trưởng nhóm có nút «Tìm trên Zalo», người được giao thấy «Nhờ Trưởng nhóm tìm.»; vế «Bản này chưa gắn được cuộc trò chuyện với khách mua.» không còn ở màn nào.
- **AC-7 — Khách đổi tay thì cuộc đi theo.** (cross-layer) Given cuộc của M có tin và ghi chú · When T đổi người phụ trách M sang K2, sang một Đầu chủ; K bị khoá, bị gỡ, mất vai Đầu khách; M bị gỡ khỏi Liên hệ, được gộp vào một khách của K2, khách ấy được gộp vào M, M thôi là người mua; D ghi M là chủ nhà một căn mình giữ, rồi gỡ vì ghi nhầm;
  mỗi việc xảy ra lúc K đang viết, ngay sau khi K bấm «Gửi», ngay sau khi K bấm «Gửi lời mời», lúc một lần tìm đang chờ · Then sang K2 thì K2 thấy trọn dòng phía khách mua, K hết thấy; không còn Đầu khách nào phụ trách thì cuộc ở «Chưa giao» của T, không mất dòng nào; riêng M đã bị gỡ khỏi Liên hệ thì không ai trong sàn đọc được cuộc, tin vẫn lưu. Gộp hai khách của K và K2 thì người phụ trách bên được giữ thấy trọn dòng phía khách mua của cả hai cuộc, người kia hết thấy cả hai. M thành chủ nhà thì K hết thấy, gỡ ra thì K thấy lại; ai đọc được dòng nào ở AC-12. Tin, lời mời và lần tìm K bấm mà dịch vụ chưa nhận thì không đi, không tính vào lượt và khoá 30 ngày; ở mọi ca K mất M thì K chỉ thấy một câu
  «Bạn không còn xem được cuộc trò chuyện này.», chữ đang viết còn để chép; tin bị dừng mà K vẫn phụ trách M thì ghi «Chưa đi.» kèm «Gửi lại».
- **AC-8 — Mỗi việc một dòng quyền, sàn này không chạm sàn khác (SP-1).** (cross-layer) Given bốn vai, người hai vai, K2, một Đầu chủ đang được giao tay, và một Đầu khách của sàn khác · When từng người tìm, mời, đọc, nhắn, ghi chú, Xong với M, Q, P, U; qua màn, qua cửa, và thẳng ở cơ sở dữ liệu dưới vai API · Then khớp bảng quyền của
  thiết kế ở cả ba lớp: K đủ các việc với M, U và không việc nào với Q, P; D không thêm quyền nào với khách mua, kể cả bằng giao tay; T và Quản trị sàn như bảng ZL-3, thêm khách; dấu quan hệ Zalo của khách chỉ K và T đọc được; sàn khác đọc ra 0 dòng. Ở hồ sơ liên hệ của P và của Q, phần Zalo cùng nói một câu «Không nhắn được cho liên hệ này từ Hộp thư. Nhờ Trưởng nhóm.», nên phần Zalo
  không cho K biết thêm điều gì về P. Người vừa giữ căn của P vừa phụ trách P với vai Đầu khách thì làm được cả hai phía. Hai sàn cùng có số của M thì tin tới sàn nào chỉ ở sàn ấy.
- **AC-9 — Dữ liệu cá nhân và phần nội bộ (SP-4).** (cross-layer) Given chuỗi đánh dấu ở tên, số, tin, ghi chú, lời chào của M · When chạy trọn vòng, kể cả nhánh lỗi; dịch vụ đọc thẳng bảng liên hệ; T xoá dữ liệu cá nhân của M khi còn một tin và một lời mời đang chờ · Then ghi chú không có
  ở lời gọi Zalo nào hay trang khách; số chỉ hiện ba số cuối; tên và ảnh Zalo, lời chào quá 2 phút thì không lối nào đọc được, và ở lần gọi kế tiếp không còn trong bản đổ cơ sở dữ liệu; nhật ký hai phía có 0 chuỗi; dịch vụ bị từ chối ở mọi bảng ngoài danh sách chủ kho duyệt; xoá thì
  tin, ghi chú, dấu bạn bè, mã Zalo của M mất trong cùng lần xoá, hai việc đang chờ bị huỷ.
- **AC-10 — Bốn khổ, trạng thái, sáng tối, mô hình.** Given Hộp thư và Liên hệ của K trên dữ liệu mẫu · When mở ở 360, 414, 1024, 1440, sáng và tối · Then mỗi trạng thái của bảng ở `design.md` hiện đúng câu viết trước; không cuộn ngang, không vi phạm axe; tìm, mời, viết, gửi, Xong làm trọn bằng
  bàn phím; cột «Zalo» của Liên hệ ghi đúng chữ cho khách của K, «—» cho người khác, gồm cả P; mục «Hộp thư» của K đứng sau «Bảng hàng». Quyền, quan hệ, nhãn, sổ màn, trang quyết định khai đủ; `make ontology` xanh.
- **AC-11 — Zalo thật.** (cross-layer) Given số Zalo thử của sàn và một số thứ hai đóng vai khách, chưa là bạn, chưa từng nhắn nhau · When chủ kho tìm số ấy, gửi lời mời, bấm đồng ý trên điện thoại, tìm lại, nhắn một tin; số thứ hai trả lời; rồi số ấy đóng vai chủ nhà, gửi ba ảnh cùng một lần, và nhận một tin kèm thẻ căn · Then điện thoại nhận đúng một lời mời và đúng một tin, đúng chữ,
  không thấy tên người bấm; câu trả lời vào đúng cuộc trong Hộp thư của Đầu khách; màn không nói điều gì khác với điện thoại. Hộp thư hiện đúng ba ảnh trong cùng một nhóm; điện thoại nhận đúng một tin có thẻ căn, giống từng dòng. Nhật ký thử ghi mỗi bước, mười một bước: tên, giờ, đạt hay không, số lời mời hay số tin điện thoại nhận được, commit; không có số điện thoại, tên hay nội dung tin.
- **AC-12 — Người vừa bán vừa mua: mỗi bên chỉ đọc phần của mình.** (cross-layer) Given P có dòng của cả bốn loại trong bảng phía; M đang có tin chưa trả lời; một chủ nhà A có tin đã giữ từ trước khi được nhận ra; A2 là chủ nhà không còn căn, đang giao tay cho F · When D ghi M là chủ nhà một căn mình giữ; M nhắn về chuyện mua, rồi về căn ấy; D, K, T mở cuộc,
  bấm «Xong»; T gắn phía cho các dòng chưa rõ; người có cả hai vai, vừa giữ căn vừa phụ trách M, mở cuộc; D gỡ M ra vì ghi nhầm; D tìm ra A; A2 nhắn tiếp · Then D không đọc được dòng khách mua hay chưa rõ nào, K không đọc được dòng chủ nhà hay chưa rõ nào, ở cả màn, cửa và cơ sở dữ liệu; trong lúc M đứng tên căn thì K không thấy cuộc, không thấy câu nào về nó, đúng AC-7 và AC-8; D và người hai vai có tin chưa rõ thì thấy một câu «Có tin mới, Trưởng nhóm đang xem.»; T thấy dấu «Chưa rõ phía» và gắn bằng một trong
  hai nút «Về căn đang bán», «Về việc mua», gắn «Về căn đang bán» thì D đọc được trong 30 giây, gắn «Về việc mua» thì người hai vai đọc được trong 30 giây còn K chỉ đọc được khi M thôi đứng tên căn; gắn nhầm thì sửa được; «Chờ trả lời», «Xong» và thứ tự danh sách tính riêng cho từng phía, nên D bấm «Xong» không đóng phần khách mua; gỡ M ra thì K thấy lại đủ phần của mình, gồm dòng đã gắn «Về việc mua», còn dòng chưa gắn vẫn chỉ T, Quản trị sàn và người viết nó đọc và K không thấy câu nào báo về nó. D thấy đủ tin đã giữ của A, F thấy đủ tin của A2, như ZL-2 và ZL-3.
- **AC-13 — Tin chưa rõ là chuyện bán hay chuyện mua thì máy không gợi ý từ đó.** (cross-layer) Given P vừa là khách mua vừa đang là chủ nhà một căn D giữ; sàn đã bật gợi ý kết quả từ tin nhắn (ZL-6); P vừa báo giá mới cho căn ấy · When một tin của P còn «Chưa rõ phía» nằm sát trước câu báo giá, xen giữa, hay tới sau nó; câu hỏi của sàn còn «Chưa rõ phía», như «4 tỷ được không anh?», mà P đáp «được em»; T gắn «Về căn đang bán» hay «Về việc mua», rồi gắn lại cho đúng; P thôi là khách mua, nên máy tự ghi tin mới của P là chuyện bán; một tin mới tới hay vừa được gắn đúng lúc D bấm ghi
  · Then còn tin chưa rõ như vậy thì D không thấy gợi ý, không chữ nào của câu trả lời ấy được gửi đi đọc thêm, và bấm ghi thì 0 dòng, kèm câu «Chưa ghi: cuộc này có tin vừa tới hay vừa được xếp lại, nên gợi ý cũ không còn chắc.»; gắn «Về căn đang bán» thì gợi ý theo cả câu, tính cả tin ấy; gắn «Về việc mua» thì chữ của tin ấy không gửi đi: nằm trước hay sau thì có lại gợi ý từ phần còn lại, xen giữa câu trả lời thì vẫn không gợi ý; gắn nhầm rồi sửa thì máy đọc lại cả câu, mỗi câu nhiều nhất hai lần, và gợi ý từ nửa câu không ghi được nữa; chuyện mua xen giữa câu hỏi của sàn và câu trả lời thì gợi ý vẫn hiện khi T đã tự tay gắn câu trả lời là chuyện bán, còn máy tự ghi thì im tới khi sàn nhắn câu mới. Câu hỏi chưa rõ của sàn giữ gợi ý lại tới khi được gắn; quá một ngày thì thôi giữ khi P đã nhắn lại rồi sàn nhắn tiếp một câu khác về căn đang bán. Cơ sở dữ liệu chỉ trả lời có hay không, và chỉ cho Đầu chủ giữ căn của P; mọi người khác và sàn khác luôn nhận «không». Người chỉ là chủ nhà thì mọi thứ như ZL-6, không ai phải gắn gì.

## Coverage

Quét bằng morphological-scan (preset entity-feature cho cuộc trò chuyện với khách, test-matrix cho quyền).

- Trục người trong cuộc: khách của mình | khách của người khác | vừa là khách vừa là chủ nhà | từng là chủ nhà | từng là chủ nhà rồi bị gộp | chủ nhà | người lạ | khách chưa tìm → AC-1 ×6 | AC-6 ×3.
- Trục cách một cuộc được gắn vào khách: số Zalo cho biết, của đúng một khách mua | tìm ra đúng người | số tự khai | giao tay trước khi nhận ra → AC-6 ×4.
- Trục quan hệ trên Zalo: bạn | chưa | đã mời | không rõ | không có Zalo | gắn liên hệ khác → AC-2 | AC-3 | AC-5.
- Trục điều làm dấu bạn bè cũ đi: số đổi | hai số | sàn đổi số Zalo | gộp, không bên nào từng là chủ nhà | gộp, một bên từng là chủ nhà | số thứ hai ra người đã nhắn từ trước | đã từng gộp rồi mới thêm số → AC-2 ×7.
- Trục việc: tìm | mời | nhắn trước | trả lời | ghi chú | Xong → AC-2, AC-3, AC-5, AC-8.
- Trục đổi tay: Đầu khách khác | Đầu chủ | khoá | gỡ | mất vai | gộp vào khách của người khác | khách của người khác gộp vào | gỡ liên hệ | đổi loại | thành chủ nhà | thôi là chủ nhà | xoá dữ liệu → AC-7 ×11 | AC-9.
- Trục việc đang dở lúc đổi tay: đang viết | vừa gửi | vừa mời | đang tìm → AC-7 ×4.
- Trục phía của dòng: chủ nhà | khách mua | chưa rõ | chưa có phía | dòng cũ × tin tới | tin đi | ghi chú | dòng giao | dòng gọi xác nhận → AC-12 | AC-1.
- Trục chỗ của tin chưa rõ: sát trước | xen giữa | tới sau | câu hỏi của sàn × lúc mở | lúc bấm ghi × chưa gắn | chuyện bán | chuyện mua | gắn nhầm rồi sửa | máy tự ghi → AC-13.
- Trục trần: phần khách | cả sàn | Đầu chủ dùng hết trước × lượt tìm | lời mời → AC-4 ×6.
- Trục kết nối: chưa nối | đã ngắt | mất kết nối | hết phiên → AC-1 ×4.
- Trục kết cục một lần gọi: tới | từ chối | im | chết giữa chừng → AC-3, AC-5.
- Trục vai × lớp: bốn vai, hai vai, sàn khác × màn, cửa, cơ sở dữ liệu → AC-8.
- Trục chỗ dữ liệu có thể lộ: Zalo | trang khách | nhật ký | dịch vụ | câu chữ trên màn → AC-8 | AC-9 ×4.
- Trục khổ × sáng tối × trạng thái → AC-10. Zalo thật → AC-11.

## Đường đo

- Đúng khách mình phụ trách, không cuộc nào với chủ nhà: AC-1, AC-8. Một lần bấm một số, một lời mời, một tin: AC-2, AC-3, AC-5.
- Khách trả lời vào đúng cuộc trong 30 giây: AC-6. Đổi người phụ trách thì cuộc đi theo: AC-7. Đầu chủ vẫn còn lượt: AC-4.
- Có đáng làm tiếp phần gửi căn không: hai tuần sau khi lên bản chính, đếm số khách được mời, số người đồng ý, số cuộc có câu trả lời. Đọc từ sổ lượt và giờ của tin, không cần tên ai. Hiện **chưa có số thật nào** về khách có chịu kết bạn với Zalo của sàn hay không.

## Vai × Màn

Màn Hộp thư chưa có trong sổ màn của nhánh chính nên chưa khai ở `screens:` được. Khi ZL-2 vào, máy thêm `inbox`:

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| contacts | được — như ZL-4, không thêm gì (AC-8) | được — thêm cột «Zalo», tìm và mời khách của mình (AC-2, AC-3) | được — như ZL-3, thêm tìm và mời khách mua (AC-4, AC-8) | chặn — không vào màn Liên hệ (AC-8) |
| inbox | được — như ZL-3, không thấy cuộc với khách (AC-6, AC-8) | được — cuộc với khách của mình (AC-1, AC-5) | được — như ZL-3, thêm cuộc với khách (AC-6, AC-7) | được — như ZL-3, thêm cuộc với khách (AC-8) |

## Out of scope

- OOS-1 — Gửi căn cho khách từ ngăn «Gửi cho khách», lưu khách trong ngăn, Đã gửi: ZL-8. Kèm ảnh: ZL-8b.
- OOS-2 — Đầu khách trò chuyện với chủ nhà, và Đầu chủ trò chuyện với khách mua: người có cả hai vai làm được cả hai việc.
- OOS-3 — Giao tay một cuộc của khách mua, cho Đầu khách hay Đầu chủ: đổi người phụ trách ở Liên hệ là đủ.
- OOS-4 — Gửi nhóm, gửi nhiều khách, hẹn giờ, trả lời tự động (SP-3).
- OOS-5 — Báo khách nhắn tới ở màn khác hay trên điện thoại; dấu «đã xem»; ảnh, tệp, thoại.
- OOS-6 — Nhu cầu mua của khách cạnh cuộc trò chuyện: sản phẩm chưa ghi nhu cầu của khách.

> Out of scope = scope-truth (Gate 1 duyệt mục này). Rationale/trade-off từng mục → 1 entry `descope` trong `decisions.jsonl`.

## Notes

- **Chủ kho nới một chỗ lúc duyệt kế hoạch (25/12, Câu 1: «theo khuyến nghị»):** ai viết một dòng thì đọc lại được dòng ấy khi nó còn chưa rõ phía, chừng nào còn mở được cuộc trò chuyện. Trưởng nhóm gắn phía rồi thì theo phía ấy.
- **Cùng lúc, Câu 2: «theo khuyến nghị»:** lần giao tay cho Đầu chủ tạm ngưng chừng nào người ấy còn mang loại khách mua, kể cả khi đã đứng tên một căn. Người giữ căn vẫn đọc phần chủ nhà. Chỗ này giữ đúng phạm vi.
- Hạn chế đã biết, chủ kho nhận ngày 29/12 («(a)»), chủ nhà nhắn trả giá cho căn khác: người trong sổ chỉ được ghi là chủ nhà mà nhắn «Căn góc bên em đang rao, anh trả 4 tỷ nhé.» thì câu ấy được coi là chuyện bán. Khi sàn đã bật đọc, câu ấy tới Claude, đã che số điện thoại và tên, và có thể hiện gợi ý sai cho căn của họ; Đầu chủ phải bấm thì giá mới được ghi. Nhận giới hạn này không phải là lời cho mở cửa gửi.
- Hạn chế đã biết, Đầu chủ giữ căn có thể đoán ra: gợi ý không hiện mà cũng không có tin nào đang chờ thì họ đoán được người này có nhắn chuyện mua với sàn. Họ không đọc được chữ, số tin hay giờ của tin ấy.
- Hạn chế đã biết, đổi một tin sang chuyện mua đúng lúc máy đang gửi: chữ ấy vẫn tới Claude; gợi ý từ lượt đó không được dùng.
- Hạn chế đã biết, tin sàn gửi từ điện thoại không vào Hộp thư (ZL-4): sàn hỏi giá từ điện thoại, chủ nhà đáp «được em» thì máy không biết là được giá nào và có thể gợi ý giữ giá cũ. Tin ấy cũng không làm gợi ý chạy lại.
- Hạn chế đã biết, câu hỏi giá quá một ngày không ai gắn, chủ nhà đáp chuyện khác, sàn nhắn «anh xem giúp em nhé», chủ nhà đáp «được em»: máy có thể gợi ý giữ giá cũ.
- Hạn chế đã biết, với người vừa bán vừa mua: câu xã giao chưa gắn phía, của họ hay của sàn, cũng làm máy im; chỉ Trưởng nhóm gắn được; tin chờ gắn là câu của sàn thì Đầu chủ không được báo vì sao không có gợi ý. Người đã thôi đi mua còn gặp khi tin cũ của họ chưa được gắn.
- Để sau 31/12, chủ kho chọn ngày 29/12: dấu «Chưa rõ phía» ở danh sách Hộp thư. Tới lúc ấy Trưởng nhóm phải mở từng cuộc mới biết có tin chờ gắn.
- Đo với Claude thật, một lượt cho AC-13: 160 tin mẫu tính vào ngưỡng như ở ZL-6. Tám tin tự viết về chủ nhà trả giá cho căn khác **không tính vào ngưỡng nào**, chưa ai soi nhãn; kết quả của chúng ghi thành một dòng riêng, ở `do-mua-can-khac.json`. Trần tiền cộng dồn với số đã tiêu ở ZL-6; mọi kết quả nằm ở hồ sơ này, không ghi gì vào hồ sơ ZL-6.
- Hạng T3: thêm quyền, dữ liệu cá nhân của khách, có migration.
- Luật sản phẩm: SP-1 — hai hàm của dịch vụ Zalo làm thêm việc với khách mua, cần lời chủ kho (Hỏi-5, quyết định 0093). SP-3 — một lần bấm gửi một tin hay một lời mời tới đúng một người, không gửi hàng loạt (đúng chữ câu mới của SP-3 ở PR #428: «Mỗi lần bấm gửi một tin hay một lời mời kết bạn tới đúng một người; sản phẩm không gửi hàng loạt.»; ngày 24/12 đã chấm, chưa gộp). Dòng dấu hiệu mới của SP-3 bắt cả `.sendMessage(`, `.sendFriendRequest(`: hàng này không thêm lời gọi nào như vậy, nên dấu hiệu báo là có chỗ sai. SP-4 — ghi chú và tên người phụ trách không ra ngoài.
- Luật có sẵn được dùng lại, không hỏi: liên hệ đang là chủ nhà một căn thì người phụ trách phía khách thôi thấy số và tên (hàng 13a, chủ kho đã chọn). Người từng là chủ nhà thì Đầu khách không đọc được phần cũ, vì phần ấy có thể chứa giá và ghi chú với chủ nhà (Hỏi-6).
- Hạn chế đã biết: người đã bán xong mà còn đứng tên căn thì vẫn là chủ nhà, nên Đầu khách chưa nhắn được từ Hộp thư tới khi gỡ người ấy khỏi căn; trong lúc ấy Trưởng nhóm nhắn.
- Hạn chế đã biết: K vẫn có thể đoán ra P là chủ nhà. Màn Liên hệ hôm nay đã nói «đang là chủ nhà của N căn» khi gỡ một liên hệ, và cột «Zalo» của P là «—». Hàng này không thêm câu nào nói điều ấy và không sửa câu cũ của Liên hệ.
- Hạn chế đã biết (chủ kho nhận 21:29:56 ngày 25/12 trên thẻ ZL-2, giám sát chuyển lời): máy xếp phía của tin theo quan hệ của người ấy với sàn, không đọc nội dung. Người đứng tên một căn mà chưa có loại Người mua hay Người thuê thì Đầu chủ giữ căn đọc được cả tin họ hỏi mua nhà. Không có phần chặn. Hàng ZL-9 cho Quản trị sàn xem ai đã gắn cuộc nào với liên hệ nào, lúc nào; làm trước khi phát hành.
- **Phạm vi ZL-3 đã duyệt chỉ khoá sau khi gộp với chủ nhà;** gộp hai khách mua thì chưa ai duyệt, nên là Hỏi-7.
- **Hạn chế đã biết, từ luật khoá của ZL-3 (Hỏi-7):** Trưởng nhóm gộp nhầm hai khách mua thì cuộc vẫn gửi được, nên câu trả lời có thể tới người không phải khách ấy. Giảm bằng ba điều, không chặn hẳn: chỉ Trưởng nhóm gộp được; hộp gộp của ZL-3 hỏi hai liên hệ có là một người không; câu nhắc ở AC-2. Sổ liên hệ đã ghi sẵn ai gộp, lúc nào, hai liên hệ nào, nhưng lần gộp không hoàn tác được. Gộp nhầm hai khách của hai Đầu khách thì người phụ trách bên được giữ đọc được ngay toàn bộ tin và ghi chú phía khách mua của người kia, còn Đầu khách kia mất cuộc ấy. Việc này xảy ra khi gộp, chưa cần ai bấm gửi, nên câu nhắc hay khoá gửi đều không chặn được. Hôm nay lần gộp đã cho người ấy mở được số của khách kia và lấy khách khỏi Đầu khách kia; phần hàng này thêm là tin và ghi chú trong cuộc trò chuyện.
- **Hạn chế đã biết, từ luật khoá của ZL-3:** hai ca khoá gửi mà không ai mở được, chỉ còn gọi điện, vì lối gọi xác nhận của ZL-3 cần số của người đang đứng tên căn: (1) khách được gộp với một người từng là chủ nhà mà số của người ấy không còn Zalo; (2) khách đã từng được gộp nhắn tới **lần đầu** từ một số sàn chưa có, rồi số ấy được ghi thẳng vào liên hệ đã gộp và tìm ra đúng người. Ca (2) tránh được bằng câu nhắc ở chỗ thêm số (AC-2).
- **Hai ca khoá nhưng còn lối mở:** khách đã nhắn, đã từng được gộp, rồi mới đổi số; và khách có hai số ra hai người Zalo rồi một số đổi. Gỡ liên hệ ấy, ghi lại một liên hệ mới bằng số mới, tìm lại là nhắn được. Đầu khách phụ trách tự làm được, nhưng phải chép lại ghi chú của liên hệ cũ.
- **Vào nhánh chính sau hai hàng khác (giám sát chốt 26/12):** nhánh này mang sẵn mã và hồ sơ của `don-mot-khoi-mot-kieu` (PR 438) và `canh-mot-khoi-mot-kieu` (PR 452), vì ZL-5 đứng trên hai hàng ấy. Cả hai vào nhánh chính trước ZL-8a. Không tách.
- **Hạn chế đã biết, từ AC-12:** ảnh khách gửi cũng là một dòng tin tới. Với người vừa mua vừa là chủ, Đầu chủ chỉ thêm được ảnh ấy vào căn sau khi Trưởng nhóm gắn phía. Hợp đồng không nói riêng về ảnh.
- **Hạn chế đã biết (giám sát chốt 26/12 cho mọi hàng):** 15 phép phá của ba hồ sơ đã chấm không còn cắt trúng mã sau hàng này: 10 của ZL-3, 4 của ZL-4, 1 của ZL-5. Bài kiểm của các hồ sơ ấy vẫn chạy; phép phá trỏ lại sau mốc.
- **Hạn chế đã biết:** lời mời đã vào hàng chờ rồi sàn mới đổi số Zalo thì Đầu khách đọc «Chưa đi: Sàn đã đổi số Zalo.», chưa được chỉ việc phải làm. Bấm gửi lại thì màn nói đúng câu: gọi khách, hoặc tìm lại trên Zalo.
- **Ai dựng: MacBook.** Hai giám sát chốt 24/12: Studio soạn phạm vi rồi bàn giao, MacBook dựng.
- **Dãy đủ, hai giám sát chốt 24/12:** ZL-2 → ZL-4 → ZL-3 → ZL-5 → ZL-6, ZL-7 → ZL-8a. ZL-6 và ZL-7 đứng trước theo lời chủ kho 08/12 «Chủ nhà trước». ZL-7 chỉ đứng trên ZL-2 nên có thể chen sớm. Đây là thứ tự ưu tiên: mã của hàng này không dùng gì của ZL-6 hay ZL-7, nên `dung_tren` trong lộ trình không thêm hai hàng ấy.
- Đường nền hạ tầng chưa chạy: phiên soạn phạm vi không có khe máy. Chạy trước khi viết mã, trên nhánh đã có ZL-2, ZL-4, ZL-3, ZL-5, ZL-6 và ZL-7.
- **Hàm có sẵn trả lời thêm một điều (chủ kho duyệt 26/12, 20:55):** `app.conversation_given()` đã được duyệt ngày 25/12; nay nó nói thêm cuộc này có tách ra sau một lần gộp hay không, và vai chạy hàm được đọc cột `left_merge_at`. Không có hàm mới. Chỉ hai nhóm nhận câu ấy: người đọc cả sàn, và Đầu chủ đọc được phía chủ nhà của cuộc. Đầu khách không nhận. Bài gác hàm đặc quyền chỉ so tên hàm nên vẫn xanh; vì thế ghi ở đây.
- Bài của ZL-4 đổi theo hàng này: `tests/e2e/ket-ban.spec.ts` trước đo Đầu khách không có cột «Zalo», nay đo Đầu khách có cột ấy khi sàn đã nối Zalo (bảng Vai × Màn, dòng `contacts`, AC-10) và không vai nào có khi sàn chưa nối.
- Mốc so Hộp thư (`tests/e2e-db/khach-nhu-truoc.json`) ghi lại ngày 26/12 trên cây của ZL-7, tức cây trước hàng này: phần Đầu chủ thêm nút «Lọc» (đã ở nhánh chính) và «Kèm căn» (ZL-7), phần Trưởng nhóm không đổi. Câu ở Hộp thư trống của Đầu khách theo `design.md`, dòng `ST-inbox-khach-nhac`: «… Trưởng nhóm có thể thấy trước.»
- Hạn chế đã biết: khách có hai cuộc ở hai tài khoản Zalo của sàn, cuộc mới bị khoá vì lần gộp đã tách, thì Đầu khách mở ra cuộc mới đang khoá, còn Trưởng nhóm mở ra cuộc cũ.
- Bài cũ đổi: Đầu khách mở một cuộc mình không được đọc thì cửa trả 404 thay vì 403 (`tests/db/the-can-anh-cua.db.test.ts`), theo quyết định d-20261225T084954Z-56.
- Bài cũ đổi theo AC-1: bài thanh dưới ở điện thoại (`tests/e2e-db/ap-0312.spec.ts`) nay chờ Đầu khách có «Hộp thư».
- Hạn chế đã biết, từ khoá chống bấm đúp của ZL-4: bấm nút gửi trong khoảng 0,6 giây sau khi nút hay nội dung phải đọc vừa hiện ra thì lần bấm ấy không tính và màn không báo gì; bấm lại là đi. Khoá này để một cú bấm đúp không thành một tin người bấm chưa kịp đọc.
- **Hạn chế đã biết:** người chỉ là Quản trị sàn không thấy câu «Số này là của một khách mua trong sàn.»; câu ấy dành cho Trưởng nhóm và người được giao, là người lưu được người lạ (AC-6).
- **Hạn chế đã biết:** số đã bị bỏ đi khi gộp hai liên hệ, hoặc số nằm ở hai liên hệ, thì màn không nói là của khách mua, với mọi vai. Số được giữ lại khi gộp thì vẫn nói như thường.
- **Hạn chế đã biết, thử với Zalo thật (AC-11): 5 trên 11 bước đạt trọn trên mã này, 1 bước một phần, 5 bước ở bản 28/12.**
  - Đạt trọn, ngày 30/12: tìm, mời, đồng ý, tìm lại, nhắn một tin. Lần thử dừng trước bước trả lời vì hội thoại đã có một dòng đến mà chủ kho cho biết điện thoại thứ hai không gửi; lý do này lấy từ lượt chạy, không có trong nhật ký.
  - Một phần, ngày 30/12, trong lần thử của hàng gửi căn cho khách: câu trả lời thật tới số của sàn, được ghi đúng cho khách ấy và thấy ở màn «Đã gửi». Chưa ai xem nó ở Hộp thư của Đầu khách với Zalo thật.
  - Ở bản trước, ngày 28/12: ba ảnh và thẻ căn với chủ nhà. Từ đó hàng này đổi cách gộp ảnh theo phía và các hàm giao việc, nhận tin trong cơ sở dữ liệu.
  - Những phần chưa xem với Zalo thật trên mã này được đo bằng Zalo giả.
- **Hạn chế đã biết, dòng đến không ai gửi lúc hai bên thành bạn (chủ kho xếp ngoài phạm vi ngày 30/12):** nhiều khả năng Zalo tự chèn dòng ấy; chưa biết nó thuộc loại nào.
  - Sản phẩm tưởng đó là tin của họ, nên cuộc hiện «Chờ trả lời» dù họ chưa nhắn gì.
  - Từ lúc đó, người giữ căn (với chủ nhà) hay người phụ trách (với khách mua) nhắn được ngay mà chưa cần tìm lại. Quản trị sàn cũng nhắn trước được cho cả chủ nhà lẫn khách, và Trưởng nhóm nhắn trước được cho chủ nhà, dù không giữ căn hay phụ trách họ.
  - Không tin nào tự đi: vẫn phải có người bấm gửi từng tin.
  - Phía chủ nhà, lỗi này đã có trên `main` từ hàng kết bạn ZL-4 (PR 445): đọc từ mã, chưa đo trên `main`. Hàng này đưa nó sang phía khách mua.
  - Đo trên Postgres bằng dữ liệu giả, không phải Zalo thật: 6 trên 8 ca sai. Chưa sửa; để sau 31/12.
- **Hạn chế đã biết, các loại tin Zalo khác chưa đo:** cuộc gọi nhỡ, nhắc hẹn, đổi ảnh nền, tự xoá tin, chuyển khoản, trả lời tự động. Loại nào Zalo gửi dạng chữ thì Hộp thư hiện như lời người ấy viết, và máy có thể dựa vào đó mà gợi ý câu trả lời. Người ở sàn vẫn đọc rồi tự bấm gửi. Đo dần sau 31/12.
- **Hạn chế đã biết, trình đơn ở trang Liên hệ tự đóng (giám sát chốt 30/12: khai ở đây, sửa sau 31/12):** ở trang Liên hệ, bấm «Tìm trên Zalo» rồi mở trình đơn ở đầu cột trong lúc chờ, thì vài giây sau trình đơn tự đóng khi có kết quả; phải mở lại, không mất dữ liệu.
  - Trình đơn «…» của từng hàng cũng bị như vậy.
  - Trên máy chậm, bấm ngay lúc trang vừa hiện thì cú bấm có thể bị mất, phải bấm lại.
  - Có sẵn trên `main`, không phải do hàng này. Đo trên trình duyệt ngày 30/12; riêng «…» trên `main` mới đo bằng bài kiểm không có trình duyệt.
  - Bài `khach-nhan.spec.ts` từng đỏ 2 trên 5 lượt vì không mở được trình đơn. Bài đã sửa một dòng để chờ trang sẵn sàng rồi mới bấm, nên không còn bắt được lỗi bấm quá sớm. Không còn dấu vết của hai lượt đỏ ấy: nguyên nhân mới là tái hiện cùng kiểu trên trình duyệt bị làm chậm, dòng cũ hỏng 12 trên 12, dòng mới 0 trên 12.
- **Hạn chế đã biết, màn thấp (giám sát chốt 27/12):** điện thoại xoay ngang, hoặc đang mở bàn phím mà cuộc có câu báo dài, thì không đọc được tin và không bấm được «Gửi lại», «Xếp lại tin». Đóng bàn phím và để máy dọc thì được. Ô viết và nút «Gửi» vẫn cuộn tới được. Đo bằng cửa sổ thấp trên trình duyệt máy tính, chưa trên điện thoại thật.
- **Phụ thuộc hàng ZL-3:** câu «số này là của một khách mua» hỏi hàm `app.messaging_claimed_is` của ZL-3, một hàm còn chờ lời chủ kho. Chủ kho không cho hàm ấy thì chỗ này phải làm lại trước khi chấm.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-30:
  - Trong-1 (AC-8): «Xong» bị từ chối với người vừa là Đầu chủ vừa là Đầu khách khi cuộc chỉ có dòng họ viết, và màn báo sai là khách vừa nhắn thêm. Sửa sau 31/12.
  - Trong-2 (AC-12): Khách từng là chủ nhà qua hai lần gộp liên hệ: Trưởng nhóm gắn nhầm phía rồi mở lại cuộc thì có thể không thấy trình đơn sửa. Suy từ mã, chưa đo. Sửa sau 31/12.
  - SP-1: luật cách ly bị chạm theo chữ ở hai tệp phá thử, chỉ chạy trên cơ sở dữ liệu tạm.
  - SP-3: luật «người luôn bấm gửi» bị chạm theo chữ ở tên một hàm kiểm quyền; hàm không gửi gì.
  - Ngoài-1: Hộp thư đọc thẳng bảng liên hệ và căn, thay vì hỏi qua cửa của hai mô-đun ấy. Người dùng không thấy khác.
  - Ngoài-2: Trần 150 chữ của lời chào viết ở hai chỗ; ngày ký hai chỗ bằng nhau.
  - Ngoài-3: Bộ mẫu của khách mua dùng lời chào của chủ nhà. Khách thật nhận đúng câu đã duyệt.
  - Ngoài-4: Cuộc đã «Xong» tự về «Đang mở» khi Trưởng nhóm giao cuộc của người lạ, hoặc khi thêm ghi chú sau lúc khách mua đứng tên một căn.
  - Ngoài-5: Lớp màn của bảng quyền mới đo ba tình huống; cửa máy chủ và cơ sở dữ liệu đo đủ mọi vai, mọi việc.
  - Ngoài-6: 12 ô của bảng kiểm quyền báo đạt mà chưa thật sự đo; các việc ấy có bài khác đo.
  - Ngoài-7: Phép kiểm trên trình duyệt rằng Quản trị sàn không nhận được số của khách còn lỏng; ở cơ sở dữ liệu đã đo chặt.
  - Ngoài-8: Phép kiểm trên trình duyệt rằng không ai đọc được cuộc của liên hệ đã gỡ vẫn đạt cả khi trang báo lỗi; ở cơ sở dữ liệu đã đo đủ.
  - Ngoài-9: Bài trên trình duyệt không nhận ra khi khung chờ của danh sách biến mất; có bài khác giữ.
  - Ngoài-10: Bài về quyền của dịch vụ Zalo trên bảng tin mới thử việc sửa, chưa thử xoá và tạo.

### Thứ tự và tệp đang có hàng khác giữ (24/12, 20:15)

Hàng này đứng **sau ZL-2 → ZL-4 → ZL-3 → ZL-5 → ZL-6, ZL-7**, và phần màn sau NQ-B. Viết mã khi cả bảy đã vào nhánh chính, không dựng trên nhánh của hàng khác. ZL-5 không phải điều kiện của tính năng, nhưng hai hàng cùng sửa hàm quyết tin nào được đi và cùng mở tin đầu tiên cho người đã là bạn, nên làm sau thì dùng lại được. ZL-8 và ZL-8b đứng sau hàng này.

| Tệp hàng này sẽ sửa | Ai giữ trước | Tới khi (dự kiến của MacBook, 19:39 ngày 24/12) |
| --- | --- | --- |
| `src/modules/messaging/**`, `src/app/api/v1/messaging/**`, `src/app/(app)/inbox/**` | MacBook: ZL-2 rồi ZL-4. Sau đó Studio: ZL-3 rồi ZL-5 | ZL-2 chiều tối 25/12, ZL-4 26–27/12; ZL-3, ZL-5 chưa có giờ |
| `src/app/(app)/nav.ts` | ZL-2, rồi ZL-3 | chiều tối 25/12; ZL-3 chưa có giờ |
| `src/modules/contacts/contacts-http.ts`, `contacts.ts` | ZL-4, rồi ZL-3 | 26–27/12; ZL-3 chưa có giờ |
| `src/modules/contacts/server.ts`, `briefs.ts` | ZL-2, ZL-4, rồi ZL-3 | như trên |
| `src/modules/contacts/create.ts` (chưa có) | ZL-3 tạo; AC-6 cần để lưu người lạ thành khách mua | ZL-3 chưa có giờ |
| `src/modules/contacts/ui/contacts-grid.tsx`, `person-slots.tsx` | NQ-B, ZL-4, rồi có thể ZL-3 và ZL-5 | NQ-B 26/12, ZL-4 26–27/12 |
| `services/zalo/**` | ZL-2, rồi ZL-4 | như trên |
| `db/migrations/`, trang quyết định | ZL-4 073; ZL-3 074–077 và 0103; ZL-5 078–079 và 0104 | số của hàng này xin giám sát lúc viết mã |
| `db/tests/cach-ly.sql`, các bài khoá sổ quyền ở `src/modules/identity/`, `ontology/{actions,labels}.yaml` | ZL-2, ZL-4, ZL-3 | ghép tay, đếm lại số ô ở nhánh chính lúc bắt đầu |

ZL-6 và ZL-7 cũng ở vùng Zalo của MacBook, đứng trước hàng này và chưa có phạm vi: có phạm vi rồi thì đọc lại bảng này trước khi viết mã.

### Giả định về hàng chưa có mã

| Giả định | Nếu đổi thì làm lại |
| --- | --- |
| **ZL-3 dựng đúng phạm vi chủ kho đã duyệt lúc 17:37 ngày 24/12** (đọc ở `f504e1d6d`, đọc lại ở bản chốt `721b1c8a7`): Trưởng nhóm và Quản trị sàn đọc mọi cuộc, người lạ ở «Chưa giao», lưu người lạ thành liên hệ. Kế hoạch đã chốt ở `721b1c8a7` ngày 24/12; chưa có mã | Phạm vi đã duyệt nên phần này không còn phải đoán. Kế hoạch đổi luật khoá thì đối chiếu lại AC-2, AC-5 trước khi viết mã |
| ZL-3 có một hàm «ai lo cuộc này» (`app.messaging_in_charge`), mọi cửa, luật theo dòng và «Chưa giao» cùng hỏi hàm ấy | Hàng này thêm vế «phụ trách liên hệ», tắt vế giao tay với khách mua. Riêng luật đọc **từng dòng** thì phải thêm điều kiện về phía, vì ZL-3 cho ai thấy cuộc là đọc mọi dòng |
| ZL-3 tách liên hệ tự khai và liên hệ đã kiểm, và quyết khoá hay mở ở một hàm duy nhất (`app.messaging_ground`): khoá sẵn, chỉ mở khi có căn cứ | Hàng này gọi hàm ấy, không thêm luật thứ hai. Đã chạy luật thuần của ZL-3 với 48 ca khách mua ngày 24/12, ở `f504e1d6d` và ở bản chốt `721b1c8a7`, cùng kết quả: kết quả ở `khop-zl3.md` |
| Hộp «Lưu thành liên hệ» của ZL-3 cho chọn loại liên hệ; ZL-3 còn hỏi chủ kho điều này ở Cổng Kế hoạch | Chủ kho chọn bỏ ô ấy và luôn ghi là người bán: AC-6 không lưu được người lạ thành khách mua, hàng này phải thêm ô chọn |
| ZL-4 dựng khối người Zalo, ô lời chào, cột «Zalo», `MessagingRelation` và khoá 30 ngày | ZL-4 đổi câu hay nút thì đổi theo; ZL-4 không có thì hàng này không làm được |
| Bảng ở migration 072 chỉ nhận chủ nhà (MacBook báo 24/12) | Hàng này cho nhận thêm khách mua; 072 nhận sẵn thì bớt việc |
| ZL-5 cho gửi tin đầu tiên khi lần tìm gần nhất báo là bạn, ở đúng số Zalo nay của sàn, số chưa đổi | Dùng lại đúng điều kiện và các ca đo của nó, thay «còn giữ căn» bằng «còn phụ trách khách». ZL-5 bị hoãn thì hàng này tự mở khoá ấy, chỉ cho khách |
| Trần 100 lượt tìm và 20 lời mời là của cả sàn | Đổi số chung thì đổi phần 40 và 8 ở AC-4 |

### Nếu chọn khác khuyến nghị

| Câu | Chọn | Hợp đồng đổi gì |
| --- | --- | --- |
| Hỏi-1 | chỉ Trưởng nhóm đọc và trả lời khách | AC-1, AC-5 bỏ; còn khoảng 8 tiêu chí; Đầu khách thấy dấu «Khách đã trả lời» và nhờ Trưởng nhóm |
| Hỏi-1 | của sàn, nhưng Quản trị sàn không đọc | thêm một dòng riêng trong bảng quyền ZL-3; AC-8, AC-12 đổi một vế |
| Hỏi-1 | khách là của Đầu khách | Quản trị sàn không đọc cuộc với khách: thêm một dòng riêng trong bảng quyền ZL-3, AC-8 đổi một vế; Đầu khách nghỉ thì cuộc đi đâu phải soạn thêm ở AC-7 |
| Hỏi-2 | gửi căn trước, cho khách đã là bạn | dùng bản nháp 12 tiêu chí đã có ở nhánh `claude/gui-can-qua-zalo-cua-san`; câu trả lời chỉ Trưởng nhóm đọc được |
| Hỏi-3 | dùng chung, ai bấm trước được trước | AC-4 bỏ hai số 40 và 8 |
| Hỏi-4 | lời chào có tên người mời | AC-3, AC-9 thêm tên K vào chữ đi ra |
| Hỏi-5 | không mở | không làm được hàng này |
| Hỏi-6 | Đầu khách vẫn đọc và trả lời phần mua khi khách đang đứng tên căn | bỏ vế «không đang là chủ nhà» của Đầu khách phụ trách: AC-1, AC-7, AC-8, AC-12 đổi, thêm câu «Có tin mới, Trưởng nhóm đang xem.» cho Đầu khách; phải chỉnh lời hứa «Hộp thư không cho biết thêm ai là chủ nhà» |
| Hỏi-6 | thành chủ nhà thì cả cuộc sang Đầu chủ | bỏ AC-12; Đầu chủ đọc cả chuyện mua và ghi chú của Đầu khách; khi gỡ người ấy khỏi căn thì Đầu khách không lấy lại được điều Đầu chủ đã đọc |
| Hỏi-6 | tin tới chưa rõ phía thì Đầu chủ đọc luôn | AC-12 bớt nút gắn phía; Đầu chủ không phải chờ, nhưng đọc được chuyện mua của khách ấy |
| Hỏi-7 | gộp xong thì khoá tới khi số cũ của khách ra đúng người | AC-2, AC-5 và E2 đổi vế gộp; phải sửa hàm khoá của ZL-3; thêm lối gọi xác nhận cho khách mua, khoảng hai tiêu chí, nên hàng vượt 12 và phải tách |

### Bài cũ đổi

Kê theo tên tệp ở Cổng Kế hoạch, khi ZL-2, ZL-3, ZL-4 đã vào nhánh chính. Đã biết trước: bài «Đầu khách không đủ quyền» ở Hộp thư của ZL-2 và ZL-3; bài «Đầu khách không có cột Zalo» của ZL-4.

Đổi ngày 27/12, theo AC-6: bài trình duyệt chung của Hộp thư, viết ở ZL-3 (`tests/e2e/hop-thu-nhieu-nguoi.ts`, trạng thái «number-of-a-buyer»), đợi câu «Số này là của một khách mua trong sàn.» cùng nút «Tìm trên Zalo», và đỏ nếu vế «Bản này chưa gắn được…» quay lại. Cuộc gắn được với đúng khách sau khi tìm ra thì `tests/db/khach-tin-toi.db.test.ts` giữ. Theo AC-1: cảnh «ai mở được Hộp thư» của ZL-2 (`tests/e2e-db/hop-thu-canh.ts`) từng đòi Đầu khách bị chặn cả màn; nay đòi Đầu khách vào được Hộp thư, không thấy cuộc của chủ nhà ở danh sách hay ở địa chỉ của nó, và năm cửa còn lại trả 403 hoặc 404, không lộ câu nào.
