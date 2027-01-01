---
type: decision
title: Các căn gửi khách đi trong một tin Zalo của sàn, và Đã gửi đọc thẳng các tin ấy
links:
  [
    wiki/decisions/0101-hop-thu-zalo.md,
    wiki/decisions/0105-hop-thu-cho-khach-mua.md,
    wiki/decisions/0078-bo-trang-khach-gui-qua-chep-hoac-zalo.md,
    ontology/entities/ConversationEntry.yaml,
    ontology/entities/ShareLink.yaml,
  ]
sources:
  [
    "_acceptance/gui-can-qua-zalo-cua-san/design.md",
    "_acceptance/gui-can-qua-zalo-cua-san/contract.md",
    "_acceptance/gui-can-qua-zalo-cua-san/decisions.jsonl (d-…-24, -28 tới -31, -39, -42 tới -44, -48, -49)",
    "docs/superpowers/plans/2026-12-25-gui-can-qua-zalo-cua-san.md",
    "user, 2026-12-25 20:55:18 (duyệt phạm vi, Hỏi-1 tới Hỏi-5 theo khuyến nghị)",
    "user, 2026-12-25 21:32 («Câu 1: cho cả ba hàm 1a, 1b, 1c»)",
    "user, 2026-12-26 07:29 («Theo khuyến nghị cả bốn»: câu 2, «A»)",
    "user, 2026-12-26 08:05 («Cho»: mười cột của căn cho phần so lại)",
  ]
---

# 0108 Các căn gửi khách đi trong một tin Zalo của sàn, và Đã gửi đọc thẳng các tin ấy

## Status

Accepted, 2026-12-25. Chủ kho duyệt phạm vi lúc 20:55:18 và kế hoạch lúc 21:32 cùng ngày.

## Context

Đầu khách tích căn trên Bảng hàng rồi chép chữ sang Zalo riêng. Sản phẩm không biết đã gửi gì cho ai, và màn Đã gửi chỉ còn các link không mở
được gì từ quyết định [0078](0078-bo-trang-khach-gui-qua-chep-hoac-zalo.md). Quyết định [0105](0105-hop-thu-cho-khach-mua.md) cho Đầu khách nhắn được khách
mình phụ trách qua Zalo của sàn, nên các căn đã chọn đi được bằng chính lối ấy.

## Decision

- **Mỗi lần bấm là một tin tới một khách, mang tới mười căn** (Hỏi-1, Hỏi-2). Lời nhắn đứng trước, rồi các căn đánh số theo thứ tự đã tích. Chữ do máy
  chủ dựng từ luật che đang có, trùng từng ký tự với «Chép tất cả». Lối chép vẫn nhận 30 căn.
- **Sàn gửi được thì ngăn mở sẵn ở «Zalo của sàn»** (Hỏi-3), dù tin chưa kèm ảnh cho tới hàng ZL-8b.
- **Đã gửi là các tin có căn, không phải một sổ riêng.** Ai đọc được tin thì đọc được dòng ấy; khách đổi tay hay bị xoá dữ liệu cá nhân thì dòng đi theo.
  Link cũ thôi hiện (Hỏi-4); bảng của chúng giữ nguyên.
- **Căn được so lại với thứ người gửi vừa xem.** Lệch thì cả tin không đi, không gửi bớt phần còn lại. Dấu so là dấu của hàng ZL-7, không có dấu thứ hai.
  Danh mục dự án đổi trong lúc tin chờ thì tin vẫn đi với chữ người gửi đã xem: chủ kho chọn «A» ngày 26/12/2026, không mở quyền đọc sáu
  bảng danh mục cho hàm so căn. Trong lúc chờ, hàm so chính dòng căn: mười cột mà vai `quy_hang_identity` đã đọc được từ 081, chủ kho cho hàng
  này dùng lại ngày 26/12/2026 («Cho»). Người giữ căn và chủ căn đổi thì tin vẫn đi. Vai ấy ghi thêm một cột, `conversation_cards.moved`.
- **Dịch vụ Zalo được hỏi thêm một câu** (Hỏi-5): các căn trong tin này còn như lúc bấm không. Nó nhận có hay không, kèm một lý do trong danh sách đóng;
  không đọc được bảng căn, và không biết căn nào đổi. SP-1 được mở thêm một lần, chữ của luật không đổi.
- **Ba hàm đặc quyền, chủ kho cho nguyên văn «cho cả ba hàm 1a, 1b, 1c»:** `app.unit_card_refusal_at_grant` trả lời câu ở trên cho tin gửi khách;
  `app.note_moved_units` ghi căn nào vừa đổi, chỉ người trong sàn đọc được; `app.remove_listing` từ chối xoá căn nằm trong một tin gửi khách đang
  gửi, đã chuyển hay chưa rõ. Để hàm thứ ba thấy điều ấy, vai `quy_hang_identity` đọc thêm một cột, `conversation_cards.for_buyer`; cột
  `conversation_entries.delivery` thì 082 đã cho. Vai của dịch vụ Zalo không được đọc gì ở bảng thẻ căn.
- **Hai thao tác riêng trong bảng quyền,** `sendListings` và `listSentListings`, cho Đầu khách với khách của mình và Trưởng nhóm với cả sàn. Quyền nhắn
  chủ nhà không đủ: Đầu chủ và Quản trị sàn cũng có quyền ấy.
- **Một lần bấm chưa rõ kết cục vẫn là một tin.** Mã của lần bấm ở lại thẻ trình duyệt cùng dấu băm, không kèm tên, số, căn hay chữ. Nó bị bỏ khi người
  bấm thấy tin ấy, và chậm nhất sau 30 phút.

## Alternatives

- **Mỗi căn một tin.** Loại: một lần bấm ra nhiều tin là trái SP-3, và khách có thể nhận ba căn rồi đứt giữa chừng.
- **Gửi phần còn lại khi một căn đổi.** Loại: đó là một tin chưa ai xem.
- **Sổ gửi riêng cho Đã gửi.** Loại: hai sổ thì có ngày lệch nhau, và xoá dữ liệu cá nhân phải nhớ xoá ở hai nơi.
- **Khoá căn trong lúc tin chờ.** Loại ở kế hoạch: so căn hai lần trong cùng một lần ghi cho cùng kết quả mà không giữ khoá trên bảng căn.

## Consequences

- Danh mục đổi đúng lúc tin chờ, nhiều nhất khoảng một phút, thì khách nhận chữ cũ của phần lấy từ danh mục.
- Căn đã gửi cho khách thì không xoá khỏi sàn được. Người giữ căn không đọc được Đã gửi, nên câu từ chối chỉ họ sang Trưởng nhóm.
- Khách đang đứng tên một căn thì vắng khỏi ô chọn khách và khỏi Đã gửi của Đầu khách, theo 0105.
- Đóng thẻ trình duyệt hay sang máy khác thì mất mã của lần bấm chưa rõ; bấm lại có thể ra tin thứ hai. Sau 30 phút, bấm lại là tin mới.
- Thêm một phần mới vào chữ khách nhận thì phải kể nó ở bài đo đầu ra và ở dấu so của căn.
- Đường ghi thẻ của 081 nay có hai nhánh; hàng sau thay `conversation_cards_insert_by_permission` thì chép bản mới nhất, của 086.
