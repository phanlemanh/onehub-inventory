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
  ]
---

# 0102 Dấu đã mời gắn với cuộc trò chuyện, và cuộc chỉ tự chuyển khi liên hệ cũ đã bị xoá khỏi sàn

## Status

Proposed, 2026-12-24. Chủ kho duyệt phạm vi và kế hoạch của hàng ZL-4 (`so-co-zalo-va-ket-ban`) cùng ngày. Hai điểm ở mục
«Chờ lời chủ kho» chưa được hỏi riêng; trang này thành Accepted khi có lời ấy.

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
- **Kết cục của lời mời đọc từ dòng việc,** không chép sang dấu.
- **Mọi lý do từ chối nằm ở một hàm,** `app.messaging_refusal` của 0101, hỏi lúc bấm và hỏi lại lúc dịch vụ sắp làm.
- **Hai hàm của 0101 đổi cách chăm cuộc trò chuyện.** `messaging_follow_contact` nghe thêm lúc một liên hệ bị xoá khỏi sàn, và
  khoá cuộc của người ấy. `messaging_attach`, chỉ khi có người bấm tìm, chuyển được cuộc sang liên hệ đang tìm.
- **Đúng một ngoại lệ của câu «cuộc không bị kéo khỏi liên hệ đang giữ»:** liên hệ ấy đã bị xoá khỏi sàn, và không còn là chủ một
  căn nào. Khi đó tin, ghi chú, quan hệ và lời mời cùng sang. Không có ngoại lệ này thì chủ nhà mới kẹt ở câu «Nhờ Trưởng nhóm
  gộp hai liên hệ» trong khi không còn gì để gộp. Mọi trường hợp khác giữ nguyên, kể cả khi liên hệ kia đã bỏ đúng số đang tìm.
- **Không giữ dấu của số đã bỏ,** theo lời chủ kho ngày 24/12. Cuộc bị khoá chỉ nói có số bị bỏ, không nói số nào. Muốn biết
  chắc thì phải giữ lại một thứ làm ra từ số ấy, tức là thêm một thứ dữ liệu cá nhân.

### Chờ lời chủ kho

Quyết định 0101 ghi rằng thêm bảng thứ sáu cho vai của dịch vụ Zalo, hay câu hỏi hẹp thứ ba, phải có lời chủ kho. Hàng này cần cả
hai:

- Bảng `messaging_relations`, để chính các hàm chăm cuộc trò chuyện chăm luôn dấu. Hai hàm mà dịch vụ gọi không đọc, không ghi bảng này
  thẳng.
- Câu hỏi «liên hệ này đã bị xoá khỏi sàn và không còn là chủ căn nào chưa», chỉ trả có hay không, không trả tên hay số.

## Consequences

- Số ghi nhầm ở một liên hệ, bỏ đi, rồi ghi sang đúng người: cuộc vẫn nằm ở liên hệ cũ. Chủ nhà mới tạm thời chỉ gọi điện, cho tới
  khi Trưởng nhóm gộp hai liên hệ hoặc liên hệ cũ bị xoá.
- Người giữ căn mới đọc được tin và ghi chú cũ của cuộc vừa chuyển, như khi căn chuyển người ở Hộp thư.
- Dấu mất cùng cuộc trò chuyện khi xoá dữ liệu cá nhân, nên sau đó không ai biết người ấy từng được mời.
- Luật «còn là chủ căn thì không xoá được liên hệ» nằm ở cửa của liên hệ. Việc chuyển cuộc tự xét lại điều ấy, không dựa vào cửa.

## Alternatives

- **Gắn dấu vào liên hệ.** Phải viết lại luật của gộp, bỏ số, đổi số Zalo và xoá dữ liệu cho riêng dấu. Bỏ.
- **Giữ dấu băm của số đã bỏ để chuyển đúng cuộc.** Số điện thoại Việt Nam đủ ít để dò ngược một dấu băm. Chủ kho chọn không giữ. Bỏ.
- **Chuyển cuộc khi nó đang bị khoá vì đổi số.** Người giữ liên hệ cũ mất cuộc trò chuyện chỉ vì sửa một số khác. Bỏ.
- **Không bao giờ chuyển.** Chủ nhà mới không bao giờ mời được khi liên hệ cũ đã xoá. Bỏ.
