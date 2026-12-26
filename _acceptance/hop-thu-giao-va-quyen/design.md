# Thiết kế — hop-thu-giao-va-quyen (hàng ZL-3)

ZL-2 cho Đầu chủ một Hộp thư theo căn mình giữ. Hàng này thêm người chia việc: Trưởng nhóm và Quản trị sàn thấy mọi cuộc, thấy cuộc chưa ai lo, giao cho một
người, và người lạ nhắn tới không còn bị bỏ quên.

## Cách làm

- **Một luật cho câu «ai thấy cuộc này»**, ở một hàm của cơ sở dữ liệu mà mọi cửa cùng dùng: giữ một căn của chủ nhà ấy, HOẶC đang được giao tay, HOẶC có quyền toàn sàn.
  Phạm vi «của mình» trong bảng quyền nghĩa là hai vế đầu.
- **Giao tay là thêm người, không phải thay người (Hỏi-1, Hỏi-2).** Người giữ căn vẫn thấy cuộc vì còn làm việc với chủ nhà ấy; rút họ ra thì «Nhắn» và câu trả lời ở Hôm nay (ZL-5) hỏng.
- **Chỉ Trưởng nhóm hay Quản trị sàn huỷ được một lần giao.** Lần giao có hiệu lực tới khi họ đổi hay bỏ, hay khi người được giao không còn làm được. **Ngoại lệ thêm ngày 25/12/2026, chưa có trong bản chủ kho duyệt, đưa lên thẻ Cổng Bằng chứng:** cuộc sang một liên hệ khác thì lần giao hết, không ai phải bấm; gộp hai liên hệ thì không tính là sang liên hệ khác. Căn đổi người giữ không đụng tới nó: người nhận căn
  thấy cuộc nhờ giữ căn. Không so giờ, nên gắn, gộp, nhận căn trống đều không làm mất lần giao; các đường đổi người giữ căn đang có không phải sửa. Gộp hai liên hệ có hai lần giao thì lần mới hơn ở lại.
- **Số người lạ tự cho là lời khai, không bao giờ là bằng chứng.** Cuộc trò chuyện giữ hai điều tách nhau: liên hệ tự khai (để có tên và giữ tin) và liên hệ đã kiểm (một lần «Tìm trên Zalo» ra đúng người ấy). Mọi luật về căn, về ai thấy cuộc, về gửi tin cho chủ nhà chỉ đọc điều thứ hai. Kho dùng lại liên hệ theo số
  (`src/modules/contacts/owners-http.ts`), nên nếu gộp hai điều làm một thì kẻ mạo danh thành chủ nhà trên máy và nhận được giá.
  Gộp hai liên hệ mang điều tự khai theo sang người được giữ và giữ nguyên là tự khai. Gộp là việc của người, không phải bằng chứng về số. Hôm nay `src/modules/contacts/contacts-http.ts` ghép số của hai bên thành một danh sách và chuyển căn sang bên được giữ, nên máy phải nhớ thêm: mỗi số đến từ bên nào, mỗi căn đứng tên theo bên nào. Nguồn gắn với chính số ấy, không gắn với dòng chứa nó: sửa số là một số mới, thêm sau khi gộp; số giữ nguyên thì còn nguồn cũ. Hôm nay mỗi lần sửa, `src/modules/contacts/contacts-http.ts` ghi đè cả danh sách số, nên nhớ theo dòng hay theo vị trí đều sai. Gửi được khi mỗi bên có căn đều có số của chính bên ấy tìm ra đúng người. Nhớ theo từng lần gộp, nên gộp nhiều lần vẫn đúng. Giới hạn: người lạ có thể đưa thêm một số khác của chính họ, và máy không biết số ấy từ đâu tới; câu trên màn nhắc không lấy số trong cuộc trò chuyện, như mọi lần sửa số ở Liên hệ hôm nay. Tìm ra người khác không gỡ gì và không xoá tin nào, vì một lần bấm tìm không được làm mất tin.
  ZL-2 cũng chỉ gắn khi tìm ra.
- **«Chưa giao» là kết quả của cùng luật ấy**, không phải một trạng thái lưu lại: cuộc mà không ai đang làm việc thấy được theo hai vế đầu. Không cuộc nào rơi ra ngoài.
- **Khoá sau khi gộp do cửa đặt việc quyết** (chia với ZL-4, MacBook trả lời 24/12 15:35). Hàng này thêm lý do «đang bị khoá sau khi gộp» ở cửa đặt việc trước, rồi thêm vào cửa đọc quan hệ của ZL-4 để trả đúng lý do ấy, nên màn và cửa không lệch nhau. ZL-4 giữ nguyên phạm vi và phép đo:
  dấu quan hệ và dấu «đã mời» vẫn theo sang người được giữ, vì chúng chỉ nói điều đã biết. Câu báo khoá đi qua bảng chữ chung của các hàng Zalo. Người dựng hỏi MacBook trước khi chạm `src/modules/contacts/contacts-http.ts`.
- **Sáu chỗ ở migration 072 phải đổi, ngoài bảng quyền** (ba chỗ đầu MacBook nêu, ba chỗ sau phiên soát thấy thêm; số dòng theo PR nháp #430, `89ab9feb1`). Đổi thiếu một chỗ là hỏng:
  1. `app.messaging_place_task` gọi `app.messaging_still_allowed`, gắn cứng «còn giữ một căn của chủ nhà ấy»: ba vai mới bị từ chối ngay lúc bấm.
  2. `app.messaging_service_work` hỏi lại quyền lúc cho tin đi: đổi chỗ 1 mà quên chỗ này thì bấm gửi được mà tin bị kết là «Chưa đi».
  3. Luật đọc của `conversations` và `conversation_entries` (dòng 162, 174) chỉ nhận «own» qua `app.my_owner_contacts()`; «Đã chuyển» đọc từ `conversation_entries.delivery`, nên quên chỗ này thì gửi được mà tải lại trang không thấy tin.
  4. Luật sửa `conversations` (dòng 164–166) chỉ nhận «own»: ba vai mới không bấm được «Xong» hay mở lại.
  5. Luật thêm `conversation_entries` (dòng 176–179) chỉ nhận «own»: ba vai mới không ghi chú được.
  6. `v_contact is null` trong `app.messaging_place_task` (dòng 852) từ chối gửi cho người chưa gắn liên hệ, dù hàm kiểm quyền đã mở: Hỏi-5 cần đổi đúng chỗ này.
  Chỗ 1 đến 5 gọi chung một hàm ở gạch đầu. Đọc kết cục của tin mình thì không phải đổi: `app.messaging_read_task` cho người bấm đọc mà không hỏi quyền xem số.
- **Quan hệ Zalo có luật riêng, hẹp hơn:** `messaging_relations` của ZL-4 mở cho người giữ căn và Trưởng nhóm, không dùng hàm ở gạch đầu. ZL-4 AC-7 đã duyệt là chỉ người giữ căn đọc; hàng này chỉ thêm Trưởng nhóm. Người được giao và Quản trị sàn nhận từ cửa đọc «gửi được hay không, vì sao», lý do không bao giờ nói đã là bạn, chưa kết bạn hay đã mời.
- **Gọi xong thì có lối mở khoá (Hỏi-6).** Không có lối ấy thì chủ nhà thật bị khoá mãi khi đổi tài khoản Zalo, giấu số, hay có hai số mà số ghi ở căn không có Zalo. Trưởng nhóm bấm «Đúng là họ nhắn»: cùng kết quả như một lần tìm ra đúng người, nhưng bằng chứng là lời của một người, nên phải có tên và giờ.
  **Cần đủ hai vế: người nghe máy là chủ nhà, và chính họ đã nhắn từ tài khoản Zalo này.** Thiếu vế sau thì kẻ mạo danh khai số của chủ nhà thật: gọi số ấy gặp đúng chủ nhà thật, mà người đang nhắn vẫn là kẻ mạo danh. Thiếu vế đầu thì số đã về tay người khác: gọi vào gặp chính người đang nhắn, họ nói thật là «có nhắn». Vì vậy hộp hiện trước khi gọi và cho sẵn cả hai câu hỏi kèm giờ tin gần nhất của người ấy (không phải `last_entry_at`, vì cột ấy tính cả tin của sàn).
  **Chỉ gọi số chắc là của chủ nhà:** số của chính bên đứng tên căn, không mang từ liên hệ khác sang, và đã ở trong sổ từ trước mốc của cuộc (gạch dưới). Số vào sổ sau đó có thể do chính họ đưa. Số chắc tính ngay lúc mở hộp và tính lại lúc bấm, không lưu sẵn: tin cũ bù về trễ làm mốc lùi, số vừa chắc có thể hết chắc. Không có số nào như vậy thì hộp nói lý do và bước kế; cửa và cơ sở dữ liệu cũng từ chối. Nút chỉ hiện khi tìm không gỡ được, để không ai bấm thay cho việc tìm. Tên nút nói đúng điều đang xác nhận («Đúng là họ nhắn»), không nói «đúng chủ nhà».
- **Số vào sổ lúc nào, cuộc bắt đầu lúc nào.** 072 đã ghi vế sau (`conversations.started_at`); hàng này ghi vế trước, cùng chỗ với nguồn của từng số:
  - Ghi giờ ở cơ sở dữ liệu, không ở `src/modules/contacts/contacts-http.ts`, để cả lần sửa lẫn lần gộp đều được ghi. Phải sửa `app.messaging_follow_contact` thì chép từ bản 073 của ZL-4, không chép từ 072, kẻo mất phần ZL-4 đã thêm.
  - Mỗi số mang giờ vào sổ. Danh sách được ghi lại mà số ấy giữ nguyên thì giữ giờ cũ; sửa, hay xoá rồi gõ lại, là số mới. Số đã có trước hàng này lấy `coalesce(updated_at, created_at)` của liên hệ lúc chạy migration: trigger đóng `updated_at` ở mỗi lần sửa, nên số đang có chắc chắn đã có từ giờ ấy. Giờ ấy có thể muộn hơn thực tế; khi đó số chỉ không được dùng để gọi, không mở nhầm. Coi «không rõ» là không đủ thì khoá oan mọi chủ nhà đang có; coi như có từ giờ tạo liên hệ thì số người lạ vừa đưa cũng lọt.
  - **Mốc của cuộc** là `started_at`: giờ sớm hơn giữa lúc ghi và giờ viết của tin sinh ra cuộc, tin cũ bù về thì lùi lại, không bao giờ tiến; cuộc sinh từ lần tìm thì lấy lúc tìm. Không tính theo tin cũ nhất còn lại, vì tin của người chưa gắn bị xoá sau 30 ngày. Liên hệ đã gộp từ trước thì suy nguồn từng số từ các dòng có `merged_into`; không suy được thì không phải số chắc. Hai bên gộp có cùng một số thì mỗi bên giữ giờ của mình; lấy giờ của bên đứng tên căn, không lấy giờ của bên kia.
  - **Sàn đã đổi số Zalo thì mốc của cuộc bắt đầu sau lần đổi đầu tiên là lúc sàn nối Zalo lần đầu.** Người lạ có thể đã đưa số ở tài khoản trước, mà ở tài khoản sau họ là một cuộc mới. Không so theo người: giao thức của ZL-1 và ZL-2 coi mã người chỉ đúng với một tài khoản, chưa ai thử với hai tài khoản thật (MacBook, 24/12), và cuộc cũ của họ có thể đã bị xoá. Luật này giữ mãi, không hết hạn sau lần đổi. Không so theo liên hệ: người lạ chưa gắn liên hệ nào. Với kênh nối sau migration này, mốc ấy không bao giờ muộn hơn giờ sớm nhất trong mọi cuộc của cùng liên hệ hay cùng mã, nên không phải tính thêm hai giờ ấy. Đổi về lại số cũ cũng tính là đã đổi; cuộc bắt đầu trước lần đổi đầu tiên giữ mốc của chính nó. Kênh nhớ thêm hai cột giờ, nối lần đầu và đổi số lần đầu (là `connected_at` của lần nối sang số mới, không phải lúc dịch vụ báo tài khoản, vì 072 nhận tin viết từ `connected_at`), không thêm bảng, không phải dữ liệu cá nhân; `account_since` không dùng được vì bị ghi đè mỗi lần đổi.
    **Kênh đã nối từ trước migration này thì điền theo phía an toàn** (giám sát, 24/12). Kho chỉ giữ lần quét mã gần nhất, nên không biết lần trước là số nào. `generation = 1`, tức mới đăng nhập đúng một lần, là bằng chứng duy nhất của «chưa từng đổi»; từ 2 trở lên thì coi như đã đổi ngay từ lần nối đầu, kể cả khi thật ra là đăng nhập lại cùng một số. Nối lần đầu lấy giờ sớm nhất còn thấy ở kênh, ở các cuộc và ở `messaging_tasks` (`placed_at`): dòng việc không bị dọn, và tin đầu của mỗi người lạ đặt một việc đọc hồ sơ khi dịch vụ làm được việc ấy, nên giờ này sớm hơn mọi số người lạ kịp đưa.
    **Cột trống không bao giờ là «chưa từng đổi»:** điều ấy ghi bằng một giá trị riêng (`infinity`), còn trống ở một kênh đang nối thì đọc là đã đổi. Kênh chưa nối lần nào để trống tới lần nối đầu.
  - **Người lạ im quá 30 ngày thì không chặn được** mà không giữ dấu của họ. Đã cân: so số vừa ghi với chữ trong tin đang giữ thì không phải giữ thêm gì về người lạ, nhưng bỏ lọt ảnh, ghi âm và cuộc gọi, và mỗi lần sửa liên hệ phải đọc nội dung tin. Cũng đã cân: coi mọi số ghi sau lần nối Zalo đầu tiên là chưa chắc, như sau khi sàn đổi số; không giữ gì thêm, nhưng chủ nhà mới nào cũng có câu nhắc và lối gọi mở khoá gần như hết dùng. Không làm cả hai ở hàng này; ghi thành giới hạn trên thẻ.
  - **Lần xác nhận trỏ tới dòng giờ của số đã gọi,** không chép số, và chỉ còn hiệu lực khi số ấy vẫn chắc. Tin cũ bù về kéo mốc lùi qua giờ của số thì cuộc tự khoá lại, không cần việc nền: chính X có thể đã đưa số ấy, nên lần gọi không còn chứng minh được gì.
  - Các mốc này dùng cho hộp gọi và cho câu nhắc ở Hộp thư. Giờ của từng số là dữ liệu của liên hệ, mất theo khi xoá dữ liệu cá nhân.
- **Khoá sau khi gộp là chỗ còn thiếu căn cứ, không phải một dấu** (viết lại ở bước kế hoạch, 24/12; điều người dùng thấy vẫn đúng AC-7 và AC-12). Bản trước đặt một dấu khi gộp, rồi phải kể từng việc được gỡ dấu; lần soát nào cũng tìm ra một việc chưa kể. Nay cuộc nào cũng khoá sẵn và chỉ mở khi có một trong ba căn cứ: người lạ không trỏ tới chủ nhà nào; lần gọi xác nhận còn hiệu lực; mọi bên đứng tên căn đều đã tìm ra đúng người bằng số của chính bên ấy. Gộp thêm một bên thì thêm một bên phải có căn cứ, nên cuộc tự khoá. Sàn đổi số Zalo thì căn cứ của tài khoản trước không tính cho tài khoản sau. Không dựa vào `phone_changed_at` của 072: `app.messaging_attach` xoá nó mỗi khi tìm ra đúng người, đúng cho ca chỉ đổi số (ZL-4 AC-4), sai cho ca đã gộp. Chỉ một điều phải ghi lại: cuộc đang khoá mà rời một liên hệ đã xoá thì nhớ giờ của lần gộp, kẻo gộp, xoá, tạo lại rồi tìm là vòng qua được khoá. Luật chạy được ở `rang/khoa/luat.mjs`, cách ghi ở kế hoạch, Task 5.
- **Chỉ đổi số thì nhắc, không khoá.** Số vào sổ sau mốc của cuộc mà tìm ra đúng người đang nhắn, khi chủ nhà đang gắn người ấy hay chưa gắn ai: ZL-4 AC-4 đã duyệt là mở, và phần lớn là sửa thật. Hộp thư nhắc tới khi sàn gửi tin đầu tiên sau lần tìm ấy; suy từ tin gửi, không lưu trạng thái đã xem. Chủ nhà còn gắn người Zalo cũ mà số mới ra một người lạ đã nhắn từ trước thì khoá, chặt hơn mã ZL-2 hôm nay: `app.messaging_attach` gắn luôn người ấy và mở gửi. Người chưa từng nhắn thì giữ đúng như ZL-2. «Còn gắn» xét theo tài khoản Zalo hiện nay của sàn (`conversations.account`): xét cả tài khoản trước thì sau một lần sàn đổi số, mọi chủ nhà nhắn trước khi được tìm đều bị khoá.
- **Dòng «Có tin từ người chưa nhận ra…» của ZL-2** chỉ tính cuộc chưa có người phụ trách và chưa lưu thành liên hệ. Tin đã lưu không còn hạn 30 ngày, nên không đổi luật thì dòng ấy sáng mãi với mọi Đầu chủ.
- **Trả lời người lạ (Hỏi-5)** chỉ mở khi họ đã nhắn trước, nên vẫn không có tin nào sàn tự mở đầu.
- **Người lạ:** tin ZL-2 đang giữ mở thành một cuộc chưa gắn liên hệ. Khách mua chưa gắn cũng vậy. Từng dòng bị xoá khi đủ 30 ngày, trừ khi đã lưu thành liên hệ.
- **Dòng giao** nằm trong chính cuộc trò chuyện cạnh ghi chú, nên quyền đọc, cách ly và xoá dữ liệu đi theo tin.
- **Ai đang mở:** mỗi người mỗi cuộc đúng một dòng ghi đè theo nhịp hỏi lại đang có; quá 45 giây không báo thì coi là đã rời. Không có lịch sử.

| Chuyện | Người thấy ở «của mình» sau đó |
| --- | --- |
| A nhắn, D giữ căn | D |
| Trưởng nhóm giao cho F | D và F |
| Giao tiếp cho E | D và E |
| Bỏ giao | D |
| Căn của A chuyển từ D sang E, không có giao tay | E |
| Căn của A chuyển từ D sang E, đang giao tay cho F | E và F |
| Đầu chủ khác nhận một căn trống của A, đang giao tay cho F | người ấy, F, và D nếu còn giữ căn |
| D bị khoá hay mất vai mà căn còn đứng tên D; hoàn tác bàn giao trả căn về D đang bị khoá | F nếu đang giao tay, không thì «Chưa giao» |
| Người lạ đang giao cho F được gắn vào A | F và người giữ căn của A |
| Căn về «Chưa ai giữ», không có giao tay mới | không ai: vào «Chưa giao» |
| D đổi từ Đầu chủ sang Trưởng nhóm mà căn còn đứng tên D | D: vẫn là người phụ trách, cuộc ở «Của tôi» |
| Người lạ lưu bằng số tự khai, rồi số ấy thành chủ nhà của căn D giữ | như người lạ: D không thấy, tới khi tìm ra đúng người |
| F bị khoá, gỡ, mất vai | D, hay «Chưa giao» |
| Người lạ nhắn tới | không ai: vào «Chưa giao» |

## Bảng quyền (Hỏi-4)

| Việc | Đầu chủ giữ căn | Đầu chủ được giao | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- | --- |
| Xem cuộc trò chuyện | có | có | — | toàn sàn | toàn sàn |
| Trả lời | có | có | — | toàn sàn | toàn sàn |
| Ghi chú nội bộ | có | có | — | toàn sàn | toàn sàn |
| Xong, mở lại | có | có | — | toàn sàn | toàn sàn |
| Giao, bỏ giao | — | — | — | toàn sàn | toàn sàn |
| Lưu người lạ thành liên hệ mới | — | có | — | toàn sàn | — |
| Tìm trên Zalo, kết bạn, gắn vào liên hệ đã có | có | — | — | toàn sàn | — |
| Gửi tin đầu tiên cho người chưa nhắn bao giờ | — | — | — | — | — |
| Căn cạnh cuộc | căn mình giữ | mọi căn của chủ nhà ấy | — | mọi căn | mọi căn |

Dòng «Gửi tin đầu tiên» trống ở mọi vai vì ZL-2 đang khoá; ZL-5 mở riêng cho người giữ căn.

Điều cần biết khi chọn: hôm nay Quản trị sàn **không** đọc được Liên hệ. Theo bảng này, họ đọc được mọi cuộc trò chuyện với chủ nhà. Đó là lời khuyên 08/12 và câu của lộ trình; hai dòng «Lưu» và «Tìm» giữ
đúng ranh giới Liên hệ đang có. Người được giao không có «Tìm trên Zalo» và «Kết bạn», đúng luật ZL-4 đã duyệt: chỉ người giữ căn; hàng này chỉ mở thêm cho Trưởng nhóm. Người được giao thấy mọi căn của chủ nhà để biết
đang nói về căn nào; Đầu chủ vốn đọc được mọi căn của sàn.

Lối hẹp hơn để so: Quản trị sàn chỉ **xem và giao**, không trả lời, không ghi chú, không bấm Xong. Họ vẫn đọc được tin riêng, nhưng không nói thay sàn với chủ nhà.

## Luật sản phẩm

- **SP-1:** giữ. Mọi truy vấn qua `withCompany`; người nhận phải là người đang làm ở chính sàn ấy; phép đo riêng E3.
- **SP-3:** giữ. Giao, lưu, khoá, bàn giao không sinh lời gọi nào tới Zalo; không báo người được giao qua Zalo. Phép đo riêng E9.
- **SP-4:** giữ. Ghi chú, dòng giao, tên người phụ trách không vào tin hay trang khách. Phép đo riêng E10.

<!-- <<<UX-SPEC-TEMPLATE -->
## Đặc tả UX

### 1. Luồng

- Suôn sẻ: Trưởng nhóm mở Hộp thư → đứng ở «Chưa giao» → mở một cuộc → đọc → chọn người ở ô người phụ trách → cuộc rời «Chưa giao» → người nhận thấy nó ở danh sách của mình (điểm ra: cuộc kế).
- Người lạ: mở cuộc → trả lời hỏi tên, số → «Lưu thành liên hệ» → cuộc mang tên người ấy.
- Lỗi & quay lại: người khác vừa giao → màn nêu tên người vừa được giao, chọn lại; số đã có → nêu liên hệ ấy, tìm trên Zalo ra đúng người thì gắn; mất mạng → chữ còn nguyên, bấm lại.

### 2. Kiểm kê màn

| Màn | MỘT việc của màn | Vào từ / ra tới |
|---|---|---|
| Inbox (inbox, ZL-2 dựng) | Trưởng nhóm: không cuộc nào không có người lo | Mục «Hộp thư» trên dải và thanh đáy / hồ sơ căn, hồ sơ liên hệ |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->
| Trạng thái | Màn | Hiển thị gì | Người làm gì tiếp |
|---|---|---|---|
| ST-inbox-chua-giao-trong | inbox | «Cuộc nào cũng đã có người lo.» | Sang «Tất cả» |
| ST-inbox-cua-toi-trong | inbox | «Chưa có cuộc nào của bạn.» | Sang «Chưa giao» |
| ST-inbox-nguoi-la | inbox | «Người chưa nhận ra», tin, «Tin này bị xoá sau 30 ngày nếu chưa lưu thành liên hệ.» | Trả lời, giao, lưu |
| ST-inbox-chua-tung-nhan | inbox | Chỗ nút «Gửi»: «Chủ nhà chưa nhắn tới Zalo của sàn lần nào.» | Kết bạn, hoặc gọi |
| ST-inbox-so-vua-doi | inbox | Chỗ nút «Gửi», theo bảng chữ chung: «Số của chủ nhà đã đổi. Tìm lại trên Zalo trước khi gửi.», nút «Tìm trên Zalo»; người không có quyền tìm: «Số của chủ nhà đã đổi. Nhờ Trưởng nhóm tìm lại.» | Tìm lại rồi gửi |
| ST-inbox-san-doi-so | inbox | Chỗ nút «Gửi»: câu ZL-2 đã có, nối vế sau: «Cuộc này thuộc số Zalo trước của sàn. Gọi chủ nhà, hoặc tìm lại trên Zalo.», nút «Tìm trên Zalo»; người không có quyền tìm: «Cuộc này thuộc số Zalo trước của sàn. Gọi chủ nhà, hoặc nhờ Trưởng nhóm tìm lại.»; người lạ chưa có liên hệ: «Sàn đã đổi số Zalo. Người này nhắn tới số mới thì trả lời được.», không có nút tìm | Gọi, hoặc tìm lại. Tìm lại chưa mở lối gửi: chủ nhà phải nhắn tới số mới, hay là bạn với số mới khi ZL-5 vào |
| ST-inbox-gan-lien-he-khac | inbox | Tìm ra người đang gắn với liên hệ khác. Đầu chủ: câu của bảng chữ chung, «… Nhờ Trưởng nhóm gộp hai liên hệ.»; chính Trưởng nhóm: «Người này đang gắn với một liên hệ khác của sàn. Gọi hỏi lại; đúng là một người thì gộp hai liên hệ.» Hồ sơ căn, hồ sơ liên hệ dùng cùng câu | Gọi để kiểm rồi gộp, hay để nguyên |
| ST-inbox-het-can | inbox | Tên chủ nhà, «Chủ nhà này không còn căn nào có người giữ.» | Giao cho một người |
| ST-inbox-duoc-giao | inbox | Dòng danh sách: «[Tên] G giao cho bạn» | Mở cuộc |
| ST-inbox-dang-giao | inbox | Ô người phụ trách khoá trong lúc ghi | Chờ |
| ST-inbox-giao-trung | inbox | «[Tên] H vừa giao cuộc này cho [Tên] E.» | Để nguyên hay giao lại |
| ST-inbox-cung-mo | inbox | «[Tên] D cũng đang mở cuộc trò chuyện này.» | Đọc tin mới trước khi gửi |
| ST-inbox-luu-lien-he | inbox | Hộp hai ô: tên, số | Lưu |
| ST-inbox-so-tu-khai | inbox | Đầu cuộc: «[Tên] · số tự khai, chưa kiểm»; không căn nào cạnh cuộc; nút «Tìm trên Zalo» | Tìm để kiểm, hay trả lời tiếp |
| ST-inbox-tu-khai-la-chu-nha | inbox | Chỗ nút «Gửi»: «Số này là của một chủ nhà trong sàn. Tìm trên Zalo trước khi trả lời.»; người được giao: «… Nhờ Trưởng nhóm tìm.» | Tìm để kiểm |
| ST-inbox-so-khach-mua | inbox | «Số này là của một khách mua trong sàn. Bản này chưa gắn được cuộc trò chuyện với khách mua.» | Trả lời tiếp, để nguyên |
| ST-inbox-so-da-co | inbox | «Số này đã có trong sàn, là của [Tên] A.», nút «Tìm trên Zalo»; người được giao: «Số này đã có trong sàn. Nhờ Trưởng nhóm gắn.» | Tìm để gắn, hay sửa số |
| ST-inbox-tim-khac-nguoi | inbox | «Số này trên Zalo là của người khác, nên chưa gắn.»; đầu cuộc: «[Tên] · số tự khai không đúng»; tin còn nguyên | Sửa số, hay để nguyên |
| ST-inbox-het-luot-tim | inbox | Chỗ nút là «Hôm nay sàn đã hết lượt tìm trên Zalo.» | Để mai, hay lưu thành liên hệ mới |
| ST-inbox-hai-lien-he | inbox | Chỗ nút «Gửi»: «Số này nằm ở hai liên hệ. Gọi để kiểm.» | Gọi, hay sửa số |
| ST-inbox-khoa-sau-gop | inbox | Chỗ nút «Gửi», câu theo bảng chữ chung của các hàng Zalo: «Liên hệ này đã được gộp. Tìm lại trên Zalo bằng số của chủ nhà trước khi gửi.», nút tra đúng số riêng còn thiếu | Tìm trên Zalo, hay gọi |
| ST-inbox-khoa-sau-gop-khong-so | inbox | Như trên, bên đứng tên căn không có số riêng từ trước khi gộp: «Liên hệ này đã được gộp. Thêm số của chủ nhà rồi tìm trên Zalo. Đừng lấy số trong cuộc trò chuyện này, có thể là số của người khác.», không có nút tìm. Thêm số rồi thì nút «Tìm trên Zalo» hiện ra và tra đúng số ấy; ra đúng người đang bị khoá thì màn nói «Số này vẫn ra đúng người trong cuộc trò chuyện này, nên chưa chắc là chủ nhà. Gọi chủ nhà bằng số không lấy từ cuộc trò chuyện này.» (vế đầu theo MacBook, vế sau là câu đề nghị, chờ bảng chữ chung), và không còn nút tìm cho số ấy; không ra ai thì theo câu và luật nút của ZL-4 cho số không có Zalo; người không sửa được liên hệ ấy thấy «Liên hệ này đã được gộp. Nhờ Trưởng nhóm thêm số của chủ nhà.» | Thêm số ở Liên hệ, hay gọi |
| ST-inbox-so-gan-nguoi-khac | inbox | Chỗ nút «Gửi»: «Số này đã gắn với một người Zalo khác. Gọi để kiểm.» | Gọi, hay sửa số |
| ST-inbox-goi-xac-nhan | inbox | Tìm không gỡ được khoá: chỗ nút «Gửi» giữ câu nói lý do khoá; Trưởng nhóm có thêm nút «Mở khoá gửi»; vai khác thấy «Nhờ Trưởng nhóm gọi xác nhận.», trừ khi không có số chắc nào thì không có câu nhờ ấy | Mở hộp, rồi gọi |
| ST-inbox-hop-xac-nhan | inbox | Hộp: «Gọi [Tên] A bằng số trong sổ, đuôi 0xx. Không gọi số nào khác nhận trong cuộc trò chuyện này.», «Hỏi: có phải chủ nhà căn [mã] không, và có nhắn cho sàn qua Zalo lúc 09:12 không?», «Đúng là họ nhắn», «Chưa chắc» | Gọi, hỏi đủ hai điều, rồi bấm; «Chưa chắc» thì đóng hộp, vẫn khoá |
| ST-inbox-hop-khong-so-chac | inbox | Hộp: «Chưa có số nào chắc là của chủ nhà, nên cuộc này không mở khoá gửi được.», «Cần trao đổi với chủ nhà thì gọi bằng số không lấy từ cuộc trò chuyện này.», chỉ có «Đóng» | Đóng, rồi gọi chủ nhà bằng số không lấy từ cuộc này |
| ST-inbox-nhac-so-moi | inbox | Cuộc vừa mở nhờ một số vào sổ sau mốc của cuộc: trên ô viết có câu nhắc «Số này vẫn ra đúng người trong cuộc trò chuyện này, nên chưa chắc là chủ nhà. Gọi chủ nhà bằng số không lấy từ cuộc trò chuyện này.»; ô viết và nút «Gửi» vẫn dùng được | Gọi trước, hay gửi; sàn gửi tin đầu tiên thì câu nhắc tắt |
| ST-inbox-da-xac-nhan | inbox | Dòng trong cuộc: «[Tên] G đã gọi, chủ nhà nhận là họ nhắn · 09:30 24/12» | Gửi tin |
| ST-inbox-xac-nhan-het-chac | inbox | Tin cũ bù về sau lần xác nhận: khoá lại, chỗ nút «Gửi» nói «Có tin cũ vừa về. Số đã gọi được ghi sau khi người này nhắn, nên chưa chắc là của chủ nhà.»; Trưởng nhóm có lại nút «Mở khoá gửi» | Trưởng nhóm mở hộp: còn số chắc khác thì gọi, không thì hộp nói bước kế |
| ST-inbox-mat-quyen | inbox | «Cuộc này không còn là của bạn.» chữ đang viết còn để chép | Về danh sách |
| ST-inventory-zalo-truong-nhom | inventory | Trưởng nhóm thấy khối «người Zalo» của ZL-4 ở phần Chủ nhà | Tìm, kết bạn |
| ST-contacts-zalo-truong-nhom | contacts | Trưởng nhóm thấy cột «Zalo» và khối «người Zalo» ở hồ sơ | Tìm, kết bạn, «Sau» |
| ST-inventory-loading | inventory | Như hiện nay, Trưởng nhóm không thấy gì thêm của Zalo | Như hiện nay |
| ST-inventory-empty | inventory | Như hiện nay, Trưởng nhóm không thấy gì thêm của Zalo | Như hiện nay |
| ST-inventory-error | inventory | Như hiện nay, Trưởng nhóm không thấy gì thêm của Zalo | Như hiện nay |
| ST-inventory-no-results | inventory | Như hiện nay, Trưởng nhóm không thấy gì thêm của Zalo | Như hiện nay |
| ST-contacts-loading | contacts | Như hiện nay, Trưởng nhóm không thấy gì thêm của Zalo | Như hiện nay |
| ST-contacts-empty | contacts | Như hiện nay, Trưởng nhóm không thấy gì thêm của Zalo | Như hiện nay |
| ST-contacts-error | contacts | Như hiện nay, Trưởng nhóm không thấy gì thêm của Zalo | Như hiện nay |
| ST-contacts-no-results | contacts | Như hiện nay, Trưởng nhóm không thấy gì thêm của Zalo | Như hiện nay |
<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- Ba chỗ là cột thứ hai theo luật C-2, C-3, C-5: không số, mỗi chỗ một địa chỉ. Điện thoại: trong ngăn ☰ theo C-6. Mẫu 08/12 vẽ chúng thành thẻ trên danh sách vì phiên ấy không được sửa cột thứ hai.
- Ô người phụ trách ở đầu cuộc: hiện người giữ căn, và người được giao nếu có. Chọn là giao ngay, kèm lời báo có «Hoàn tác». Đầu chủ chỉ đọc.
- Danh sách người nhận: người đang làm, có vai Đầu chủ hay Trưởng nhóm; người giữ căn đứng đầu.

### 5. Xuất xứ component

| Component | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng) |
|---|---|---|
| Danh sách, khung đọc, ô viết | dùng | ZL-2 dựng |
| Cột thứ hai của App Shell | dùng | Bảng hàng và Cài đặt đang dùng |
| Ô chọn người | dùng | Ô chọn người ở đổi người giữ căn |
| Hộp lưu liên hệ | dùng | Hộp nhỏ của Liên hệ, hai ô |
| Lời báo người cùng mở | ghép | Một dòng chữ trên khung đọc, mẫu 08/12 |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: danh-sách-chi-tiết (master-detail)
Căn cứ: Hộp thư ba cột chủ kho chọn 08/12 («Lối A»); hàng này không đổi khuôn, chỉ thêm chỗ và ô người phụ trách.

### 7. Thẻ việc

| Trường | Giá trị |
|---|---|
| Ai dùng | Trưởng nhóm, Quản trị sàn; Đầu chủ được giao |
| Việc chính | Thấy cuộc chưa ai lo và giao cho một người |
| Tần suất | mỗi ngày vài lần |
| Số bản ghi | vài chục |
| Thiết bị | cả hai |
<!-- UX-SPEC-TEMPLATE>>> -->

## Ảnh ứng viên

Mẫu chủ kho đã xem ngày 08/12, vẽ từ khối ReUI `app-shell-4` và các khối tin nhắn của shadcn:

- Trưởng nhóm, ba chỗ và ô chọn người: `docs/zalo-inbox/anh/chung-truong-nhom-1440-sang.png`, bản tối cùng tên `-toi`.
- Hai vai cạnh nhau: `docs/zalo-inbox/anh/chung-so-vai-1440-sang.png`. Người lạ: `docs/zalo-inbox/anh/chung-so-la-1440-sang.png`. Điện thoại: `docs/zalo-inbox/anh/chung-360-sang-toi.png`.

Khác mẫu ở ba chỗ, đều vì luật chốt sau: ba chỗ sang cột thứ hai; người lạ không hiện số, vì Zalo không cho biết; không có số đếm tin.

## Ghi chú cho người dựng

Ghi sau khi chủ kho duyệt phạm vi, 24/12. Không đổi tiêu chí nào.

- **Đợi hàng NQ-B vào nhánh chính rồi mới viết màn** (giám sát, 24/12; đọc lại mã của hàng ấy trước khi viết). Từ đó bộ kiểm đỏ nếu thiếu một trong bốn điều:
  - ô gõ chữ mới phải nối câu hỏi «Bỏ thay đổi?», hoặc khai lý do không nối;
  - mở thứ khác đè lên chỗ đang gõ phải đi qua câu hỏi ấy;
  - nút khoá vì lý do khác «đang lưu» phải khai;
  - ngày giờ phải viết qua hàm chung.
  Ở hàng này chạm: ô viết và ghi chú của Hộp thư, hộp «Mở khoá gửi» và dòng ghi ai đã bấm, mọi chỗ nút «Gửi» bị khoá có lý do.
  Tên hàm theo kế hoạch của NQ-B, chưa có mã, đọc lại khi hàng ấy vào: hộp có ô gõ dùng `FormDialog`, để nguyên `askBeforeDiscard`; ngăn tự dựng dùng `useLeaveAsk(true)`; mở hồ sơ khác qua `openRecordAddress`, `openSendAddress`, `openDraftAddress`; việc khác bọc trong `leaveOpenRecord`; miễn trừ là một dòng ở `tests/mot-khoi-mot-kieu/declared.ts`.
- **Kênh nối từ trước migration này, đăng nhập từ hai lần trở lên** (phiên soát gợi ý, kế hoạch đã nhận): lấy giờ migration 072 chạy (`applied_at` trong `public.schema_migrations`) làm giờ nối lần đầu. Trước giờ ấy kho chưa lưu được tin nào, nên nó không thể muộn. Cách này khép hai khe hẹp: việc đọc hồ sơ không được đặt khi dịch vụ chưa làm được, và dòng việc bị xoá cùng dữ liệu cá nhân. Giá: số ghi giữa lúc 072 chạy và lần nối thật cũng bị coi là chưa chắc.
- **Chỗ sửa thứ sáu ở giả định G5** nay nằm trong `app.messaging_refusal`, không còn ở `app.messaging_place_task` (mã ZL-2 tại `eca68132a`). Hàm ấy được hỏi cả lúc bấm lẫn lúc giao việc cho dịch vụ, nên chỗ một, hai và sáu gọn vào một hàm.
- **Kế hoạch dựng:** `docs/superpowers/plans/2026-12-24-hop-thu-giao-va-quyen.md`.
- **Màn Hộp thư chưa có trong sổ màn.** Khi ZL-2 vào nhánh chính thì thêm `inbox` vào `screens:` của hợp đồng và một mục `## Màn inbox` vào `chung-minh-man.md`, trước khi viết mã. Tới lúc ấy `make coverage-matrix` đỏ một dòng ở hồ sơ này: bảng Vai × Màn đã có dòng `inbox`.

## Phép đo hẹp hơn lời hứa (chấm mù 26/12)

Các chỗ dưới đây không phải lỗi sản phẩm đã thấy, mà là chỗ phép đo chưa chạm tới. Lời hứa giữ nguyên; mỗi chỗ có trên thẻ Cổng Bằng chứng.

- **E10, nhật ký:** cảnh trình duyệt tìm chuỗi đánh dấu trong nhật ký của dịch vụ Zalo. Nhật ký của máy chủ sản phẩm chỉ được đọc ở bài Postgres, cho bốn cửa lúc hỏng: ghi chú, gửi tin, giao, lưu liên hệ.
- **E11, bảng trạng thái:** mười dòng của Bảng hàng và Liên hệ cùng hai trạng thái thoáng qua («đang giao», «giao trùng») đo bằng bài đơn vị, không mở ở bốn khổ, sáng và tối.
- **E11, axe và nền tối:** cảnh đi bằng bàn phím có đăng nhập chỉ chạy nền sáng, không đo axe.
- **E11, màn của Đầu chủ so với bản ZL-2:** chưa có phép so. Bài của ZL-2 vẫn chạy với vai Đầu chủ, nhưng chỉ đòi có đủ câu cũ, không đòi không có gì thêm.
- **E9:** «Hoàn tác» một lần giao và «Mở lại» không nằm trong chín việc được đếm lời gọi.
- **E8:** «đóng thẻ» được làm bằng cách sang một trang trống.

## Nút hiện ra, biến mất hay dời chỗ (quét cả lớp, 26/12)

Màn tự đọc lại vài giây một lần, nên nút có thể đổi chỗ đúng lúc ngón tay hạ xuống. Hai luật: hộp đang mở thì ở lại tới khi người dùng đóng, việc không còn làm được thì hộp nói một câu; lần bấm bắt đầu trước khi câu hỏi hiện ra, hay trong 600 ms đầu, không bao giờ là câu trả lời (cùng con số với hàng NQ-C).

| Chỗ | Đổi khi nào | Cách xử |
|---|---|---|
| «Đúng là họ nhắn» trong hộp «Mở khoá gửi» | số về thì hiện đúng chỗ «Đóng» | sửa: luật 600 ms, tính từ lúc nhấn xuống |
| Hộp «Mở khoá gửi» | đồng nghiệp mở khoá trước | sửa: hộp ở lại, nói «Cuộc này vừa đổi. Đóng ô này rồi xem lại.» |
| Hộp «Lưu thành liên hệ», hộp sửa số tự khai | đồng nghiệp lưu trước; số làm cuộc bị khoá; người ấy thành liên hệ; cuộc giao cho người khác | sửa: hộp ở lại, chữ đã gõ còn đó, nói câu trên; mất quyền thì nói «Cuộc này không còn là của bạn.» Ai không còn xem được cuộc thì cả cuộc đóng, hộp đóng theo, màn nói câu ấy và để lại chữ đã gõ để chép |
| «Tìm trên Zalo», ở thanh trên cuộc, ở chỗ khoá và ở danh sách | đang tìm | sửa: nút đứng yên và tắt đi, bàn phím không mất chỗ |
| «Tìm trên Zalo» ở thanh trên cuộc | tìm xong | sửa: nút nằm cuối hàng, mất đi thì không nút nào vào chỗ nó |
| Hàng nút của thanh trên cuộc | một câu báo hiện ra phía trên | sửa: các câu báo nằm dưới hàng nút |
| Danh sách trong ô người phụ trách | tên về, tên lọc bớt, chuột nằm yên | đã xử từ trước: chỉ giao cho dòng đang thấy và đang sáng |
| «Tìm trên Zalo» ở thanh trên cuộc | đồng nghiệp lưu người ấy đúng lúc đó, «Lưu thành liên hệ» mất đi nên hai nút sau dồn sang trái | để vậy: hiếm; chạm nhầm thì mất một lượt tìm trong ngày, không gửi gì |
| Chỗ nút ở câu báo khoá: «Tìm trên Zalo» đổi với «Mở khoá gửi» | tìm xong, hoặc số vừa sửa | để vậy: bấm nhầm thì mở hộp có hỏi lại, hoặc mất một lượt tìm |
| «Gửi lại» ở tin chưa đi | tin mới đến, hay tin vừa gửi lại, thêm một dòng ở cuối và đẩy các nút lên | sửa: luật 600 ms, tính từ lúc có dòng mới (BHH2 đo ở bốn khổ, 26/12) |
| Nút mở cột căn ở đầu cuộc | người lạ thành liên hệ | để vậy: chỉ đóng mở một cột |
| «Xong» và «Mở lại» | đồng nghiệp đánh dấu trước | để vậy: nút của ZL-2, bấm lại là về như cũ |
| Dòng trong danh sách, và «Tìm trên Zalo» của từng chủ nhà | tin mới đẩy dòng xuống | để vậy: thứ tự danh sách là của ZL-2; bấm nhầm thì mở cuộc khác, hoặc mất một lượt tìm |
| «Gửi» | câu «cũng đang mở cuộc trò chuyện này» hiện phía trên | không dời: ô viết neo ở đáy, đã đo ở bốn khổ |
| Ô viết khi khoá vừa mở | đồng nghiệp mở khoá | để vậy: trước đó không có nút nào ở chỗ «Gửi», và chữ gửi đi là chữ người ấy gõ |

### Nút có hậu quả hiện ra ngay dưới chỗ vừa bấm (quét 26/12)

Bấm đúp hay chạm đúp là hai cú trong khoảng một phần tư giây, cùng một chỗ. Cú đầu mở, đóng hay cất một thứ đi thì cú sau có thể rơi trúng nút khác. Luật của màn Hộp thư: cú sau thuộc về nút mà cú đầu đã bấm; trong 600 ms và 24 px, nó không bấm nút nào khác. Luật bao cả hộp thoại và danh sách thả xuống mở từ màn này.

| Bấm gì | Cú sau có thể trúng | Hậu quả | Cách xử |
|---|---|---|---|
| Dòng trong danh sách, trên điện thoại | «Gửi» của cuộc vừa mở, còn chữ viết dở | tin đi thật | sửa: luật trên |
| Dòng trong danh sách, trên điện thoại | «Gửi lại», «Xong», «Tìm trên Zalo», nút mở hộp | tin đi thật; mất một lượt tìm; đánh dấu nhầm | sửa: luật trên |
| Tên trong ô người phụ trách | «Gửi lại», «Tìm trên Zalo», «Lưu thành liên hệ» nằm dưới danh sách vừa đóng | như trên | sửa: luật trên |
| Ô người phụ trách | một tên trong danh sách vừa mở | giao cho người không định giao | không xảy ra: danh sách mở bên dưới ô, ô chữ đứng đầu; thêm luật trên |
| Một tên, rồi lời báo hiện ở đáy màn | «Hoàn tác» | thu lại lần giao vừa làm | để vậy: lời báo hiện sau khi máy chủ trả lời, ở đáy màn, và nói rõ đã thu lại |
| «Mở khoá gửi» | «Đúng là họ nhắn» | mở khoá không gọi | đã sửa: luật 600 ms của hộp |
| «Đúng là họ nhắn», khi hộp đóng | «Gửi» vừa hiện vì khoá đã mở | chữ viết dở đi thật | sửa: luật trên |
| «Lưu thành liên hệ», «Sửa số» | nút lưu trong hộp | không lưu gì: ô bắt buộc còn trống, hộp chỉ báo thiếu | không cần |
| Nút lưu trong hộp, khi hộp đóng | «Gửi», «Gửi lại» | tin đi thật | sửa: luật trên |
| «Kết bạn» | «Gửi lời mời» | lời mời đi thật | sửa ở hàng ZL-4; từ danh sách sang cuộc thì có thêm luật trên |
| «Tìm trên Zalo» | «Mở khoá gửi» | mở một hộp có hỏi lại | không cần |
| «Về danh sách» trên điện thoại | dòng đầu của danh sách, hay thẻ «Chờ trả lời» | mở nhầm một cuộc | sửa: luật trên |

Bỏ và gộp liên hệ không có nút nào ở Hộp thư. «Gửi» và «Gửi lại» bấm hai lần chỉ là một tin.

## Rủi ro

- Người giữ căn và người được giao cùng trả lời một chủ nhà. Giảm bằng lời báo cùng mở và dòng giao trong cuộc.
- Trưởng nhóm đọc được mọi cuộc: đúng lời khuyên 08/12, và là quyền khó rút lại khi đã quen dùng.
