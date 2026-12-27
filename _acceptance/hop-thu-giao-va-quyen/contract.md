---
schema_version: 1
feature: Trưởng nhóm thấy cuộc trò chuyện chưa giao, giao cho một người, và mỗi vai chỉ thấy đúng phần của mình trong Hộp thư
slug: hop-thu-giao-va-quyen
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [ui, api]
screens: [inventory, contacts, inbox]
status: implemented
approved_by: Phan Le Manh
approved_at: 2026-12-24
design_doc: _acceptance/hop-thu-giao-va-quyen/design.md
---

# Acceptance Contract: hop-thu-giao-va-quyen

## Context

Hàng ZL-3 của lộ trình (đợt `zalo-1`, mã HT5, HT6, HT7), đứng trên ZL-2 (Hộp thư), ZL-4 (tìm trên Zalo, kết bạn) và 18a (khoá
người, bàn giao). Nền là lời chủ kho 08/12: «Tài khoản zalo là tài khoản chung của sàn và phân quyền theo lời khuyên». Bảng quyền
khuyến nghị ở `docs/zalo-inbox/phan-tich.md` mục 4. Chủ kho trả lời «có làm» ngày 24/12, cùng lúc duyệt phạm vi.

ZL-2 và ZL-4 để lại cho hàng này: tin của chủ nhà không còn căn nào, số lạ, Trưởng nhóm tìm và mời, và **người chưa là chủ căn nào**. Lộ trình chưa ghi điều cuối; thẻ nêu để chủ kho biết.

ZL-2 đã duyệt một luật khác câu của lộ trình: không lưu ai được giao, mà **ai giữ căn của chủ nhà thì thấy cuộc trò chuyện**. Hàng
này giữ luật ấy làm mặc định và thêm phần còn thiếu: giao tay, cuộc không ai thấy, số lạ, và hai vai Trưởng nhóm, Quản trị sàn.
Luật sản phẩm chạm: SP-1, SP-3, SP-4. Thiết kế: `_acceptance/hop-thu-giao-va-quyen/design.md`.

Trong các tiêu chí: S là một sàn đã nối Zalo; G là Trưởng nhóm, Q là Quản trị sàn, K là Đầu khách; D, E, F là Đầu chủ, mỗi người một vai;
A là chủ nhà, D giữ một căn của A; X là người nhắn tới mà Zalo không cho biết số. «Zalo giả» là bản thay thư viện của ZL-1, ZL-2.

## Điều đang giả định về ZL-2 và ZL-4

Phạm vi hai hàng đã duyệt ngày 24/12 nhưng mã chưa vào nhánh chính, nên tên và cột còn có thể đổi. Khi ZL-2 vào, máy đối chiếu lại
từng dòng rồi mới viết mã.

| # | Giả định | Nguồn | Sai thì phải làm lại |
| --- | --- | --- | --- |
| G1 | Quyền xem cuộc suy từ căn đang giữ lúc đọc, chặn ở cơ sở dữ liệu, không lưu người được giao | Phạm vi ZL-2 đã duyệt | Luật nằm nhiều chỗ thì gom về một hàm trước; tiêu chí giữ nguyên |
| G2 | Tin của người chưa nhận ra được giữ kèm mã người dùng Zalo; gắn liên hệ sau thì cuộc và tin hiện ra. Hôm nay chưa vai nào đọc được | MacBook xác nhận 24/12 | Không còn là giả định; ai được đọc là Hỏi-3 |
| G3 | Gửi cho người chưa gắn liên hệ đang bị chặn (`not-allowed`); hàng này mở khoá ấy theo Hỏi-5 | MacBook xác nhận 24/12 | Hỏi-5 chọn lối kia thì bỏ phần mở khoá |
| G4 | Màn đọc lại theo nhịp 3 giây khi đang mở một cuộc | MacBook, 24/12 | Nhịp khác thì đổi con số ở AC-8 |
| G5 | Sáu chỗ ở migration 072 phải đổi, thêm dòng quyền chưa đủ; danh sách ở `design.md`. Bảng `messaging_relations` của ZL-4 chỉ mở thêm cho Trưởng nhóm, không cho người được giao hay Quản trị sàn. Người bấm gửi vốn đọc được kết cục của tin mình (`app.messaging_read_task`), không phải đổi | Mã 072 ở PR nháp #430, `89ab9feb1`: ba chỗ MacBook nêu, ba chỗ phiên soát thấy thêm, đã đối chiếu mã 24/12 | Mã đổi trước khi vào nhánh chính thì đối chiếu lại; ca đo thẳng dưới vai API ở E2 giữ nguyên |
| G6 | Tên bảng và cột của migration 072, 073 | Chưa vào nhánh chính, còn có thể đổi | Đổi tên trong mã; tiêu chí giữ nguyên |
| G7 | Kho chưa ghi số vào sổ lúc nào (`contacts.phones` là một chuỗi, mỗi lần sửa ghi đè cả danh sách), cũng chưa ghi sàn nối Zalo lần đầu và đổi số Zalo lần đầu lúc nào; hàng này ghi cả ba. Giờ bắt đầu cuộc thì dùng `conversations.started_at` của ZL-2. Cách nhớ ở `design.md` | Đọc mã `origin/main` và 072 ở `6a5dc8043`, 24/12 | ZL-2 bỏ cột ấy thì hàng này tự ghi |

Thứ tự: sau ZL-2 và ZL-4, **trước ZL-5**, không song song. Hàng này đổi luật ai thấy cuộc nào, nên làm trước thì ZL-5 không phải kiểm lại quyền. Đây là đề nghị của hai giám sát, chủ kho đổi được.

**Hàng này mở hai chỗ ZL-2, ZL-4 đang khoá:** cho đọc và trả lời tin của người chưa gắn liên hệ (Hỏi-3, Hỏi-5), và cho Trưởng nhóm tìm, mời dù không giữ căn (Hỏi-4). Cả hai nằm ở cơ sở dữ liệu, không chỉ ở bảng quyền.

**Hàng này siết thêm một câu của ZL-4:** ZL-4 cho dấu «đã là bạn» theo sang người được giữ khi gộp hai liên hệ. Dấu ấy vẫn hiện, nhưng không đủ để gửi: gửi được hay không theo luật gộp ở AC-7. ZL-5 đọc cùng luật ấy, không chỉ nhìn dấu.

**Chia với ZL-8:** khách mua nhắn tới mà chưa có gì gắn thì ở hàng này cũng là «Người chưa nhận ra». Gắn cuộc với khách mua và với lần gửi căn, dòng «Trả lời lần gửi của…» và dấu «Khách đã trả lời» là việc của ZL-8.

## Criteria

- **AC-1 — Mỗi vai đúng những chỗ của mình.** (cross-layer) Given cuộc của A, một cuộc không có người phụ trách, một cuộc của X; người phụ trách là người đang làm, còn quyền trả lời, và đang giữ căn hay được giao tay, nên một Trưởng nhóm còn đứng tên căn cũng là người phụ trách · When D, G, Q, K mở Hộp thư ·
  Then D chỉ có danh sách của mình, không có cột chỗ; G và Q có ba chỗ «Của tôi», «Chưa giao», «Tất cả» ở cột thứ hai, không kèm số đếm,
  mỗi chỗ một địa chỉ, mở vào thì đứng ở «Chưa giao»; «Chưa giao» có đúng hai cuộc sau, «Tất cả» có cả ba, «Của tôi» có cuộc của căn mình giữ
  hay được giao tay; mỗi dòng ghi ai đang phụ trách; K và người chưa có vai nào trong ba vai ấy không có mục «Hộp thư» và mở thẳng thì «Không đủ quyền».
- **AC-2 — Mỗi việc một dòng quyền, máy chủ chặn theo dòng ấy.** (cross-layer) Given bảng quyền chủ kho chọn ở Hỏi-4 · When bốn vai và người hai vai
  làm từng việc: xem, trả lời, ghi chú, Xong và mở lại, giao và bỏ giao, lưu liên hệ, tìm trên Zalo, kết bạn, gửi tin đầu tiên cho người chưa nhắn bao giờ; trên cuộc của căn mình giữ, cuộc được giao tay, cuộc của người khác, cuộc chưa
  giao của chủ nhà, cuộc của người lạ; qua màn, qua cửa, và thẳng ở cơ sở dữ liệu dưới vai API · Then kết quả khớp bảng ở cả ba lớp; việc không được làm thì không có nút, và gọi thẳng
  thì bị từ chối mà không đổi dòng nào; căn cạnh cuộc hiện đúng dòng «Căn cạnh cuộc» của bảng; Trưởng nhóm tìm và mời được ở cả hồ sơ căn, hồ sơ
  liên hệ và cột «Zalo» của Liên hệ như ZL-4 đã dựng cho Đầu chủ, với mọi chủ nhà và người chưa là chủ căn nào, trừ khách mua; dùng chung 100 lượt tìm, 20 lời mời một ngày và cùng khoá 30 ngày; ba vai kia ở hai màn ấy như trước; người hai vai được quyền rộng hơn trong hai. Quan hệ Zalo (đã là bạn, chưa kết bạn, đã mời) chỉ người giữ căn và Trưởng nhóm đọc được, đúng ZL-4 cộng Trưởng nhóm; người được giao và Quản trị sàn chỉ biết gửi được hay không và vì sao, không kèm quan hệ. Người gửi ở ba vai mới thấy kết cục của tin mình như Đầu chủ ở ZL-2, cả sau khi tải lại trang, không kèm số. Trang «Vai và quyền» hiện đủ các dòng mới.
- **AC-3 — Sàn này không chạm được sàn khác (SP-1).** (cross-layer) Given G, Q của S và G2, Q2 của sàn khác, mỗi sàn có cuộc chưa giao và người lạ · When
  G2, Q2 mở từng chỗ, gọi từng cửa với mã cuộc, mã người của S; G giao cuộc của S cho người của sàn khác; người thuộc cả hai sàn đổi sàn · Then không đọc được và
  không đổi được gì của S; giao cho người ngoài sàn bị từ chối; đổi sàn thì chỉ thấy cuộc, chỗ và người đang mở của sàn đang chọn.
- **AC-4 — Mặc định theo căn, giao tay thêm một người.** (cross-layer) Given D giữ căn của A · When A nhắn tới; G giao cuộc cho F; F mở cuộc; G giao tiếp cho
  E; G bỏ giao; hai Trưởng nhóm cùng giao một lúc; một Đầu chủ khác nhận một căn chưa ai giữ của A · Then chưa ai giao thì người phụ trách là D; giao xong, trong 30 giây F thấy cuộc ở danh sách của mình với «[Tên] G
  giao cho bạn» tới khi F mở, đọc được cả lịch sử kể cả ghi chú, trả lời, ghi chú và Xong được; D vẫn thấy và làm được vì còn giữ căn; giao tiếp cho E hay bỏ giao thì
  F hết thấy; hai người cùng giao thì một lần giao thắng, người kia được báo và thấy tên người vừa được giao; «Hoàn tác» chỉ có tác dụng khi lần giao ấy còn là lần mới nhất, không thì báo tên người vừa được giao;
  Đầu chủ nhận căn thì thấy cuộc theo căn mà lần giao tay còn nguyên. Mỗi lần giao là một dòng trong cuộc: ai giao, cho ai, lúc nào.
- **AC-5 — Căn đổi tay thì cuộc đi theo.** (cross-layer) Given A có căn D giữ và cuộc đang giao tay cho F · When căn chuyển sang E bằng đổi người giữ, bằng bàn giao cả
  phần của D; bàn giao được hoàn tác; căn về «Chưa ai giữ»; F bị khoá, bị gỡ, không còn vai Đầu chủ hay Trưởng nhóm; G hay Q bị khoá, bị gỡ, mất vai lúc đang mở cuộc, vừa bấm «Gửi», vừa bấm giao; D bị khoá hay mất vai mà căn còn đứng tên D; mỗi việc xảy ra lúc F đang viết hay vừa bấm «Gửi» · Then căn đổi tay
  thì E thấy trọn cuộc, D hết thấy, F còn thấy tới khi Trưởng nhóm đổi; hoàn tác thì theo người giữ căn lúc ấy; không còn ai đang làm việc thấy cuộc thì cuộc nằm ở «Chưa giao», kể cả khi căn còn đứng tên
  người đã bị khoá, và không mất tin nào; F không còn làm được thì cuộc về người giữ căn hay «Chưa giao», F được mở khoá thì thấy lại, còn bị gỡ rồi mời lại thì không, phải giao lại; tin F bấm mà chưa đi thì không đi và nói rõ lý do;
  G, Q mất quyền thì ở lần gọi kế tiếp không đọc được gì của toàn sàn nữa, tin chưa đi thì không đi, lần giao chưa ghi thì không ghi; phần còn quyền theo vai khác thì giữ.
- **AC-6 — Người lạ nhắn tới thì có người lo.** (cross-layer) Given X nhắn hai tin · When G mở «Chưa giao»; G trả lời X; G giao X cho F; X nhắn tiếp; 30 ngày trôi qua mà chưa ai lưu
  X; X là một khách mua đã có trong Liên hệ; một cuộc đã gắn mà chủ nhà chưa từng nhắn, số vừa đổi, hay sàn vừa đổi số Zalo · Then trong 30 giây X hiện là «Người chưa nhận ra» kèm giờ và tin, không kèm tên hay ảnh Zalo; trả lời tới đúng X; F thấy và làm được, Đầu chủ khác không thấy nội dung;
  dòng báo của ZL-2 chỉ tính người chưa nhận ra mà cuộc chưa có người phụ trách và chưa lưu thành liên hệ, nên giao hay lưu X thì dòng tắt, bỏ giao khi chưa lưu thì dòng hiện lại; tin tới sau nối vào đúng cuộc ấy; màn nói trước rằng tin bị xoá sau 30 ngày nếu chưa lưu. Hạn tính cho từng dòng, gồm tin của X, câu trả lời của sàn, ghi chú và dòng giao: ngày thứ 29 còn đọc được; quá hạn thì không ai đọc được và
  dòng ấy bị xoá khỏi cơ sở dữ liệu ở lần dịch vụ gọi kế tiếp; không còn dòng nào thì mã Zalo của X cũng bị xoá; khách mua nhắn tới cũng vào «Chưa giao» như X;
  ba ca cuối thì chỗ nút «Gửi» là câu nói đúng lý do, không có nút mờ, và gọi thẳng cửa thì bị từ chối.
- **AC-7 — Lưu người lạ, và số tự khai chưa phải bằng chứng.** (cross-layer) Given cuộc của X đang mở · When G hay F bấm «Lưu thành liên hệ», ghi tên và một số chưa có trong sàn; ít hôm sau D ghi chủ nhà của căn C bằng đúng số ấy rồi mở Hộp thư và
  «Tìm trên Zalo» ra đúng X, ra người khác, ra không ai; hoặc số ấy đã là của một chủ nhà, của một khách mua, nằm ở hai liên hệ, đã gắn một người Zalo khác, hay ghi sai; Q mở cùng cuộc · Then số mới thì có liên hệ mới, cuộc giữ đủ tin và ghi «[Tên] · số tự khai, chưa kiểm».
  **Chừng nào một lần «Tìm trên Zalo» chưa ra đúng X, và chưa có lần xác nhận ở AC-12, thì cuộc ấy không phải cuộc của chủ nhà nào:** D không thấy nó, không căn nào hiện cạnh nó. Số tự khai là của một chủ nhà, có trước hay ghi sau, đã gắn một người Zalo khác, hay nằm ở hai liên hệ thì cuộc bị khoá gửi với mọi vai, 0 tin tới X, và màn nói gọi điện để
  kiểm, không khuyên gộp. Chỉ lần tìm ra đúng X, hay lần xác nhận ở AC-12, mới đổi được tự khai thành đã kiểm: sửa số, gộp hai liên hệ, ghi chủ nhà, đổi người giữ căn đều không. Ra đúng X, và A chưa gắn người Zalo nào khác, thì thành cuộc của chủ nhà ấy, ai giữ căn thì thấy theo luật chung; ra người khác thì cuộc ghi «số tự khai không đúng», ra không ai thì vẫn «chưa kiểm»: ở cả hai ca
  liên hệ và mọi tin còn nguyên, khoá gửi vẫn theo đúng luật trên. Sửa số tự khai chỉ đổi điều ghi ở cuộc này, không đổi số của chủ nhà, và xét lại từ đầu. Cuộc đã lưu thành liên hệ mới thì không bao giờ quay lại hạn 30 ngày. Liên hệ của X đã kiểm bằng số của chính X rồi gộp với A, giữ bên nào cũng vậy, thì cuộc đọc được như ZL-2 nhưng khoá gửi tới X, cho tới khi có lần xác nhận ở AC-12, hay mỗi bên đứng tên căn đều có một số của chính bên ấy, có từ trước khi gộp, tìm ra đúng X; số mang từ bên kia sang không tính. Căn ghi chủ nhà sau khi gộp thì theo bên của số đã ghi, không rõ số nào thì đòi cả hai bên. Nút «Tìm trên Zalo» khi ấy tra đúng số riêng còn thiếu; bên đứng tên căn không có số riêng nào thì không có nút tìm, 0 lượt bị tốn, và màn nói thêm số của chủ nhà rồi tìm trên Zalo; người không sửa được liên hệ thì thấy câu nhờ Trưởng nhóm. Số thêm sau khi gộp, kể cả số cũ bị sửa thành số khác hay số đã xoá rồi gõ lại, chỉ mở khoá khi tìm ra một người khác X, và chỉ mở cho người ấy: cuộc của X vẫn khoá; tìm ra đúng X hay không ra ai thì vẫn khoá; đã ra đúng X thì số ấy không có nút tìm lại. Lưu lại danh sách số mà một số giữ nguyên thì số ấy còn nguồn cũ. **Hai ca khác nhau, dù bấm tìm ở Hộp thư, hồ sơ căn hay hồ sơ liên hệ:** A đang gắn X, chỉ đổi số, chưa từng gộp, tìm lại vẫn ra đúng X thì mở ngay như ZL-4 AC-4 đã duyệt; có gộp rồi tìm ra X bằng số thêm sau hay số mang từ bên kia sang thì vẫn khoá, tới khi có lần xác nhận ở AC-12. Số mới của A ra một người khác: người ấy chưa từng nhắn thì theo ZL-2, họ nhắn tới là trả lời được; người ấy đã nhắn từ trước khi còn là «Người chưa nhận ra» thì cuộc của họ vẫn khoá, tới khi có lần xác nhận ở AC-12. «Đang gắn» chỉ tính theo tài khoản Zalo hiện nay của sàn: người A gắn ở tài khoản trước không khoá cuộc mới của A, vì cùng một chủ nhà có mã khác ở mỗi tài khoản. Liên hệ cũ đã bị xoá khỏi sàn và ZL-4 chuyển cuộc sang liên hệ mới thì xét như chủ nhà chưa gắn ai; riêng khoá sau khi gộp đi theo cuộc trò chuyện, chuyển liên hệ không gỡ được. Cuộc nào mở nhờ một số vào sổ sau **mốc của cuộc** (AC-12), gộp hay chưa, thì ở Hộp thư hiện câu nhắc «Số này vẫn ra đúng người trong cuộc trò chuyện này, nên chưa chắc là chủ nhà. Gọi chủ nhà bằng số không lấy từ cuộc trò chuyện này.», không chặn nút gửi, và tắt khi sàn gửi tin đầu tiên sau lần tìm ấy; hồ sơ căn và hồ sơ liên hệ không hiện câu này. Khoá mở theo người Zalo mà lần tìm ra, không theo việc một số có mặt trong danh sách; riêng với X thì số tìm ra họ còn phải có từ trước khi gộp. **Cuộc của X bị khoá sau khi gộp mà nằm ở một tài khoản Zalo khác tài khoản hiện nay của sàn,** dù sàn đổi số trước hay sau lần gộp, thì máy không nhận ra X ở tài khoản hiện nay, nên xét theo nguồn của số: với mọi cuộc ở tài khoản hiện nay, chỉ số riêng của bên đứng tên căn, có từ trước khi gộp, mới mở được; số mang sang hay số thêm sau thì vẫn khoá, dù tìm ra ai, tới khi có lần xác nhận ở AC-12. A đã gắn người Zalo khác thì chỉ cuộc của người ấy còn gửi được, trừ khi có lần xác nhận ở AC-12. Số đã có trong sàn thì không tạo bản thứ hai, cuộc chỉ ghi đó là số tự khai và tin vẫn theo hạn 30 ngày cho tới khi tìm ra đúng X, hay có lần xác nhận ở AC-12; số của
  khách mua thì nói rõ là chưa gắn được ở bản này, không nêu tên, vẫn trả lời được; số gõ sai khuôn thì nói sai ở đâu, không đổi gì; sàn hết lượt tìm thì chỗ nút là câu hết lượt. F không có quyền tìm nên thấy «Nhờ Trưởng nhóm gắn», không thấy số ấy của ai; Q không có nút lưu vì bảng quyền Liên hệ của Quản trị sàn không đổi.
- **AC-8 — Hai người cùng mở một cuộc.** (cross-layer) Given G và D cùng mở cuộc của A · When cả hai để yên; D gửi một tin lúc G đang viết; D đóng thẻ trình duyệt; D mất mạng; D mất quyền
  xem · Then trong 15 giây mỗi người thấy «[Tên] cũng đang mở cuộc trò chuyện này»; tin D gửi hiện ở màn của G trước khi G gửi mà chữ G đang viết còn nguyên; D rời đi thì lời báo mất trong 60 giây;
  chỉ người xem được cuộc mới thấy tên; máy chỉ giữ ai đang mở lúc này, không giữ lịch sử ai đã xem.
- **AC-9 — Không tin nào tự đi (SP-3).** (cross-layer) Given Zalo giả đếm lời gọi · When giao, giao tiếp, bỏ giao, lưu liên hệ, bàn giao, khoá người, mở cuộc, Xong; G bấm «Tìm trên Zalo» để gắn; G và D cùng bấm
  «Gửi» một lúc; G gọi thẳng cửa với hai cuộc hay một danh sách · Then các việc đầu có 0 lời gọi gửi, tra hay mời, kể cả lời báo cho người được giao; lần bấm tìm có đúng một lời gọi tra và 0 lời gọi gửi; hai người cùng bấm ra đúng hai
  tin, mỗi tin mang tên người bấm nó trong sổ và không tên nào tới chủ nhà; gọi thẳng với nhiều cuộc bị từ chối; «Tất cả» không có ô chọn nhiều dòng.
- **AC-10 — Phần nội bộ và dữ liệu cá nhân (SP-4).** (cross-layer) Given chuỗi đánh dấu ở ghi chú, dòng giao, tên người phụ trách, tin của X · When chạy trọn vòng, kể cả nhánh lỗi; tạo link
  khách cho căn của A; Trưởng nhóm xoá dữ liệu cá nhân của A đang được giao tay; gộp hai liên hệ có hai lần giao khác nhau · Then trang khách, lời gọi ở Zalo giả và nhật ký có 0 lần thấy chuỗi; số trên màn chỉ có ba
  số cuối; xoá xong thì tin, ghi chú, dòng giao của A mất hết trong cùng lần xoá; gộp thì lần giao mới hơn thắng, không mất tin nào, và cuộc chưa kiểm vẫn là chưa kiểm.
- **AC-11 — Bốn khổ, trạng thái, sáng tối, mô hình.** Given màn trên dữ liệu mẫu · When G, Q và D mở ở 360, 414, 1024, 1440, sáng và tối · Then mỗi trạng thái của bảng trạng thái hiện đúng câu viết trước, không
  cuộn ngang, không vi phạm axe; ở điện thoại ba chỗ nằm trong ngăn ☰ và tên chỗ đang đứng hiện ở đầu danh sách; đổi chỗ, giao, lưu liên hệ làm được trọn bằng bàn phím; D thấy Hộp thư như ZL-2 đã duyệt, ngoài tên
  người phụ trách. Thực thể, thao tác, nhãn, sổ màn, trang quyết định khai đủ; `make ontology` xanh.
- **AC-12 — Gọi xong thì có lối mở khoá (Hỏi-6).** (cross-layer) Given cuộc của X đang khoá theo AC-7 mà tìm trên Zalo không gỡ được: số tự khai là của chủ nhà A và tìm không ra ai; A đang gắn người Zalo cũ mà số của A nay ra X;
  sau khi gộp thì bên đứng tên căn không có số nào để tìm, hay tìm rồi mà không ra ai, hay số thêm sau ra đúng X; ở mỗi ca, sổ có hay không có **số chắc là của A**: số của chính bên đứng tên căn, không mang từ liên hệ khác sang, và đã ở trong sổ từ trước **mốc của cuộc**: lúc cuộc của X bắt đầu, hoặc lúc sàn nối Zalo lần đầu nếu cuộc bắt đầu sau khi sàn đã đổi số Zalo · When G bấm «Mở khoá gửi», gọi theo lời dặn trong hộp rồi bấm «Đúng là họ nhắn»; D, F, Q, K và người sàn khác gọi thẳng cửa; sau đó số của A bị sửa, hay A bị gộp thêm ·
  Then chỉ Trưởng nhóm có nút, cửa và cơ sở dữ liệu cũng chỉ nhận Trưởng nhóm; hộp hiện trước khi gọi, nêu tên chủ nhà, mã căn, ba số cuối của số chắc là của A, dặn chỉ gọi số ấy, và dặn hỏi đủ hai vế: người nghe có phải chủ nhà căn ấy không, **và** có nhắn cho sàn qua Zalo lúc <giờ tin gần nhất của X> không. Số chắc xét lúc mở hộp và xét lại lúc bấm, không lưu sẵn. Từ ba liên hệ trở lên gộp vào một, mà không còn biết căn là của liên hệ nào, thì số của bên đứng tên căn cũng không tính là chắc; Đầu chủ giữ căn hay Trưởng nhóm gỡ chủ nhà khỏi căn rồi ghi lại bằng đúng số của họ thì số ấy lại chắc. Không có số chắc nào thì hộp nói «Chưa có số nào chắc là của chủ nhà, nên cuộc này không mở khoá gửi được.» và «Cần trao đổi với chủ nhà thì gọi bằng số không lấy từ cuộc trò chuyện này.», không có nút «Đúng là họ nhắn», cửa và cơ sở dữ liệu từ chối cả G. Có số chắc và bấm xong thì X là người Zalo đã kiểm của A, người giữ căn thấy và gửi được; A có người Zalo cũ thì cuộc của người cũ đọc được mà khoá gửi;
  trong cuộc có một dòng ghi ai bấm, lúc nào, ai đọc được cuộc thì thấy, không ai sửa hay xoá riêng được, chỉ mất khi xoá dữ liệu cá nhân của A; lần bấm không gửi tin nào. Còn số chưa tìm, tìm ra một người khác X, số nằm ở hai liên hệ, hay khoá vì lý do khác thì không có nút và cửa từ chối cả Trưởng nhóm. Số của A bị sửa, A bị gộp thêm, hay tin cũ của X bù về làm số đã gọi hết chắc, thì khoá lại, lần xác nhận cũ không còn tính; ở ca tin cũ, chỗ nút «Gửi» nói «Có tin cũ vừa về. Số đã gọi được ghi sau khi người này nhắn, nên chưa chắc là của chủ nhà.»

## Coverage

Quét bằng morphological-scan (preset entity-feature cho cuộc trò chuyện, test-matrix cho quyền).

- Trục vai: Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn | người hai vai | sàn khác → AC-1, AC-2, AC-3.
- Trục việc: xem | trả lời | ghi chú | Xong, mở lại | giao, bỏ giao | lưu liên hệ | tìm | kết bạn | gửi tin đầu tiên → AC-2 ×9.
- Trục quan hệ người với cuộc: giữ căn | giữ căn mà bị khoá | được giao tay | từng giữ | từng được giao | không dính → AC-1, AC-4, AC-5.
- Trục gốc của cuộc: chủ nhà còn căn | chủ nhà hết căn | căn chưa ai giữ | người lạ → AC-1 | AC-5 | AC-6.
- Trục chuyện làm đổi người: giao | giao tiếp | bỏ giao | nhận căn trống | đổi người giữ | bàn giao | hoàn tác | khoá | gỡ | mất vai | gộp | xoá dữ liệu → AC-4 ×4 | AC-5 ×6 | AC-10 ×2.
- Trục người mất quyền: Đầu chủ giữ căn | người được giao | Trưởng nhóm | Quản trị sàn × (đang mở | vừa bấm «Gửi» | vừa bấm giao) → AC-5.
- Trục cùng lúc: hai người giao | hai người mở | hai người gửi | đổi người lúc đang viết → AC-4 | AC-8 | AC-9 | AC-5.
- Trục số của người lạ: mới | mới rồi thành số của chủ nhà | đã là của chủ nhà, tìm ra đúng người | tìm ra người khác hay không ai | của khách mua | ở hai liên hệ | sai | đã gắn người khác | chưa kiểm rồi bị gộp | đã kiểm bằng số khác rồi gộp, giữ bên nào cũng vậy → AC-7 ×10.
- Trục gửi được hay không: người lạ đã nhắn | đã gắn, đã nhắn | chưa từng nhắn | số vừa đổi | sàn đổi số Zalo → AC-6 ×5.
- Trục nơi Trưởng nhóm tìm và mời: Hộp thư | hồ sơ căn | hồ sơ liên hệ | bảng Liên hệ; với chủ nhà | người chưa là chủ căn nào | khách mua → AC-2.
- Trục lớp chặn: màn | cửa | cơ sở dữ liệu → AC-2, AC-3.
- Trục chỗ dữ liệu có thể lộ: trang khách | Zalo | nhật ký | dấu đang mở → AC-10 ×3 | AC-8.
- Trục khổ × sáng tối × trạng thái → AC-11.
- Trục số để gọi: có từ trước mốc | vào sổ sau mốc | mang từ liên hệ khác sang | không có số riêng | sàn đã đổi số Zalo | người lạ im quá 30 ngày | tin cũ bù về trước khi bấm | tin cũ bù về sau khi bấm → AC-12 ×8.
- Trục gỡ khoá khi nghi mạo danh: tìm ra đúng | không ra ai | không còn số để tìm | đang gắn người cũ | số thêm sau vẫn ra X | ra người khác | hai liên hệ | gộp rồi sàn đổi số → AC-7 | AC-12 ×4 | AC-7 ×3.

## Đường đo

Ngưỡng SỐNG của ô cơ hội (máy đề xuất từ câu «đạt khi» của hàng), mỗi vế một nguồn số:

- Chỗ theo vai, Đầu khách không vào: AC-1. Mỗi việc một dòng quyền và máy chủ chặn: AC-2.
- Mặc định theo người giữ căn, giao lại, người nhận đọc cả lịch sử: AC-4. Bàn giao căn: AC-5.
- Số lạ vào «Chưa giao»: AC-6; lưu thành liên hệ: AC-7. Lời báo người cùng mở: AC-8.
- Dùng thật có đỡ việc không: hai tuần sau khi lên bản chính, đếm từ giờ tin tới, giờ trả lời đầu tiên sau đó và giờ bấm «Xong»: số cuộc có tin tới mà quá 24 giờ không ai trả lời hay bấm «Xong», tách người lạ và chủ nhà. Máy đọc con số ấy ghi vào ô cơ hội. Con số này
  để theo dõi, chưa có mức đạt nào được đặt, và tới sau ngày mốc 27/12 của ô.

## Vai × Màn

Màn Hộp thư do ZL-2 khai trong sổ màn, nên hồ sơ này đứng trên nhánh của ZL-2 tới khi ZL-2 vào nhánh chính:

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| inventory | được — như ZL-4: tìm và mời ở căn mình giữ (AC-2) | được — vào màn như cũ, không có gì của Zalo (AC-2) | được — thêm tìm và mời ở phần Chủ nhà (AC-2) | được — vào màn như cũ, không có gì của Zalo (AC-2) |
| contacts | được — như ZL-4 (AC-2) | được — vào màn như cũ, không có gì của Zalo (AC-2) | được — thêm cột «Zalo», tìm và mời (AC-2) | chặn — «Không đủ quyền» như hiện nay (AC-2) |
| inbox | được — cuộc của căn mình giữ hay được giao (AC-1, AC-4) | chặn — «Không đủ quyền» (AC-1, AC-2) | được — ba chỗ, giao, lưu liên hệ, mở khoá sau khi gọi (AC-1–AC-8, AC-12) | được — ba chỗ, giao; không lưu liên hệ (AC-1, AC-2, AC-7) |

## Out of scope

- Tự giao theo luật, chia đều, giao theo giờ trực: SP-3 và quyết định 0018 không cho máy luật chung.
- Báo cho người được giao qua Zalo, email hay ở màn khác: người ấy thấy trong Hộp thư.
- Đầu khách và cuộc trò chuyện với khách: ZL-8.
- Hiện tên hay ảnh Zalo của người lạ: ZL-2 đã chốt không lưu.
- Giao nhiều cuộc một lần; báo cáo thời gian trả lời của từng người; lịch sử ai đã xem.
- Lượt thử riêng trên Zalo thật: hàng này không thêm loại lời gọi nào. ZL-2 mới thử với người đã gắn liên hệ, nên **trả lời một người giấu số chưa được thử trên Zalo thật**.
- Gửi tin đầu tiên cho người chưa nhắn bao giờ, với cả Trưởng nhóm, Quản trị sàn và người được giao. ZL-5 mở việc này chỉ cho người giữ căn.
- Rút lại một lần «Đúng là họ nhắn» bấm nhầm: chưa có nút. Muốn khoá lại phải sửa số của chủ nhà thành số khác, tức là làm sai sổ để chữa một lần bấm.
- Nút xoá riêng dữ liệu của người lạ chưa lưu: chờ hết 30 ngày, hoặc lưu thành liên hệ rồi xoá như mọi liên hệ.

> Out of scope = scope-truth (Gate 1 duyệt mục này). Rationale/trade-off từng mục → 1 entry `descope` trong `decisions.jsonl`.

## Notes

- **Giới hạn đã biết, có trên thẻ:** người lạ nhắn một số khác của chính họ, có người lấy số ấy ghi cho một chủ nhà chưa từng gộp và chưa gắn người Zalo nào khác, hay chỉ gắn ở số Zalo cũ của sàn, rồi tìm ra, thì máy mở khoá gửi và giá có thể tới người mạo danh. Hộp thư nhắc (AC-7), không chặn, vì ZL-4 AC-4 đã duyệt là tìm lại ra đúng người thì mở.
- **Giới hạn đã biết, có trên thẻ:** chủ nhà ẩn số trên Zalo nên tìm không ra, mà sàn chỉ ghi số sau khi họ nhắn hay họ vừa đổi số, thì không có số chắc nào và cuộc ấy không mở được; chỉ còn gọi điện. Cuộc khoá sau khi gộp, mà tìm không gỡ được và không có số chắc, cũng vậy, kể cả khi xoá liên hệ rồi tạo lại, miễn là sàn chưa đổi số Zalo; đã đổi thì liên hệ tạo lại được xét như chủ nhà chưa gắn ai: mở kèm câu nhắc. Chủ nhà từng nhắn bằng Zalo cũ, nay đổi cả số lẫn Zalo và nhắn từ Zalo mới trước khi sàn ghi số mới, thì cuộc mới cũng không mở được, dù tìm ra đúng họ.
- **Giới hạn đã biết, có trên thẻ:** máy chỉ biết số vào sổ trước hay sau mốc của cuộc, không biết ai đưa. Người lạ chưa lưu nhắn, đưa số của chính họ, có người ghi số ấy cho chủ nhà, rồi họ im quá 30 ngày thì cả cuộc bị xoá; nhắn lại là một cuộc mới, và số ấy thành số chắc: không có câu nhắc, hộp dặn gọi đúng số ấy. Số họ đưa qua điện thoại, hay nhắn từ trước khi sàn nối Zalo vào sản phẩm, cũng vậy. Hai lối chặn đã cân và không chọn: giữ dấu của người lạ quá 30 ngày (trái hạn đã duyệt ở ZL-2); hay không giữ gì mà coi mọi số ghi sau lần nối Zalo đầu tiên là chưa chắc (chủ nhà mới nào cũng có câu nhắc, lối gọi mở khoá gần như hết dùng).
- **Giới hạn đã biết, có trên thẻ:** sàn đã đổi số Zalo thì từ đó về sau, với cuộc bắt đầu sau lần đổi, số ghi từ lúc sàn nối Zalo lần đầu không bao giờ là số chắc (giám sát chốt 24/12: chọn phía an toàn, nới sau). Đường thường vẫn mở: tìm bằng số trong sổ mà ra đúng người thì gửi được, kèm câu nhắc. Ba ca chỉ còn gọi điện, trừ khi sổ có số ghi từ trước lần nối đầu: cuộc đang khoá mà tìm không ra Zalo của họ; ở tài khoản mới, liên hệ đã gắn một người Zalo khác trước, kể cả khi người ấy là kẻ mạo danh, nên chủ nhà thật có thể là người bị khoá; liên hệ từng gộp mà bên đứng tên căn không có số riêng từ trước khi gộp. Không thêm cách mở mới ở hàng này. Sàn đã đăng nhập Zalo từ hai lần trở lên trước khi migration này chạy thì xét như đã đổi số, vì kho không còn biết lần trước là số nào.
- **Giới hạn chủ kho nhận ở Cổng Kế hoạch, 24/12:** sàn đã đổi số Zalo thì người từng bị Trưởng nhóm gạt (AC-12) nhắn lại được mà không cần cuộc gọi mới, khi Zalo chỉ ra họ bằng đúng số đã gọi và lần gọi ấy còn tính. Mọi số khác của chủ nhà vẫn khoá họ.
- **Giới hạn đã biết, đưa lên thẻ Cổng Bằng chứng** (thấy khi viết bài đỏ, sau hai cổng trước): hai người lưu cùng một lúc hai liên hệ trùng nhau ở số thứ hai thì vẫn ra hai liên hệ, vì bảng chỉ giữ số đứng đầu. Cửa Liên hệ hôm nay cũng vậy. Người lạ khai số ấy thì bị khoá, vì số đứng ở hai liên hệ (AC-7).
- **Giới hạn đã biết, đưa lên thẻ Cổng Bằng chứng** (thấy khi nối màn, 25/12): giao là giao một cuộc, không phải giao cả chủ nhà. Sàn đổi số Zalo rồi chủ nhà nhắn vào số mới thì đó là cuộc khác: người được giao cuộc cũ không thấy nó, màn chỉ nói cuộc này thuộc số Zalo trước của sàn và nhờ Trưởng nhóm tìm lại. Người giữ căn và Trưởng nhóm thấy cả hai; muốn người kia làm tiếp thì giao lại cuộc mới.
- **Đổi chữ đã duyệt, đưa lên thẻ Cổng Bằng chứng** (giám sát chốt 25/12, chủ kho trả lại được): dưới tin chưa đi vì hết quyền, ZL-2 đã duyệt «Chưa đi: Bạn không còn giữ căn của chủ nhà này.»; hàng này nói «Chưa đi: Người gửi không còn quyền nhắn ở cuộc này.». Vì sao: nay người đọc có thể không phải người gửi, và quyền nhắn còn đến từ việc được giao. ZL-2 giữ câu của nó. Hai câu nữa của ZL-2 cũng đổi chữ: «Số của chủ nhà đã đổi. Tìm lại trên Zalo trước khi nhắn.» thành «… trước khi gửi.», và người không được tìm thì thấy «… Nhờ Trưởng nhóm tìm lại.»; «Cuộc này thuộc số Zalo trước của sàn.» thêm «Gọi chủ nhà, hoặc tìm lại trên Zalo.» hay «Gọi chủ nhà, hoặc nhờ Trưởng nhóm tìm lại.». Vì sao: nay có người đọc cuộc mà không được tìm, nên câu phải nói bước kế cho từng người.
- **Giới hạn đã biết, đưa lên thẻ Cổng Bằng chứng** (giám sát chốt 25/12): người đã gỡ khỏi Liên hệ mà nhắn lại thì không ai trong sàn thấy và không có báo; ở ZL-2 cũng vậy. Tin vẫn được lưu. Lưu lại người ấy thành liên hệ mới thì các tin ấy chưa tự hiện. Tìm số của họ trên Zalo từ liên hệ mới mà ra đúng người thì cả cuộc, gồm tin nhắn trong lúc ẩn, chuyển sang liên hệ mới, nếu chủ kho đồng ý câu ⚠2 của ZL-4 (cho phần nối Zalo hỏi một liên hệ đã gỡ chưa). Không đồng ý thì không có cách lấy lại trên màn. Người lạ từng được lưu thành liên hệ rồi liên hệ ấy bị gỡ thì cũng vậy, nhưng lấy lại không cần câu ⚠2: tìm đúng số của họ từ một chủ nhà đang dùng thì gắn được. Vai API có thêm một hàm hẹp chỉ trả mã các cuộc đã đóng của chính sàn mình, để luật theo dòng dùng.
- **Giới hạn đã biết, đưa lên thẻ Cổng Bằng chứng** (Soát thấy khi đọc mã 26/12, xếp nhẹ; chưa dựng ca Postgres): luật không mời người có thể không phải chủ nhà cũng chặn nhầm vài chủ nhà thật. Bốn ca: gộp hai bản ghi của cùng một chủ nhà, bản nào cũng có căn, mà một bên không còn số nào tìm ra họ; chỉ một bên có căn, số ghi sau khi gộp, rồi sàn đổi tài khoản Zalo; chỉ một bên có căn, số của bên kia chưa từng tìm ra ai rồi bị thay sau khi gộp; lần gọi phân biệt hai người nằm ở tài khoản Zalo cũ của sàn mà nay chỉ tìm ra chủ nhà bằng số khác, hoặc lần gọi ấy không còn tính. Màn khuyên «Gọi chủ nhà nếu chưa rõ.», nhưng với người chưa từng nhắn thì sản phẩm không có chỗ ghi kết quả cuộc gọi, nên gọi xong vẫn không mời được. Lối ra: chờ họ nhắn trước, hoặc tìm ra họ bằng số còn tính của đúng bên có căn. Luật giữ nguyên vì nghiêng về phía không mời nhầm người.
- **Giới hạn đã biết, đưa lên thẻ Cổng Bằng chứng** (đo 26/12): sàn có 200 chủ nhà, 40 người đã gộp từ hai liên hệ, thì mở Liên hệ mất khoảng 2 tới 6 giây; có một lượt 14,5 giây lúc máy đo đang chạy nhiều việc nặng. Chưa gộp ai thì 0,2 giây; Hộp thư dưới nửa giây ở cả hai cảnh. Vì sao: trang tính lại «có thể không phải chủ nhà» cho từng người đã gộp. Cách chữa cần một hàm đặc quyền mới, chờ chữ của chủ kho.
- **Giới hạn chủ kho đã nhận ngày 25/12, đưa lên thẻ Cổng Bằng chứng** (AC-2, «trừ khách mua»; cùng câu về quyền của phần nối Zalo, sổ quyết định dòng d-20261225T012920Z-191; hết khi ZL-8a vào): số gõ tay chưa thuộc ai, được lưu thành khách mua trong lúc lượt tìm đang chờ (tối đa 60 giây), thì lượt tìm vẫn đi. Lượt tìm theo một liên hệ thì dừng khi người ấy thành khách mua.

- **Bài đã ký phải sửa theo thiết kế này, không phải nới bài:** ZL-2 AC-2 (trước khi tìm không ai thấy tin của người chưa nhận ra; dòng báo tắt khi nào), ZL-2 AC-3 (ba vai kia bị chặn; chủ nhà hết căn thì không ai thấy), ZL-2 AC-10 (mục «Hộp thư» chỉ hiện với Đầu chủ), ZL-2 AC-12 (căn người khác giữ không nằm cạnh cuộc, chỉ đổi với người được giao, Trưởng nhóm và Quản trị sàn; câu ở ZL-2 AC-2 «gõ mã căn E giữ ra 0 cuộc» đổi theo cùng luật ấy, với Đầu chủ thường thì giữ nguyên), ZL-4 AC-7 (Trưởng nhóm không thấy gì của Zalo). Ca của Đầu khách, của Đầu chủ không giữ căn mà không được giao, và của sàn khác giữ nguyên từng chữ; ở ZL-4 AC-7 ca của Quản trị sàn cũng giữ nguyên.
- **Bài của ZL-2 phải giữ xanh nguyên văn,** vì chúng khoá ranh giới đổi số ở AC-7 (`tests/db/hop-thu-api.db.test.ts`, đọc tại `89ab9feb1`): «after a corrected number, a new lookup opens sending again» và «a corrected number that is someone else on Zalo: found, and the screen stops asking for a lookup». Thêm bài «after the brokerage changed its number, the old conversation is closed and a lookup starts a new one»; bài ấy tìm trước khi chủ nhà nhắn, nên không bắt được ca nhắn trước ở E7.
- **Bài có đăng nhập sửa cách bấm hoặc cách chờ, điều phải đạt giữ nguyên từng chữ (27/12):** robot bấm «Gửi lời mời» dưới 0,6 giây sau «Kết bạn», gần đúng chỗ ấy, thì khoá chống bấm đúp coi là vẫn cú bấm trước. Người thật viết lời chào lâu hơn thế. Bốn tệp nay chờ đủ lúc đọc rồi mới bấm: `ket-ban-cung-luc`, `ket-ban-mot-lan-bam`, `ket-ban-quyen`, `ket-ban-cham`. `ket-ban-khong-thay` chờ tới khi máy chủ ghi lượt tìm rồi mới đọc. `hop-thu-canh.ts` giữ nhịp «đang mở» lại hết cảnh đổi người đăng nhập; `giao-bon-noi.ts` đòi hồ sơ đã mở, không chỉ tên trong bảng. `giao-doi-tay.ts` đổi vai theo cửa mới của hàng đổi vai: gửi kèm vai đang thấy. `ket-ban-trang-thai.ts` của ZL-4 ghi thêm tên trạng thái «Trưởng nhóm» ở Bảng hàng và Liên hệ, trạng thái này do `giao-bon-noi` đo.
- **Bài bấm đúp của ZL-4 thôi kéo lùi đồng hồ của trang, điều phải đạt giữ nguyên từng chữ (27/12):** lỗi ở bài `tests/e2e/ket-ban.spec.ts`, không ở sản phẩm. Hàm giữ đồng hồ đặt đồng hồ trang về đúng 5 giây dù trang đã sống bao lâu; trang nào vẽ nút sau khoảng 5,4 giây thì mọi cú bấm mang giờ sớm hơn lúc nút hiện, và khoá chống bấm đúp bỏ cả cú bấm thật. Đồng hồ của người dùng không lùi. Nay đồng hồ nối tiếp tuổi trang. Bài «Gửi lại» có hai tin chưa đi còn đợi khung hình đầu vẽ xong rồi mới giữ đồng hồ: việc này chỉ phòng thêm cho khung vẽ muộn, mới thấy trong phép thử, chưa gặp ở lượt chạy thật. Giám sát cho sửa trước vòng hai.
- **Bài khoá sổ quyền và sổ màn cũng phải sửa,** vì chúng chép nguyên chữ hay đếm đúng số (đọc tại `89ab9feb1`; số đếm là của commit ấy và sẽ tăng khi ZL-4 vào, nên lấy số ở nhánh chính lúc bắt đầu). Chỉ các ô ghi «đổi» được đổi:
  - `db/tests/cach-ly.sql`: đổi vế «own» của bốn luật `conversations_read_by_permission`, `conversations_update_by_permission`, `conversation_entries_read_by_permission`, `conversation_entries_insert_by_permission`; hàm đặc quyền mới khai kèm mã dòng sổ chủ kho duyệt. Giữ: luật thứ năm `messaging_tasks_read_own` (ai bấm thì người ấy đọc), mọi luật cùng sàn, vế chỉ ghi được ghi chú do chính mình viết, và mọi ca của sàn khác.
  - `src/modules/identity/permissions.test.ts`, `permission-table.test.ts`, `permitted-action.test.tsx` (66 thao tác, 990 phép so, 528 ô): đổi bốn dòng `viewConversations`, `sendMessage`, `addInternalNote`, `changeConversationStatus` để thêm Trưởng nhóm và Quản trị sàn, dòng `findOwnerOnZalo` chỉ thêm Trưởng nhóm; số đếm tăng đúng bằng số thao tác mới. Giữ: «own» của Đầu chủ và ô chặn của Đầu khách ở cả năm dòng.
  - `tests/db/bang-quyen-api.db.test.ts` (308 ô), `tests/db/bang-quyen.db.test.ts`: đổi ô của Trưởng nhóm và Quản trị sàn ở các cửa Hộp thư theo năm dòng trên, thêm ô của cửa mới. Giữ: mọi ô của Đầu khách, ô tìm trên Zalo của Quản trị sàn.
  - `tests/vai-man-so-man.test.ts`: `inbox×TeamLead`, `inbox×CompanyAdmin` đổi từ chặn sang mở. Giữ: `inbox×BuyerAgent` bị chặn.
  - `tests/vong-doi-thao-tac.test.ts` (18 màn, 101 ô): thêm ô của thao tác giao, lưu liên hệ và mở khoá. Giữ: số màn và mọi ô đang có.
- Tiêu chí viết theo lối khuyên. Chủ kho chọn khác thì máy sửa trước khi dựng: Hỏi-1 đổi AC-4; Hỏi-2 đổi AC-4, AC-5, AC-7; Hỏi-3 đổi AC-2, AC-6; Hỏi-4 đổi AC-1, AC-2, AC-4, AC-6, AC-7; Hỏi-5 đổi AC-6; Hỏi-6 chọn lối kia thì bỏ AC-12, E13 và chín chỗ trỏ tới AC-12 ở AC-7.
- Quyền là lớp khó đảo duy nhất của hàng. Migration mới đánh số từ 074 (giám sát, 24/12), không sửa 072; số trang quyết định xin giám sát lúc viết mã.
- **Liên hệ đã gộp từ trước migration:** suy nguồn của từng số từ các dòng có `merged_into`; không suy được thì không coi là số chắc. Lúc dựng còn phải chốt khoá sau khi gộp có áp cho những lần gộp cũ ấy hay không; giám sát và phiên soát khuyên áp khi suy được nguồn của số. Trước khi chốt, đếm trên bản thử xem bao nhiêu cuộc sẽ bị khoá.
- **Hai bên gộp có cùng một số:** mỗi bên giữ giờ vào sổ của mình, và số chắc xét theo giờ của bên đứng tên căn, dù giữ liên hệ nào.
- **Trước khi Trưởng nhóm gộp,** màn phải hỏi rõ hai liên hệ này có là một người không: câu «Nhờ Trưởng nhóm gộp hai liên hệ.» của ZL-2 và ZL-4 cũng hiện khi số bị ghi nhầm, tức là hai người khác nhau. Chuyển một cuộc sang liên hệ khác không thuộc hàng này; ZL-4 chỉ chuyển khi liên hệ cũ đã bị gỡ khỏi sàn. Chuyển rồi thì lần giao tay hết, cuộc về người giữ căn của liên hệ mới hay «Chưa giao», và trong cuộc có một dòng nói vì sao (giám sát chốt 25/12, đưa lên thẻ Cổng Bằng chứng: thiết kế đã duyệt chỉ nêu Trưởng nhóm và Quản trị sàn huỷ được một lần giao). Hai hạn chế, nêu trên thẻ: (a) người lạ được giao cho F, được lưu, bị gỡ, rồi tìm đúng số từ một chủ nhà thì lần giao còn, nên F đọc lại được cả tin đến trong lúc cuộc đóng; Trưởng nhóm bỏ giao được. (b) Người lạ được giao đã quá 30 ngày, sau đó gắn chủ nhà rồi sang liên hệ khác: lần giao vẫn hết, nhưng trong cuộc không có dòng nói vì sao, vì dòng giao cũ đã được dọn.
- **Phụ thuộc của các mốc giờ ở G7** (giám sát chốt 24/12): giờ của từng số do hàng này tự ghi, trong migration từ 074; ZL-4 không dùng chung. Giờ bắt đầu cuộc trò chuyện là `conversations.started_at` của 072 (`6a5dc8043`), không thêm cột. Bảng `conversations` là của ZL-2 (072), `contacts` là của module `contacts` (022). Dựng sau khi ZL-2 và ZL-4 vào nhánh chính; phải chạm `src/modules/contacts/contacts-http.ts` thì hỏi MacBook trước.
- Đường nền hạ tầng chưa chạy: phiên soạn phạm vi không có khe máy. Chạy trước khi viết mã, trên nhánh đã có ZL-2 và ZL-4.
