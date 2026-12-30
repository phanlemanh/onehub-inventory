---
type: decision
title: Dấu đã mời gắn với cuộc trò chuyện, và cuộc chỉ tự chuyển khi liên hệ cũ đã bị xoá khỏi sàn
links:
  [
    wiki/decisions/0093-zalo-cua-san.md,
    wiki/decisions/0101-hop-thu-zalo.md,
    wiki/decisions/0066-viet-lai-sp-3.md,
    wiki/entities/messaging-relation.md,
    ontology/entities/MessagingRelation.yaml,
  ]
sources:
  [
    "_acceptance/so-co-zalo-va-ket-ban/design.md",
    "_acceptance/so-co-zalo-va-ket-ban/contract.md",
    "_acceptance/so-co-zalo-va-ket-ban/decisions.jsonl",
    "user, 2026-12-24 («Duyệt bốn lối khuyên»; «Duyệt kế hoạch»; «Không giữ dấu»)",
    "user, 2026-12-25 («Duyệt cả ba»; «Nhắc xoá cả hai»; tự chạy lệnh áp bản sửa migration 073 lúc 11:20, sau tin nêu quyền đọc mới)",
  ]
---

# 0102 Dấu đã mời gắn với cuộc trò chuyện, và cuộc chỉ tự chuyển khi liên hệ cũ đã bị xoá khỏi sàn

## Status

Accepted, 2026-12-25. Chủ kho duyệt phạm vi và kế hoạch của hàng ZL-4 (`so-co-zalo-va-ket-ban`) ngày 24/12, rồi trả lời riêng ba điều
ở mục «Điều chủ kho cho phép riêng» ngày 25/12: «Duyệt cả ba».

## Context

Đầu chủ tìm chủ nhà trên Zalo rồi mời kết bạn từ số Zalo của sàn. Sàn phải nhớ đã mời ai, để hai đồng nghiệp không mời cùng
một người và không ai mời lại sau vài ngày. Hộp thư (hàng ZL-2, quyết định 0101) đã có cuộc trò chuyện của từng người Zalo:
nó theo sang khi gộp liên hệ, khoá lại khi bỏ số, thuộc về một số Zalo của sàn, và mất khi xoá dữ liệu cá nhân. Quyết định
ấy cũng nói cuộc đã gắn với một liên hệ thì không bị kéo sang liên hệ khác.

## Decision

- **Dấu gắn với cuộc trò chuyện, không gắn với liên hệ.** Mỗi người Zalo một dòng `MessagingRelation`: quan hệ Zalo báo gần
  nhất, ai tìm, ai mời, lúc nào. Lần tìm không gắn được ai thì ghi một dòng theo liên hệ, và dòng ấy thôi tính khi liên hệ có
  một người Zalo dùng được.
- **Khoá 30 ngày tính theo chủ nhà,** nên người có hai số Zalo, hay vừa được gộp từ hai liên hệ, cũng chỉ được mời một lần.
- **Điều một lần tìm cho biết được ghi lúc người bấm đọc kết quả,** ngay trong hàm đọc việc của Hộp thư. Vì vậy tìm từ nơi nào
  cũng được ghi. Cái giá: đóng trang trước khi có kết quả thì lần tìm ấy không để lại gì.
- **Tìm từ Hộp thư cho biết quan hệ, không cho biết tên hay ảnh.** Dịch vụ hỏi Zalo về quan hệ ở mọi lần tìm; tên và ảnh chỉ khi nơi
  tìm xin. Hộp thư không xin, theo tiêu chí AC-9 của hàng ZL-2.
- **Zalo không nói rõ thì không xoá điều đã biết «đã là bạn»,** dù lần tìm hay lời mời cho biết. Mọi quan hệ khác thì ghi là không rõ:
  giữ «đang chờ trả lời» sẽ khoá chủ nhà tới khi đọc lại được, giữ «chưa kết bạn» sẽ che câu hỏi lời mời trước đã đi chưa.
- **Kết cục của lời mời đọc từ dòng việc,** không chép sang dấu.
- **Mọi lý do từ chối nằm ở một hàm,** `app.messaging_refusal` của 0101, hỏi lúc bấm và hỏi lại lúc dịch vụ sắp làm.
- **Hai hàm của 0101 đổi cách chăm cuộc trò chuyện.** `messaging_follow_contact` nghe thêm lúc một liên hệ bị xoá khỏi sàn, và
  khoá cuộc của người ấy. `messaging_attach`, chỉ khi có người bấm tìm, chuyển được cuộc sang liên hệ đang tìm.
- **Đúng một ngoại lệ của câu «cuộc không bị kéo khỏi liên hệ đang giữ»:** liên hệ ấy đã bị xoá khỏi sàn, và không còn là chủ một
  căn nào đang dùng (căn đã xoá không tính, như ở cửa xoá liên hệ). Khi đó tin, ghi chú, quan hệ và lời mời cùng sang. Không có ngoại lệ này thì chủ nhà mới kẹt ở câu «Nhờ Trưởng nhóm
  gộp hai liên hệ» trong khi không còn gì để gộp. Mọi trường hợp khác giữ nguyên, kể cả khi liên hệ kia đã bỏ đúng số đang tìm.
- **Không giữ dấu của số đã bỏ,** theo lời chủ kho ngày 24/12. Cuộc bị khoá chỉ nói có số bị bỏ, không nói số nào. Muốn biết
  chắc thì phải giữ lại một thứ làm ra từ số ấy, tức là thêm một thứ dữ liệu cá nhân.
- **Cuộc trò chuyện nhớ các liên hệ nó đã rời đi,** chỉ bằng mã (`earlier_contact_ids`), ở cả hai lối: chuyển sang liên hệ mới và
  gộp liên hệ. Người ấy xin xoá dữ liệu ở liên hệ cũ thì Trưởng nhóm được nhắc xoá cả liên hệ đang giữ cuộc. Không gì tự xoá, và lời
  nhắc không nói vì sao. Mã mất cùng cuộc trò chuyện.
- **Cuộc chuyển đi đúng lúc đang xoá thì cả lần xoá lùi lại.** Lần đánh dấu không giữ khoá của kênh, nên một lần chuyển lưu xen vào
  giữa sẽ để tin nhắn ở liên hệ mới mà không ai được nhắc. `app.messaging_nobody_left_behind` xem lại lúc lưu, sau khi có khoá, chỉ
  đọc, và trả cả lần xoá về. Cửa xoá tự làm lại từ đầu, tối đa ba lần, nên liên hệ mới được nhắc ngay ở lần bấm ấy. Cả ba lần đều bị
  trả về thì màn nói chưa xoá. Dấu chờ xoá của một yêu cầu khác, ngày muộn hơn, không tính là đã nhắc.
- **Xoá một người từng có trên Zalo thì mọi dòng «đang gắn với một liên hệ khác» của sàn cũng mất.** Dòng ấy giữ điều Zalo báo về
  một người mà không ghi là ai, nên không biết dòng nào nói về người vừa xoá.
- **Kết quả của một việc với Zalo chỉ người còn giữ căn đọc được.** Người bấm đã giao căn thì chỉ biết việc đã xong hay chưa. Quyền
  xem số chủ nhà thôi mở được kết quả ấy.

### Điều chủ kho cho phép riêng

Quyết định 0101 ghi rằng thêm bảng thứ sáu cho vai của dịch vụ Zalo, hay câu hỏi hẹp thứ ba, phải có lời chủ kho. Hàng này cần cả
hai, một điều về vòng đời, và một quyền đọc cho phần xoá dữ liệu:

- **Bảng `messaging_relations`.** Vai của dịch vụ đọc và ghi bảng này. Hai hàm mà dịch vụ gọi có đi tới nó, qua hai hàm khác: hỏi lại
  trước khi cho lời mời đi, và chuyển lời mời gần nhất theo cuộc trò chuyện.
- **Câu hỏi «liên hệ này của sàn này đã bị xoá khỏi sàn và không còn là chủ căn nào đang dùng chưa»,** chỉ trả có hay không, không trả
  tên hay số. Không có nó thì cuộc trò chuyện của người đã gỡ khỏi sàn không lấy lại được trên màn, kể cả khi lưu lại người ấy.
- **Không ai sửa hay xoá quan hệ kết bạn bằng tay.** Dòng chỉ đổi khi có người tìm hoặc mời, và khi liên hệ bị gộp, bỏ số hay xoá.
- **Vai `quy_hang_identity` đọc ba cột mã của `conversations`:** `company_id`, `contact_id`, `earlier_contact_ids`. Vai này giữ phần
  thành viên và xử lý yêu cầu xoá dữ liệu. Nó không đọc được tên, số hay nội dung tin. Không có quyền này thì màn không nhắc được
  liên hệ còn lại.

Cửa đọc tên mới cho ứng dụng, đã có tên trong kế hoạch chủ kho duyệt: `app.messaging_member_names`. Nó trả tên thành viên của đúng sàn
đang mở, kể cả người đã khoá hay đã gỡ, để dấu còn nói được ai tìm và ai mời. Chỉ người có quyền tìm chủ nhà trên Zalo (Đầu chủ) gọi ra
kết quả; người khác và sàn khác nhận rỗng.

## Consequences

- Số ghi nhầm ở một liên hệ, bỏ đi, rồi ghi sang đúng người: cuộc vẫn nằm ở liên hệ cũ. Chủ nhà mới tạm thời chỉ gọi điện, cho tới
  khi Trưởng nhóm gộp hai liên hệ hoặc liên hệ cũ bị xoá.
- Người giữ căn mới đọc được tin và ghi chú cũ của cuộc vừa chuyển, như khi căn chuyển người ở Hộp thư.
- Dấu mất cùng cuộc trò chuyện khi xoá dữ liệu cá nhân, nên sau đó không ai biết người ấy từng được mời.
- Luật «còn là chủ căn thì không xoá được liên hệ» nằm ở cửa của liên hệ. Việc chuyển cuộc tự xét lại điều ấy, không dựa vào cửa.
- Hàng ZL-3 sẽ mở phần đọc kết quả cho Trưởng nhóm bằng một migration mới, theo phạm vi của hàng ấy.

## Alternatives

- **Gắn dấu vào liên hệ.** Phải viết lại luật của gộp, bỏ số, đổi số Zalo và xoá dữ liệu cho riêng dấu. Bỏ.
- **Giữ dấu băm của số đã bỏ để chuyển đúng cuộc.** Số điện thoại Việt Nam đủ ít để dò ngược một dấu băm. Chủ kho chọn không giữ. Bỏ.
- **Chuyển cuộc khi nó đang bị khoá vì đổi số.** Người giữ liên hệ cũ mất cuộc trò chuyện chỉ vì sửa một số khác. Bỏ.
- **Xoá luôn cuộc trò chuyện khi xoá liên hệ cũ.** Liên hệ mới mất tin mà không ai được hỏi. Chủ kho chọn nhắc xoá cả hai. Bỏ.
- **Đánh dấu ngay trong lần xem lại, hay giữ khoá kênh từ lúc đánh dấu.** Gộp và sửa giữ liên hệ rồi mới xin kênh, nên hai bên chờ
  nhau mãi. Bỏ.
- **Không bao giờ chuyển.** Chủ nhà mới không bao giờ mời được khi liên hệ cũ đã xoá. Bỏ.
