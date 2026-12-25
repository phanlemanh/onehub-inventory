---
type: decision
title: Dịch vụ Zalo chạm thêm ba bảng của Hộp thư, làm mỗi việc nhiều nhất một lần, và người thấy cuộc theo căn mình giữ
links:
  [
    wiki/decisions/0093-zalo-cua-san.md,
    wiki/decisions/0096-loi-luat-zalo-cua-san.md,
    wiki/entities/conversation.md,
    ontology/entities/Conversation.yaml,
    services/zalo/README.md,
    db/migrations/072_hop_thu_zalo.sql,
  ]
sources:
  [
    "_acceptance/hop-thu-doc-va-tra-loi/design.md",
    "_acceptance/hop-thu-doc-va-tra-loi/giao-thuc-dich-vu.md",
    "_acceptance/hop-thu-doc-va-tra-loi/decisions.jsonl (d-20261224T032648Z-22, d-20261224T032648Z-24, d-20261224T040817Z-25, d-20261224T042234Z-27, d-20261224T042234Z-28)",
    "user, 2026-12-24 («Duyệt trang mới»; «Kế hoạch ZL-2: duyệt»)",
  ]
---

# 0101 Dịch vụ Zalo chạm thêm ba bảng của Hộp thư, làm mỗi việc nhiều nhất một lần, và người thấy cuộc theo căn mình giữ

## Status

Accepted, 2026-12-24. Chủ kho duyệt Cổng Phạm vi và kế hoạch của hàng ZL-2 (`hop-thu-doc-va-tra-loi`) cùng ngày.

## Context

Quyết định [0093](0093-zalo-cua-san.md) cho dịch vụ giữ kết nối Zalo chạm đúng hai bảng, và ghi rằng bảng thứ ba phải có lời chủ
kho. Hộp thư cần dịch vụ đưa tin vào và lấy tin đi. Zalo không nhận khoá chống trùng: gửi hai lần là chủ nhà nhận hai tin.
Quyết định [0096](0096-loi-luat-zalo-cua-san.md) để ngỏ hai điểm cho hàng gửi tin đầu tiên: gửi hàng loạt, và dấu hiệu dò của SP-3.

## Decision

- **Vai `quy_hang_messaging` chạm thêm ba bảng:** `conversations`, `conversation_entries`, `messaging_tasks`. Chủ kho duyệt ở Hỏi-4.
  Nó vẫn không đọc được liên hệ, căn hay thành viên.
- **Hai câu hỏi hẹp** đi ra ngoài phần ấy, mỗi câu một hàm: «số này là liên hệ nào của sàn này»
  (`app.messaging_contact_for_phone`, trả mã của đúng một người là hay từng là chủ nhà, hoặc không gì) và «người bấm còn được làm việc
  này với chủ nhà này không» (`app.messaging_still_allowed`, trả có hay không). Không câu nào trả tên hay số.
- **Tin đi và ghi chú mang đúng tên người viết ở sàn này.** Ứng dụng đưa tên vào, cơ sở dữ liệu đối chiếu rồi mới giữ. Việc ấy do
  `app.messaging_author_name` làm, một hàm chỉ chạy qua trigger trên `conversation_entries`: không vai nào gọi được. Nó thuộc
  `quy_hang_identity`, vai đã đọc được thành viên từ migration 002, vì tin đi do vai của dịch vụ ghi mà vai ấy không đọc được tên ai.
  Không vai nào thêm quyền đọc, và dịch vụ không có thêm câu nào để hỏi. Đây là hàm đặc quyền thứ chín của hàng này; kế hoạch
  chỉ ghi tám, chủ kho cho thêm ngày 25/12 (d-20261225T084053Z-72).
- **Phép đối chiếu tên chỉ soát tin đi và ghi chú.** Tin chủ nhà nhắn tới không có người viết trong sàn. Dòng giao cuộc của ZL-3 chép lại
  tên người giao lúc ấy khi gộp hai liên hệ; soát dòng ấy theo tên hôm nay thì việc gộp hỏng khi người giao đã đổi tên.
  Trigger chạy sau khi chèn, để luật theo dòng và các ràng buộc từ chối trước nó.
- **Lúc bấm và lúc cho làm hỏi cùng một câu:** `app.messaging_refusal` giữ mọi lý do không được gửi hay tìm (không còn giữ căn, chưa ai
  nhắn, số của chủ nhà đã đổi, cuộc của số Zalo trước). Tin bấm xong mà số đổi trước lúc cho làm thì không đi.
- **Vai ấy được gọi** `app.current_company_id`, `identity.session_user_id`, `app.contact_phones`, `app.messaging_contact_for_phone`,
  `app.messaging_still_allowed` và `app.company_admin_names`, cạnh `app.messaging_clean_codes` đã có từ 0093, ngoài ra không hàm nào. `app.contact_phones` chỉ trả lời trong phiên của
  một người, mà hai hàm của dịch vụ từ chối phiên ấy, nên dịch vụ không đọc được số nào qua đó.
- **Năm hàm chạy bằng quyền của chính vai ấy,** ngoài hai hàm của dịch vụ đã có từ 0093: `app.messaging_place_task`,
  `app.messaging_read_task`, `app.messaging_state` và `app.messaging_link_found` do người trong sàn gọi; `app.messaging_follow_contact`
  chỉ chạy khi một liên hệ đổi. Cùng ba hàm hẹp ở trên, đó là tám hàm đặc quyền chủ kho duyệt trong kế hoạch, Gate 1.5, dòng
  d-20261224T044759Z-29.
- **Sàn lấy từ dòng của kênh hay của việc,** không từ lời dịch vụ, như ở 0093.
- **Mỗi việc làm nhiều nhất một lần.** Sản phẩm mời, dịch vụ nhận, sản phẩm cho làm trong 20 giây. Hết hạn mà không có kết quả thì là
  «chưa rõ», không ai làm lại. Người muốn gửi lại thì bấm, và đó là một tin mới.
- **Người gửi qua một hàm của cơ sở dữ liệu,** hàm ghi tin và việc gửi cùng lúc, sau khi hỏi quyền. Vai của ứng dụng chỉ ghi thẳng
  được ghi chú nội bộ và trạng thái «Xong» của cuộc; nó không có quyền nào trên bảng việc. Vì vậy không đoạn mã nào của ứng dụng
  viết được một tin đi mà thiếu người bấm.
- **Ai thấy cuộc nào** suy từ căn đang giữ, không có danh sách phân cuộc.
- **Một số nằm ở hai liên hệ** thì máy không tự gắn. Đầu chủ bấm «Tìm trên Zalo» ở một trong hai liên hệ thì lần bấm ấy là lựa chọn.
- **Người chưa từng là chủ nhà** thì không được nhận ra; tin của họ theo hạn 30 ngày của người lạ.
- **Ô tìm chạy trong trình duyệt,** trên đúng những cuộc và chủ nhà người ấy được thấy. Không tên nào nằm trong một địa chỉ.
- **SP-3 thêm một câu,** chủ kho duyệt ngày 24/12 ở Hỏi-6: «Mỗi lần bấm gửi một tin hay một lời mời kết bạn tới đúng một người; sản phẩm
  không gửi hàng loạt.» Dấu hiệu dò thêm ba lời gọi của thư viện: gửi tin, mời kết bạn, chuyển tiếp tin. Câu này thay cho hai điểm 0096 để ngỏ.
  Tệp luật đổi ở một lần gộp riêng do chủ kho bấm; phép đo nằm ở hồ sơ `loi-luat-mot-lan-mot-nguoi`.
- Khái niệm `Conversation`, `ConversationEntry`, `MessagingTask` thuộc mô-đun `messaging`. Mô-đun phụ thuộc thêm `contacts` và `listings`;
  hai mô-đun ấy không biết tới `messaging`.

## Consequences

- Lộ khoá của dịch vụ thì người ngoài đọc được tin đang chờ gửi và báo tin giả vào Hộp thư. Danh bạ và kho hàng vẫn kín. Đổi khoá ở hai
  bên là đóng được.
- «Chưa rõ tin đã đi chưa» là có thật và sẽ có lúc hiện. Màn nói thẳng và nhắc xem điện thoại của sàn, thay vì đoán.
- Đầu chủ ghi một người làm chủ căn của mình thì thấy trọn lịch sử sàn đã nhắn với người ấy.
- Tin trả lời từ điện thoại giữ số của sàn chưa về Hộp thư: cuộc vẫn «Chờ trả lời» tới khi có người bấm «Xong».
- Thêm bảng thứ sáu cho vai của dịch vụ, hay câu hỏi hẹp thứ ba, là mở SP-1 thêm một lần: phải có lời chủ kho.

## Alternatives

- **Sản phẩm gọi thẳng dịch vụ khi có người bấm.** Dịch vụ chạy ở máy không có địa chỉ để gọi vào. Bỏ.
- **Tự gửi lại khi không rõ.** Chủ nhà có thể nhận hai tin. Bỏ.
- **Danh sách phân cuộc riêng.** Phải giữ khớp với việc giao và bàn giao căn; ZL-3 thêm lối giao cuộc cho người không giữ căn. Để sau.
- **Hiện ngay tin của người lạ cho mọi Đầu chủ.** Lộ người nhắn cho người không giữ căn. Bỏ.
