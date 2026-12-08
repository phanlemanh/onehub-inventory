# Hộp thư Zalo — phân tích và mẫu

Phiên thảo luận ngày 2026-12-08, ngoài đợt macbook. Mã bản mẫu bấm được nằm ở nhánh `claude/zalo-inbox-ban-mau` (đầu 879a731b), không ở main: bản mẫu là mã nên phải qua cổng nghiệm thu; khi thành hàng thật, hàng ấy lấy lại từ nhánh này. Các cơ hội nối thêm Inventory với Zalo: [co-hoi.md](co-hoi.md). Trang này là phân tích của máy; lời chủ kho đã gõ nằm riêng ở
[quyet-dinh.md](quyet-dinh.md). Chưa có hàng lộ trình, chưa sửa mô hình nghiệp vụ hay bảng nhãn.

## 1. Bài toán

Sàn nhắn và trả lời chủ nhà qua Zalo ngay trong Inventory, để giữ được mạch trao đổi với chủ nhà
(quyết định [0066](../../wiki/decisions/0066-viet-lai-sp-3.md)). Hôm nay giá, ảnh và lời hẹn trôi trong Zalo riêng của
từng người; người nhận bàn giao căn không đọc lại được.

Bốn lời chủ kho đã gõ trong phiên này định hình phần còn lại:

1. Làm trước cho cuộc trò chuyện **với chủ nhà**; phía khách để sau.
2. Đầu chủ nghỉ việc thì cuộc trò chuyện với chủ nhà **ở lại sàn**.
3. Chọn **lối A**: một màn Hộp thư riêng.
4. Làm như **hộp thư chung** của các công cụ chăm sóc khách hàng: **tài khoản Zalo là tài khoản chung của sàn**, phân
   quyền theo khuyến nghị của máy.

### Luật giữ

- **SP-3 Người luôn là người bấm gửi.** Mỗi tin đi khi một người bấm «Gửi» (hay Enter trong ô soạn), và sổ ghi tên người
  ấy cạnh tin. Không hẹn giờ, không gửi nhóm, không trả lời tự động, không tự giao theo luật. Mẫu ghi câu ấy dưới ô soạn.
- **SP-4 Phần nội bộ không ra ngoài.** Ghi chú nội bộ là một loại mục riêng, không có đường nào để gửi. «Kèm căn» chỉ dựng
  thẻ từ phần gửi được của căn (mã căn, diện tích, giá chào); giá chốt, ghi chú nội bộ, số chủ không có trường để đi.
- **SP-1 cách ly sàn.** Tài khoản Zalo, cuộc trò chuyện và tin là dữ liệu của sàn, có `companyId`, đi qua cửa chung.

### Chữ của SP-3 (nêu một lần, không chặn mẫu)

Câu «Vì sao» của SP-3 viết theo mô hình trước: «người dùng được nối tài khoản Zalo **của chính mình**». Hộp thư chung
dùng **tài khoản của sàn**. Lõi của luật giữ nguyên (một người bấm gửi, có tên trong sổ, không tự trả lời, không đăng
nhóm), nhưng câu chữ không còn tả đúng cách làm. Dấu hiệu máy dò của SP-3 bắt địa chỉ API của Zalo OA; lối chủ kho
chọn (§3) không chạm dấu hiệu ấy. Tệp luật chỉ chủ kho sửa; hàng dựng hộp thư thật cần câu chữ mới trước
Cổng Bằng chứng.

## 2. Đánh giá: hộp thư chung so với Zalo riêng của từng người

| Tiêu chí                         | Zalo riêng từng người (hướng trước)               | Tài khoản chung của sàn (hướng chủ kho chọn)                                        |
| -------------------------------- | ------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Cuộc trò chuyện ở lại sàn        | Phải chép tin về; chủ nhà vẫn giữ số của người cũ | Tự nhiên: chủ nhà nhắn số của sàn, người mới nối tiếp cùng một cuộc                 |
| Bàn giao căn                     | Hai cuộc từ hai tài khoản, phải gộp               | Đổi người được giao, lịch sử nguyên vẹn                                             |
| Quan hệ với chủ nhà              | Của người                                         | Của sàn; chủ nhà biết đang nói với sàn                                              |
| Phiên kết nối phải giữ           | Một phiên cho mỗi người                           | Một phiên cho cả sàn: rẻ hơn, ít điểm gãy hơn                                       |
| Khi Zalo hạn chế tài khoản       | Một người mất kênh                                | **Cả sàn mất kênh** cùng lúc; cần lối lùi rõ                                        |
| Lượng tin trên một tài khoản     | Rải trên nhiều người                              | Dồn vào một số; nhắn nhiều người lạ trong thời gian ngắn dễ bị coi là gửi hàng loạt |
| Số chủ nhà là «của đầu chủ»      | Giữ được                                          | Đổi nghĩa: số thuộc sàn, quyền đọc theo người được giao                             |
| Khớp công cụ chăm sóc khách hàng | Không                                             | Có: giao người, trạng thái, ghi chú nội bộ, báo người khác đang mở                  |

**Kết luận của máy:** hộp thư chung khớp hơn với hai lời trước của chủ kho («Chủ nhà trước», «Ở lại sàn») và gọn hơn về
kỹ thuật. Cái giá là một điểm gãy chung cho cả sàn; «Mở Zalo» trên máy của người (đã có từ quyết định 0065) giữ làm lối
lùi.

## 3. Lối kỹ thuật cho tài khoản chung

Rủi ro kênh không chính thức chủ kho đã ghi nhận ngày 06/12, không cản phát triển. Nêu một lần:

| Lối                                                           | Làm được                                                                       | Giới hạn                                                                                                                                                                                                                                             |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **1. Một số Zalo cá nhân của sàn, nối bằng quét mã**          | Nhắn chủ động theo số, nhận chữ và ảnh; chủ nhà thấy như một người bình thường | Không chính thức: Zalo có thể hạn chế số, khi ấy cả sàn dừng; giao thức đổi là gãy; nhắn nhiều người lạ dồn dập dễ bị coi là gửi hàng loạt                                                                                                           |
| **2. Zalo OA (tài khoản chính thức) của sàn, API chính thức** | Làm cho nhiều nhân viên; nhận tin qua webhook; ổn định, đúng điều khoản        | Chủ nhà phải quan tâm OA hay nhắn OA trước; trả lời miễn phí trong 48 giờ sau tin cuối của họ, ngoài khung thì tính phí hay theo hạn mức gói; API chỉ mở từ gói trả phí cao hơn; nhắn chủ động theo số chỉ bằng tin mẫu đã duyệt; chạm dấu hiệu SP-3 |
| 3. Thiết bị chạy ứng dụng Zalo cho số chung                   | Như lối 1                                                                      | Nặng, dễ gãy hơn lối 1                                                                                                                                                                                                                               |
| 4. «Mở Zalo» trên máy của người (đã có, 0065)                 | Không lưu gì                                                                   | Chỉ làm lối lùi                                                                                                                                                                                                                                      |

Nguồn cho lối 2 là tài liệu bên thứ ba, chưa đối chiếu với trang nhà phát triển của Zalo:
[RedAI Zalo SDK](https://unpkg.com/@warriorteam/redai-zalo-sdk@1.11.1/docs/CONSULTATION_SERVICE.md),
[chọn gói Zalo OA](https://quasa.io/vi/media/chon-goi-zalo-oa-the-nao-khi-api-chi-mo-tu-tang-truong),
[eSMS — Zalo OA](https://helpcenter.esms.vn/cau-hoi-thuong-gap/zalo-oa). Rủi ro dùng chung một số cá nhân:
[Viblo — nhiều tài khoản Zalo](https://viblo.asia/p/quan-ly-da-tai-khoan-zalo-cho-chuoi-cua-hang-tu-phan-quyen-den-cach-ly-moi-truong-gjLN0ZpP432),
[AdsPower — tài khoản Zalo bị khoá](https://www.adspower.com/vn/blog/zalo-account-locked).

Hai hệ quả kỹ thuật, đúng với cả lối 1 và lối 2:

- **Một dịch vụ chạy liên tục** giữ kết nối (lối 1) hay nhận webhook (lối 2) rồi ghi vào cơ sở dữ liệu của sàn qua
  `/api/v1`. Hàm của Vercel không giữ kết nối lâu; lối 1 cần một máy chủ nhỏ chạy nền ở chỗ khác. Đây là hạ tầng mới.
- **Kênh là một khái niệm riêng** (loại: Zalo cá nhân, Zalo OA). Màn hộp thư không biết kênh nào ở dưới; thêm OA sau không
  đổi màn.

**Chủ kho chọn lối 1** (08:32, «Số Zalo của sàn»): một số Zalo cá nhân của sàn, nối bằng quét mã. Kênh vẫn là một khái niệm
riêng để thêm OA sau không đổi màn.

**Chỗ chạy** (chủ kho chốt 08:43): chạy thử trên môi trường hiện nay; khi lên quy mô nhiều sàn, hạ tầng máy chủ hoàn toàn ở
Việt Nam. Máy đọc «môi trường hiện nay» là: giao diện và dữ liệu ở Vercel, Supabase như hôm nay; riêng dịch vụ giữ kết nối
chạy thử trên một máy của sàn (hàm của Vercel không giữ kết nối lâu). Thư viện ứng viên cho lối 1:
[`zca-js`](https://github.com/RFS-ADRENO/zca-js) (MIT, không chính thức, bản 2.4.0, cập nhật 23/11/2026).

## 4. Mô hình hộp thư chung

Mượn từ các công cụ hộp thư chung (Front, Help Scout, Zendesk, Chatwoot), lọc qua luật của kho:

| Tính năng                                             | Trong mẫu | Ghi chú                                                                                           |
| ----------------------------------------------------- | --------- | ------------------------------------------------------------------------------------------------- |
| Một tài khoản Zalo cho cả sàn                         | Có        | Quản trị sàn nối bằng quét mã; không ai đăng nhập số ấy trên máy riêng                            |
| Giao cuộc trò chuyện cho một người                    | Có        | Mặc định: người đang giữ căn của chủ nhà ấy; giao lại bằng tay                                    |
| Trạng thái Mở / Xong                                  | Có        | «Xong» không gửi gì cho chủ nhà; chủ nhắn lại thì cuộc tự mở lại                                  |
| Ghi chú nội bộ                                        | Có        | Viền, không nền, nhãn «Ghi chú nội bộ · tên»; nút là «Lưu ghi chú», không phải «Gửi»              |
| Tên người bấm gửi trên từng tin                       | Có        | Bằng chứng của SP-3, chỉ người trong sàn thấy                                                     |
| Báo người khác đang mở                                | Có        | «[Tên] G cũng đang mở cuộc trò chuyện này», tránh hai người cùng trả lời                          |
| Số lạ nhắn tới                                        | Có        | Vào «Chưa giao»; Trưởng nhóm giao, hay «Lưu thành liên hệ»                                        |
| Kèm thẻ căn                                           | Có        | Chỉ phần gửi được (SP-4)                                                                          |
| Ảnh chủ gửi vào ảnh của căn                           | Có        | Một lần bấm; vào nhóm «Nội bộ» trước, người phụ trách chuyển sang «Gửi được» (chủ kho chốt 08:37) |
| Câu mẫu soạn sẵn                                      | Chưa      | Được, nếu chỉ chèn vào ô soạn; người vẫn bấm gửi                                                  |
| Hoãn tới giờ                                          | Chưa      | Chỉ nhắc người, không gửi gì                                                                      |
| Tự giao theo luật, tự trả lời, gửi hàng loạt, chatbot | **Không** | SP-3, và ADR-0018 không cho máy luật chung                                                        |

### Quyền (khuyến nghị đã áp vào mẫu)

| Vai                           | Thấy                               | Trả lời, ghi chú, Xong | Giao lại | Nối, ngắt Zalo của sàn |
| ----------------------------- | ---------------------------------- | ---------------------- | -------- | ---------------------- |
| Đầu chủ (`ListAgent`)         | «Của tôi»: cuộc được giao cho mình | Cuộc của mình          | Không    | Không                  |
| Trưởng nhóm (`TeamLead`)      | «Của tôi», «Chưa giao», «Tất cả»   | Mọi cuộc               | Có       | Không                  |
| Quản trị sàn (`CompanyAdmin`) | Như Trưởng nhóm                    | Mọi cuộc               | Có       | Có                     |
| Đầu khách (`BuyerAgent`)      | Không vào (lời «Chủ nhà trước»)    | —                      | —        | —                      |

Căn cứ: Đầu chủ giữ chủ nhà của mình như hôm nay (một chủ một đầu chủ); Trưởng nhóm là người chia việc nên cần thấy hàng
chờ; chỉ Quản trị sàn chạm vào tài khoản của cả sàn vì gãy là cả sàn dừng. Đầu chủ nhận bàn giao căn thì được giao lại
cuộc trò chuyện ấy và đọc toàn bộ lịch sử, kể cả phần của người trước.

Trong sản phẩm, «Của tôi», «Chưa giao», «Tất cả» là chỗ của cột thứ hai (luật C-2, C-3: không số). Mẫu vẽ chúng thành
thẻ ngay trên danh sách vì phiên này không được sửa cột thứ hai.

## 5. Giao diện (lối A, hộp thư chung)

Mẫu chạy ở `/proto/zalo-inbox?loi=a&role=ListAgent|TeamLead|CompanyAdmin` trên máy dev (`noi=chua` cho lúc chưa nối,
`board=hidden` để chụp). Bảng chọn đầu trang đổi vai.

Cùng một cuộc trò chuyện, hai vai: Đầu chủ chỉ thấy cuộc được giao cho mình và «Đang giao: [Tên] D»; Trưởng nhóm thấy
ba chỗ và chọn người được giao.

![Đầu chủ và Trưởng nhóm, 1440 sáng](anh/chung-so-vai-1440-sang.png)

Số lạ nhắn tới: «Chưa giao», nút «Lưu thành liên hệ», cột phải «chưa gắn căn nào».

![Số lạ, 1440 sáng](anh/chung-so-la-1440-sang.png)

Tối, 1440: [chung-truong-nhom-1440-toi.png](anh/chung-truong-nhom-1440-toi.png).

Điện thoại, sáng và tối: danh sách, rồi bấm một chủ nhà thì cuộc trò chuyện chiếm màn giữa thanh trên và thanh đáy.

![Điện thoại, sáng và tối](anh/chung-360-sang-toi.png)

Chưa nối: Quản trị sàn thấy ba dòng lời thường rồi mới hiện mã; người khác chỉ thấy lời chờ Quản trị sàn nối.

![Chưa nối, hai vai](anh/chung-chua-noi-1440-sang.png)

Ảnh chủ nhà gửi qua Zalo: chọn căn (khi chủ có nhiều căn), bấm «Thêm vào ảnh của căn»; ảnh vào nhóm «Nội bộ» của căn ấy,
chưa ra trang khách.

![Ảnh chủ gửi, trước khi thêm, 1440 sáng](anh/anh-chu-gui-1440-sang.png)

Sau khi thêm, điện thoại tối: [anh-chu-gui-360-toi-da-them.png](anh/anh-chu-gui-360-toi-da-them.png). Thêm:
[1440 sáng đã thêm](anh/anh-chu-gui-1440-sang-da-them.png), [1440 tối](anh/anh-chu-gui-1440-toi.png),
[360 sáng](anh/anh-chu-gui-360-sang.png).

### Ba lối đã so (trước khi chủ kho chọn A)

Giữ lại để tra: A hộp thư riêng, B trong hồ sơ căn, C hộp thư nổi —
[1440 sáng](anh/so-sanh-1440-sang.png), [1440 tối](anh/so-sanh-1440-toi.png), [360 sáng](anh/so-sanh-360-sang.png),
[360 tối](anh/so-sanh-360-toi.png). Ảnh ấy chụp theo mô hình Zalo riêng từng người, trước lời «hộp thư chung». Khuyến
nghị kèm lối A: nút «Nhắn chủ nhà» ở phần Chủ nhà của hồ sơ căn mở thẳng cuộc trò chuyện ấy trong hộp thư.

### Khối

| Khối                         | Bậc       | Từ đâu                                                                                               | Ghi chú                                                     |
| ---------------------------- | --------- | ---------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| Bóng tin, dòng tin, cuộn tin | `reui`    | shadcn `bubble`, `message`, `message-scroller` (ReUI có ví dụ `c-message-3`, `c-message-scroller-2`) | Cài mới ở nhánh này; ghi chú nội bộ dùng biến thể `outline` |
| Ô soạn, hai chế độ           | trong kho | `input-group`, `tabs` (biến thể `line`)                                                              | Cách soạn theo `ai-chat-2`                                  |
| Danh sách, ba chỗ            | trong kho | `item`, `avatar`, `tabs`, ReUI `badge`                                                               | Bố cục theo khối Pro `app-shell-4`, chỉ lấy cột danh sách   |
| Giao người                   | trong kho | `select`                                                                                             |                                                             |
| Khung                        | trong kho | ReUI `frame`                                                                                         |                                                             |
| Ô mã quét                    | vẽ tay    | —                                                                                                    | Chỗ giữ cho ảnh mã thật do dịch vụ nối trả về               |

Ứng viên ReUI đã xem: [`app-shell-4`](https://reui.io/preview/base/app-shell-4),
[`ai-chat-2`](https://reui.io/preview/base/ai-chat-2), [`c-message-3`](https://reui.io/preview/base/components/c-message-3).
Khi thành màn thật: mỗi khối mới vào sổ nhận khối của kho, màn vào sổ màn, và mục «Hộp thư» trên dải.

## 6. Thực thể đề xuất (chưa sửa `ontology/`)

RESO 2.1 không có tài nguyên cho tin nhắn hay cuộc trò chuyện; gần nhất là `SocialMedia` (tài khoản mạng xã hội của một
`Contact`). Đề xuất:

| Thực thể                   | RESO hay của mình                   | Trường chính                                                                                                                                                        | Luật                                                             |
| -------------------------- | ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| `MessagingChannel`         | Của mình                            | `companyId`, loại (Zalo cá nhân, Zalo OA), tên hiện, trạng thái (đã nối, hết phiên, đã ngắt), người nối, lúc nối; chìa phiên để ngoài bảng                          | Mỗi sàn một kênh Zalo ở bản đầu; chỉ Quản trị sàn nối, ngắt      |
| Tài khoản Zalo của liên hệ | RESO `SocialMedia` (thêm loại Zalo) | `companyId`, `contactId`, mã người dùng Zalo                                                                                                                        |                                                                  |
| `Conversation`             | Của mình                            | `companyId`, `channelId`, `contactId` (trống khi số lạ), `assigneeMemberId` (trống khi chưa giao), trạng thái (Mở, Xong), lúc tin cuối                              | Ở lại sàn; mặc định giao cho người giữ căn của chủ nhà           |
| `ConversationEntry`        | Của mình                            | `companyId`, `conversationId`, loại (tin đến, tin đi, ghi chú nội bộ), `authorMemberId` (bắt buộc với tin đi và ghi chú), nội dung, thẻ căn, lúc, trạng thái chuyển | Tin đi có người bấm gửi (SP-3); ghi chú không có đường ra (SP-4) |

Thẻ căn có thể là một `ShareLink` như link gửi khách (hàng 16), để luật che và dấu «đã gửi» dùng chung.

Việc mới cho bảng quyền: xem cuộc trò chuyện (phạm vi: của mình, cả sàn), trả lời, ghi chú, giao lại, nối kênh.

Nhãn đề xuất (chưa thêm vào bảng nhãn): `Inbox` «Hộp thư», `Conversation` «Cuộc trò chuyện», `MessagingChannel` «Zalo
của sàn», `InternalNote` «Ghi chú nội bộ», `Assignee` «Người được giao», `Unassigned` «Chưa giao», `AttachUnit` «Kèm
căn». «Gửi» đã có. Dấu chuyển tin dùng «Đã chuyển» vì «Đã gửi» đã là nhãn của link gửi khách.

Mô-đun: một mô-đun riêng (tạm gọi `messaging`), phụ thuộc `contacts` và `identity`; cần dòng mới trong
`architecture/modules.yaml` và trang quyết định khi làm.

## 7. Mẫu bấm được

- Chạy: `next dev`, mở `/proto/zalo-inbox`. Bảng chọn đổi lối, vai và trạng thái nối.
- Bấm «Gửi» chỉ thêm tin vào trang; không tin nào rời máy. «Ghi chú nội bộ» đổi ô soạn sang ghi chú, nút thành «Lưu ghi
  chú». «Kèm căn» thêm thẻ căn vào ô soạn, bỏ được trước khi gửi. «Xong», «Mở lại», chọn người được giao đổi ngay trên
  trang.
- Bản dựng thật trả «không tìm thấy» cho địa chỉ này.
- Chưa làm: tự cuộn tới tin mới nhất khi mở trên điện thoại; ô tìm chưa lọc.

## 8. Câu hỏi còn mở

Mỗi lượt hỏi một câu, theo thứ tự:

1. ~~Lối giao diện~~: chủ kho chọn lối A.
2. ~~Ai đọc cuộc trò chuyện của người khác~~: chủ kho chọn hộp thư chung, quyền theo khuyến nghị (§4).
3. ~~Kênh của tài khoản chung~~: chủ kho chọn số Zalo của sàn, nối bằng quét mã (§3).
4. ~~Chữ ký người gửi cho chủ nhà thấy~~: chủ kho chọn không, tên chỉ nằm trong sổ của sàn.
5. ~~Ảnh chủ gửi qua Zalo~~: chủ kho chọn có, ảnh vào nhóm «Nội bộ» trước (§4, §5).
6. ~~Chỗ chạy dịch vụ giữ kết nối~~: chạy thử trên môi trường hiện nay; nhiều sàn thì máy chủ ở Việt Nam (§3).
7. Câu chữ của SP-3 (§1): chủ kho sửa khi hàng dựng thật tới.
