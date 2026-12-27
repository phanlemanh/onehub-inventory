---
type: decision
title: Một hàm trả lời ai phụ trách một cuộc trò chuyện, giao tay đứng cạnh người giữ căn, và số tự khai không phải bằng chứng
links:
  [
    wiki/decisions/0101-hop-thu-zalo.md,
    wiki/entities/conversation.md,
    wiki/entities/contact-number.md,
    wiki/entities/number-lookup.md,
    wiki/entities/conversation-viewer.md,
    ontology/entities/Conversation.yaml,
  ]
sources:
  [
    "_acceptance/hop-thu-giao-va-quyen/design.md",
    "_acceptance/hop-thu-giao-va-quyen/contract.md",
    "_acceptance/hop-thu-giao-va-quyen/decisions.jsonl (d-20261224T103715Z-74, d-20261224T142617Z-106, d-20261224T142617Z-108, d-20261225T012920Z-190, d-20261225T012920Z-191)",
    "docs/superpowers/plans/2026-12-24-hop-thu-giao-va-quyen.md",
    "user, 2026-12-24 («ZL-3 và ZL-5: có làm, duyệt phạm vi, không đổi câu nào»; «ZL-3 và ZL-5: duyệt kế hoạch, nhận, không đổi câu nào»)",
    "user, 2026-12-25 07:34 («A cho cả hai»: quyền của phần nối Zalo và giới hạn 60 giây)",
  ]
---

# 0103 Một hàm trả lời ai phụ trách một cuộc trò chuyện, giao tay đứng cạnh người giữ căn, và số tự khai không phải bằng chứng

## Status

Accepted, 2026-12-24. Chủ kho duyệt Cổng Phạm vi và kế hoạch của hàng ZL-3 (`hop-thu-giao-va-quyen`) cùng ngày.
Ngày 25/12/2026 chủ kho cho thêm quyền của phần nối Zalo ở 074 và 075, và nhận giới hạn 60 giây; 15:38 cùng ngày cho mười
một quyền đọc còn lại (mục Decision).

## Context

Ở quyết định [0101](0101-hop-thu-zalo.md) chỉ Đầu chủ đang giữ căn thấy cuộc của chủ nhà. Còn ba chỗ hở: căn không ai giữ thì không ai
trả lời; người lạ nhắn tới thì không ai đọc; và khi gộp hai liên hệ, cuộc trò chuyện đi theo, nên gộp nhầm là gửi giá của chủ nhà cho
người khác. Luật «giữ một căn của người ấy» lại đang viết ở hai chỗ trong 072.

## Decision

- **Một hàm, `app.messaging_in_charge`,** trả lời ai phụ trách: người còn làm việc, có quyền nhắn, và đang giữ một căn của chủ nhà hay được
  giao cuộc. Luật theo dòng, cửa và màn đều hỏi nó. Quyền nhắn chỉ tính qua một vai khác Đầu khách: ai mất vai Đầu chủ mà căn còn đứng
  tên thì không đọc lại được cuộc với chủ nhà, dù sau này Đầu khách cũng được nhắn.
- **Lần giao không đi theo cuộc sang liên hệ khác** (giám sát chốt 25/12). Luật đứng ở chính dòng cuộc (`app.end_assignment_on_move`), nên lối chuyển
  nào cũng qua. Gộp thì vẫn là một người, lần giao còn. Vai của dịch vụ không biết liên hệ nào gộp vào đâu: vai danh tính quyết, vai của dịch vụ chỉ
  viết dòng «Cuộc này sang liên hệ khác nên không còn giao cho [Tên]».
- **Cuộc của liên hệ đã gỡ thì đóng với mọi vai,** cả đọc lẫn ghi, và vẫn được giữ. Người lạ đã lưu rồi bị gỡ cũng vậy;
  gộp thì không phải là gỡ. Luật theo dòng đóng đọc, ghi chú và Xong; câu hỏi quyền
  đóng gửi, tin đang chờ, giao và báo đang mở. Vai API gọi thêm một hàm hẹp, `app.conversations_of_removed_contacts`: chỉ trả mã các cuộc đã
  đóng của chính sàn mình, sàn khác hỏi thì không có dòng nào. Phần nối Zalo không được thêm quyền nào: nó chỉ nghe «thôi», như mọi lý do khác.
- **Giao tay đứng cạnh, không thay.** Người giữ căn vẫn thấy cuộc đã giao cho người khác. Căn đổi người giữ thì người giữ mới thấy, người
  được giao vẫn thấy.
- **Giao tay chỉ tính khi người ấy còn làm được việc** và chỉ khi giao sau lần họ vào sàn gần nhất. Khoá, mở khoá, gỡ hay mời lại một người
  không phải ghi gì vào cuộc.
- **Trưởng nhóm và Quản trị sàn** đọc, trả lời, ghi chú, bấm «Xong» và giao mọi cuộc của sàn, kể cả cuộc của người lạ.
- **Số người lạ tự khai là lời khai.** Nó không gắn họ vào chủ nhà nào, và không mở nút gửi tới một chủ nhà.
- **Khoá gửi được tính từ dữ kiện, không lưu.** Dữ kiện là: số ghi cho ai, lúc nào; Zalo trả lời gì cho số ấy; ai đứng ở đó trước; ai đã
  gọi. Mặc định là khoá; danh sách căn cứ để mở là một danh sách đóng, ở một hàm. Không sự kiện nào tự mở một cuộc.
- **Gọi xác nhận** chỉ mở khoá khi gọi một số chắc là của chủ nhà, tức số của chính bên đứng tên căn và có trong sổ từ trước khi cuộc bắt
  đầu. Người gọi là Trưởng nhóm; tên và giờ nằm lại trong cuộc. Căn ghi bằng số gõ sau khi gộp thì không rõ của bên nào: chỉ gọi số của
  bên mà người ấy chưa từng tới, và chỉ khi đó là bên duy nhất còn lại; không biết gì, hay còn hai bên như vậy, thì không số nào chắc
  (077). Đúng hai liên hệ gộp lại mà trước đó cả hai cùng đứng tên một căn thì căn ấy là của cả hai, nên chủ nhà có hai liên hệ vẫn gọi
  được như trước. Máy biết điều ấy vì dòng chủ nhà của bên bị gộp đóng đúng lúc gộp; dòng do người gỡ thì đóng vào lúc khác, không tính.
- **Chờ lời chủ kho:** để trả lời câu trên, `app.messaging_sides` trả thêm một cột có hay không, «căn này chắc là của đúng bên ấy». Người
  được gọi hàm và quyền đọc bảng giữ nguyên.
- **Không giữ dấu của số đã bỏ.** Chữ số bị xoá, chỉ còn lúc bỏ.
- **Ở 074, vai `quy_hang_identity` đọc thêm sáu cột của `conversations`:** mã, sàn, liên hệ, người được giao, lúc giao, liên hệ mà người lạ được lưu thành. Không mã Zalo, không số tự
  khai. Của một việc đang chờ, vai ấy đọc bảy cột: mã, sàn, loại việc, người bấm, liên hệ, tin, trạng thái; của một dòng tin chỉ mã dòng
  và mã cuộc, không chữ nào. Của liên hệ, vai ấy đọc thêm loại liên hệ, và tên (075): bài đã ký của hàng 18a, ca `vai-danh-tinh-chi-doc-cot-can`, đang cấm cột ấy.
- **Vai `quy_hang_messaging` của dịch vụ chạm thêm ba bảng,** chủ kho cho phép ngày 25/12/2026 («A cho cả hai»), vì quyết định [0101](0101-hop-thu-zalo.md) đòi như
  vậy và thẻ Cổng Kế hoạch của hàng này không nói ra. Đủ bốn quyền ở `number_lookups` và `conversation_viewers`; ở `contact_numbers` chỉ đọc mã dòng,
  để dọn, không số, không liên hệ. Sổ thứ hai ghi nhân viên nào đang mở cuộc nào, quá 45 giây thì thôi hiện, và bị xoá ở lượt mở hay lượt dọn kế tiếp.
- **Hai câu hỏi mới về người và về cuộc, cùng vế khách mua của câu cũ, chỉ có câu trả lời trong phiên của một người,** như
  `app.contact_phones` của 072: ai đang làm ở sàn, cuộc nào đang có người phụ trách, và liên hệ có chỉ là khách mua không. Hai hàm mà dịch vụ
  gọi được đều từ chối phiên của người, nên qua hai hàm ấy dịch vụ không hỏi được các câu này. Dịch vụ không được cho biết ai là khách mua,
  nhưng khi một lượt tìm bị dừng thì có lúc suy ra được (gạch dưới). Đây là cách chống nhầm trong mã, không phải hàng rào ở vai: mã nào chạy
  dưới vai ấy mà tự đặt phiên thì vẫn hỏi được.
- **Lúc giao việc, dịch vụ hỏi theo mã của việc:** «việc này còn được đi không» (`app.messaging_task_still_stands`), không hỏi theo liên hệ.
  Hàm chỉ nhận việc đang chờ, lấy sàn từ dòng của việc, và mọi câu «không» như nhau: người bấm nghỉ, thôi giữ căn, hay người kia đã thành
  khách mua. Nhờ vậy lần tìm một người vừa đổi thành khách mua thì dừng. Dịch vụ không được cho biết vì sao; so các việc của cùng một người
  bấm thì có lúc suy ra được, và điều đó đi cùng luật «trừ khách mua», mã không bịt được. Luật nằm ở một hàm trong mà dịch vụ không gọi được.
- **Ba hàm vai của dịch vụ được gọi thêm,** chủ kho cho phép cùng câu với ba bảng ở trên («A cho cả hai», 07:34:15 ngày 25/12/2026), vì 0101 kể đủ các hàm rồi ghi «ngoài ra
  không hàm nào»: `app.messaging_people`, `app.conversations_in_charge`, và `app.messaging_task_still_stands`. Hai hàm đầu chỉ trả lời trong
  phiên của một người; hàm thứ ba trả lời cả khi không có phiên, và chỉ được cấp ở 076, cùng tệp đóng `app.messaging_still_allowed` ngoài
  phiên: có cả hai câu trả lời cạnh nhau thì chỗ lệch nói ra «khách mua». Tên người ở sàn được lấy để hiện danh sách giao cuộc.
- **Giới hạn đi kèm, chủ kho nhận** cùng câu trên: số gõ tay chưa thuộc ai, được lưu thành khách mua trong lúc lượt tìm đang chờ
  (tối đa 60 giây), thì lượt tìm vẫn đi. Hết khi ZL-8a vào, vì hàng ấy cho Trưởng nhóm tìm cả khách mua.
  Bịt thì `quy_hang_identity`, vai vốn đã đọc được số của liên hệ, đọc thêm cột số của việc (`messaging_tasks.phone`), và
  `app.messaging_task_still_stands` thêm một điều kiện; không vai nào mới được thấy số điện thoại. Bài «a typed number saved as a buyer while it waits» ghi đúng hành vi này.
- **Mười một quyền đọc, chủ kho cho đủ** («A cả bảy», 15:38:13 ngày 25/12/2026, sổ `hop-thu-giao-va-quyen`, dòng `d-20261225T090354Z-208`). Đi kèm: Quản
  trị sàn thấy tên liên hệ trong Hộp thư dù không mở được mục Liên hệ, và bài `vai-danh-tinh-chi-doc-cot-can` của hàng 18a đổi một dòng. Thêm
  quyền nào nữa thì phải hỏi lại.
  - Vai `quy_hang_identity` đọc thêm bốn cột: loại liên hệ (`contacts.contact_types`, 074), liên hệ mà người lạ được lưu thành
    (`conversations.saved_contact`, 074), tên liên hệ (`contacts.full_name`, 075), số người lạ tự khai (`conversations.claimed_phone`, 076).
  - Vai của dịch vụ gọi thêm năm hàm của 076: `app.messaging_kept`, `app.messaging_sides`, `app.messaging_numbers`,
    `app.contact_number_ids`, `app.messaging_pointed`. Chỉ trả mã, giờ, có hay không; trả lời cả khi không có phiên, vì khoá được xét lại lúc cho
    tin đi.
  - Vai API gọi thêm hai hàm: `app.conversations_of_removed_contacts` (074), chỉ trả mã cuộc của chính sàn mình; và `app.conversation_lock` (076),
    trả vì sao một cuộc đang khoá, chỉ cho người đọc được cuộc ấy.
- **Một hàm và một cột nữa, chủ kho cho** («Đồng ý», 07:26:46 ngày 26/12/2026, sổ `hop-thu-giao-va-quyen`, các dòng `d-20261226T004125Z-222` và `d-20261226T004125Z-223`):
  - `app.messaging_who_may_read` (077): trong những người được hỏi, ai còn đọc được cuộc này. Chỉ trả lời trong phiên của người đang đọc được
    chính cuộc ấy, chỉ trả lại mã đã được hỏi, và chỉ `quy_hang_messaging` được gọi. Nhờ vậy người vừa mất quyền xem không còn bị nêu tên là
    đang mở cuộc, kể từ lần hỏi kế. Dùng thêm ở lúc gộp hai liên hệ đang giao cho hai người: lần giao của người còn đọc được cuộc thắng, dù lần
    kia mới hơn (`d-20261226T005237Z-228`); chỉ Trưởng nhóm gộp được, và họ đọc được cả hai cuộc.
  - `app.messaging_sides` trả thêm cột có hay không `holds_own` (077): căn đang có có chắc là của đúng bên ấy không. Người gọi như cũ.
- **Thêm một hàm, chủ kho cho** («Đồng ý theo khuyên», 06:00:23 ngày 27/12/2026, sổ `hop-thu-giao-va-quyen`, dòng `d-20261226T230257Z-235`): `app.messaging_claimed_is` (077).
  Số người lạ tự khai ở một cuộc là của chủ nhà, của khách mua, hay đang đứng ở hai liên hệ. Chỉ trả một chữ, không tên, không mã; chỉ nhận mã
  cuộc nên không ai hỏi được một số chưa ghi ở đó; và chỉ trả lời người được lưu người lạ ở đúng cuộc ấy. Trước đó màn suy ra điều này từ lý do
  cuộc bị khoá, nên số của khách mua có lúc bị gọi là của chủ nhà.
- **Hai chỗ hở của khoá cuộc giữ nguyên, chủ kho nhận** cùng câu «Đồng ý» ngày 26/12 (`d-20261226T004125Z-224`). Chủ nhà đổi số rồi xin xoá dữ liệu thì số cũ còn ở cuộc
  của người lạ đã khai số ấy. Chủ nhà xin xoá khi số còn là của họ thì số tự khai mất theo và cuộc mở; chủ nhà khác được ghi đúng số ấy
  cũng không khoá lại.
- **Từ ba liên hệ trở lên gộp vào một thì không số nào được coi là chắc** khi không còn biết căn là của ai; chủ kho nhận cùng câu trên
  (`d-20261226T004125Z-225`), AC-12 sửa theo.
- **Tên chủ nhà và các căn trên thẻ gọi do máy chủ đọc bằng quyền của chính Trưởng nhóm.** `app.messaging_call_card` chỉ trả mã liên hệ, ba số
  cuối và giờ; mã liên hệ không ra tới trình duyệt. Vai của dịch vụ không được trả tên một liên hệ nào.
- **Cuộc nhớ mọi liên hệ nó đã rời đi** (`earlier_contact_ids` của 073), để lúc một người ấy xin xoá dữ liệu thì Trưởng nhóm được nhắc xoá cả liên hệ đang
  giữ cuộc. Luật đứng ở chính dòng cuộc (`app.remember_earlier_contact`), nên tìm, gộp hay gọi xác nhận đều qua. Người lạ mới được lưu, chưa đứng
  ở ai, thì lời nhắc chỉ có từ lúc họ đứng ở một liên hệ.
- **Chỗ nào ZL-4 còn sửa thì chưa viết.** 074 đi sau 073 và chép thân hàm từ bản cuối cùng, để không hàng nào lấy mất phần của hàng kia.

## Consequences

- Mỗi cuộc gắn với liên hệ đã từng gộp đều khoá tới khi tìm lại trên Zalo. Số cuộc ấy đếm trên sàn chạy thử và ghi ở thẻ bằng chứng.
- Sau khi sàn đổi số Zalo, người từng bị Trưởng nhóm gạt có thể nhắn lại mà không cần cuộc gọi mới, khi Zalo chỉ ra họ bằng đúng số đã
  gọi. Chủ kho nhận giới hạn này ngày 24/12.
- Chủ nhà thật có thể bị khoá khi không số nào chắc là của họ. Khi ấy chỉ còn điện thoại.

## Alternatives

- **Giao là chuyển hẳn, người giữ căn thôi thấy.** Người giữ căn mất lời của chủ nhà mình. Bỏ.
- **Lưu danh sách ai thấy cuộc nào.** Phải ghi lại ở mọi lần bàn giao, khoá, mời lại; quên một chỗ là lộ hay mất cuộc. Bỏ.
- **Ghi cờ «đã mở khoá» vào cuộc.** Mỗi chuyện mới phải nhớ gỡ cờ; mọi lần soát đều tìm ra một chuyện quên gỡ. Bỏ.
- **Lấy số tự khai làm bằng chứng.** Ai cũng gõ được số của chủ nhà. Bỏ.
