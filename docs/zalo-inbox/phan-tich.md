# Hộp thư Zalo — phân tích và mẫu

Phiên thảo luận ngày 2026-12-08, ngoài đợt macbook. Trang này là phân tích của máy; lời chủ kho đã gõ nằm riêng ở
[quyet-dinh.md](quyet-dinh.md). Chưa có hàng lộ trình, chưa sửa mô hình nghiệp vụ hay bảng nhãn.

## 1. Bài toán

Thành viên của sàn nối tài khoản Zalo **của chính mình** bằng quét mã, rồi nhắn và trả lời chủ nhà ngay trong Inventory,
để sàn giữ được mạch trao đổi với chủ nhà (quyết định [0066](../../wiki/decisions/0066-viet-lai-sp-3.md)). Hôm nay giá,
ảnh và lời hẹn của chủ trôi trong Zalo riêng của từng người; người nhận bàn giao căn không đọc lại được.

Hai lời chủ kho đã gõ trong phiên này định hình phần còn lại:

- Làm trước cho cuộc trò chuyện **với chủ nhà**; phía khách để sau.
- Đầu chủ nghỉ việc thì cuộc trò chuyện với chủ nhà **ở lại sàn**.

### Luật giữ

- **SP-3 Người luôn là người bấm gửi.** Mỗi tin đi khi một người bấm «Gửi» (hay Enter trong ô soạn). Không hẹn giờ, không
  gửi nhóm, không trả lời tự động. Mẫu ghi câu ấy ngay dưới ô soạn. Gửi hàng loạt: luật chưa nói; máy khuyên không có
  trong bản đầu (xem §7).
- **SP-4 Phần nội bộ không ra trang khách.** «Kèm căn» chỉ dựng thẻ từ phần gửi được của căn (mã căn, diện tích, giá
  chào, link); giá chốt, ghi chú nội bộ, số chủ không có trường để đi. Với tin gửi chủ nhà, luật này áp như với khách.
- **SP-1 cách ly sàn.** Cuộc trò chuyện và tin là dữ liệu của sàn, có `companyId`, đi qua cửa chung.

## 2. Ai dùng, ở đâu

| Vai                       | Việc                                                                                     |
| ------------------------- | ---------------------------------------------------------------------------------------- |
| Đầu chủ (`ListAgent`)     | Nối Zalo của mình; nhắn, trả lời chủ nhà của căn mình giữ; kèm thẻ căn; đọc tin chủ gửi. |
| Người nhận bàn giao căn   | Đọc lại cuộc trò chuyện cũ với chủ nhà của căn vừa nhận (lời «Ở lại sàn»).               |
| Trưởng nhóm, Quản trị sàn | Câu hỏi còn mở: có đọc được cuộc trò chuyện của người khác không (§7).                   |
| Đầu khách (`BuyerAgent`)  | Ngoài bản đầu (lời «Chủ nhà trước»).                                                     |

Chỗ nối với phần đã có:

- **Hồ sơ căn**, phần 9 «Chủ nhà» (khe `record-owner`, hàng 13 đang làm số chủ nhà): lối vào cuộc trò chuyện với chủ
  của căn.
- **Liên hệ**: mỗi cuộc trò chuyện gắn với một liên hệ của sàn. Màn Liên hệ đã cắt khỏi bản đầu, nên hộp thư không dựa
  vào màn ấy, chỉ dựa vào dữ liệu liên hệ.
- **Gửi link cho khách** (hàng 16, PR #238) và «Kèm căn»: thẻ căn gửi chủ nhà có thể là một `ShareLink` như link gửi
  khách, để «Đã gửi» và luật che dùng chung một chỗ.

## 3. Lối kỹ thuật nối Zalo cá nhân

Nêu một lần. Rủi ro của kênh không chính thức chủ kho đã ghi nhận ngày 06/12 và chốt là không cản phát triển.

| Lối                                                       | Làm được                                                                                                 | Giới hạn                                                                                                                                                                    | Hợp ý chủ kho   |
| --------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- |
| 1. Zalo OA (tài khoản chính thức của sàn), API chính thức | Nhắn và nhận tin với người đã quan tâm OA; có webhook                                                    | Là tài khoản của **sàn**, không phải của người; chủ nhà phải quan tâm OA; nhắn chủ động bị giới hạn theo khung thời gian và gói trả phí (cần kiểm lại điều khoản hiện hành) | Không           |
| 2. ZNS (tin thông báo theo số)                            | Gửi tin mẫu đã duyệt tới số điện thoại                                                                   | Chỉ tin giao dịch theo mẫu, trả phí từng tin, không phải trò chuyện                                                                                                         | Không           |
| 3. Zalo cá nhân qua giao thức của Zalo Web (quét mã)      | Nhắn, nhận tin chữ và ảnh bằng chính tài khoản của người; đây là cách sản phẩm mẫu chủ kho khảo sát dùng | Không chính thức: Zalo có thể hạn chế tài khoản; giao thức đổi là gãy; phải giữ một phiên đăng nhập sống cho mỗi người                                                      | Có              |
| 4. Điều khiển ứng dụng Zalo trên một thiết bị             | Như lối 3                                                                                                | Mỗi người một thiết bị hay máy ảo; nặng, dễ gãy hơn lối 3                                                                                                                   | Có, nhưng đắt   |
| 5. «Mở Zalo» (đã có trong 0065, KN-6)                     | Mở cuộc trò chuyện trong ứng dụng Zalo của người                                                         | Không lưu gì cho sàn                                                                                                                                                        | Chỉ làm lối lùi |

**Máy khuyên lối 3, lùi về lối 5 khi phiên gãy.** Hai hệ quả kỹ thuật cần biết sớm:

- **Cần một tiến trình chạy liên tục.** Lối 3 giữ một kết nối sống cho mỗi người đã nối để nhận tin đến. Inventory chạy
  trên Vercel và Supabase; hàm của Vercel không giữ kết nối lâu. Phải có một dịch vụ nhỏ chạy liên tục ở chỗ khác (một
  máy chủ nhỏ hay dịch vụ chạy nền), ghi tin vào cơ sở dữ liệu của sàn qua `/api/v1`. Đây là hạ tầng mới, nằm ngoài
  quyền hạ tầng thường trực hôm nay.
- **Chìa phiên là bí mật của từng người.** Mã hoá theo người, không ghi vào nhật ký, xoá khi người ngắt hay rời sàn.

## 4. Lối giao diện

Ba lối, cùng dữ liệu mẫu, trên App Shell thật. Ảnh chụp ở 1440 và 360, sáng và tối. Mẫu chạy ở
`/proto/zalo-inbox?loi=a|b|c` trên máy dev (`noi=chua` cho lúc chưa nối, `board=hidden` để chụp).

| Lối                     | Là gì                                                                                                                                | Được                                                                                               | Mất                                                                                             |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| **A · Hộp thư riêng**   | Một mục «Hộp thư» trên dải: danh sách cuộc trò chuyện, cuộc đang mở, cột «Căn của chủ này». Điện thoại: danh sách → cuộc trò chuyện. | Một chỗ thấy tin chưa đọc; một chủ nhiều căn là một cuộc trò chuyện; giống Zalo người dùng đã quen | Thêm một mục dải; rời Bảng hàng khi nhắn                                                        |
| **B · Trong hồ sơ căn** | Phần «Chủ nhà» của hồ sơ căn mang cuộc trò chuyện với chủ của căn ấy.                                                                | Nhắn ngay cạnh giá, trạng thái căn; không thêm màn                                                 | Không chỗ nào báo tin đến; chủ nhiều căn thấy lặp ở mỗi hồ sơ; phần 9 nằm cuối hồ sơ, phải cuộn |
| **C · Hộp thư nổi**     | Một nút «Hộp thư» ở góc mọi màn, mở khung nổi: danh sách rồi cuộc trò chuyện.                                                        | Nhắn mà không rời màn đang làm                                                                     | Khung che lưới; nút nổi đè thanh đáy điện thoại; khung nhỏ khó đọc lịch sử dài                  |

So cạnh nhau, cùng khổ, cùng chế độ màu:

![So ba lối ở 1440, sáng](anh/so-sanh-1440-sang.png)
![So ba lối ở 1440, tối](anh/so-sanh-1440-toi.png)
![So ba lối ở 360, sáng](anh/so-sanh-360-sang.png)
![So ba lối ở 360, tối](anh/so-sanh-360-toi.png)

Hành vi trên điện thoại của lối A, hai khung: [danh sách](anh/loi-a-360-sang.png) →
[bấm một chủ nhà](anh/loi-a-360-sang-mo-chuyen.png).

**Chủ kho chọn lối A** ([quyet-dinh.md](quyet-dinh.md)). Nút «Nhắn chủ nhà» trong hồ sơ căn dưới đây là khuyến nghị
kèm theo, chủ kho chưa nói riêng về nó.

**Máy khuyên lối A, kèm một nút «Nhắn chủ nhà» ở phần Chủ nhà của hồ sơ căn mở thẳng cuộc trò chuyện ấy trong hộp thư.**
Căn cứ: tin chủ gửi đến cần một chỗ báo chưa đọc (B không có); cuộc trò chuyện theo người, không theo căn (một chủ nhiều
căn); lời «Ở lại sàn» làm cuộc trò chuyện là thứ của sàn, đáng một chỗ riêng như Bảng hàng và Đã gửi. Mục dải mới hợp
luật C-1 vì là màn làm việc.

Chưa nối thì lối nào cũng hiện thẻ «Nối Zalo của bạn» với ba dòng lời thường (lưu gì, rời sàn thì sao, rủi ro tài khoản)
trước khi hiện mã.

### Khối

| Khối                         | Bậc       | Từ đâu                                                                                               | Ghi chú                                                             |
| ---------------------------- | --------- | ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| Bóng tin, dòng tin, cuộn tin | `reui`    | shadcn `bubble`, `message`, `message-scroller` (ReUI có ví dụ `c-message-3`, `c-message-scroller-2`) | Cài mới ở nhánh này                                                 |
| Ô soạn                       | trong kho | `input-group`                                                                                        | Cách soạn theo `ai-chat-2`                                          |
| Danh sách cuộc trò chuyện    | trong kho | `item`, `avatar`, ReUI `badge`                                                                       | Bố cục theo khối Pro `app-shell-4` (hộp thư), chỉ lấy cột danh sách |
| Khung                        | trong kho | ReUI `frame`                                                                                         |                                                                     |
| Ô mã quét                    | vẽ tay    | —                                                                                                    | Chỗ giữ cho mã thật; khi làm thật dùng ảnh mã do dịch vụ nối trả về |

Ứng viên ReUI đã xem: [`app-shell-4`](https://reui.io/preview/base/app-shell-4) (hộp thư thư điện tử),
[`ai-chat-2`](https://reui.io/preview/base/ai-chat-2) (ngăn chat neo cạnh trang),
[`c-message-3`](https://reui.io/preview/base/components/c-message-3) (tên người gửi, trạng thái đã xem).

## 5. Thực thể đề xuất (chưa sửa `ontology/`)

RESO 2.1 không có tài nguyên cho tin nhắn hay cuộc trò chuyện; gần nhất là `SocialMedia` (tài khoản mạng xã hội của một
`Contact` hay `Member`). Đề xuất:

| Thực thể                   | RESO hay của mình                   | Trường chính                                                                                                               | Luật                                                                    |
| -------------------------- | ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `ZaloConnection`           | Của mình                            | `companyId`, `memberId`, trạng thái (đã nối, hết phiên, đã ngắt), lúc nối, lúc ngắt; chìa phiên mã hoá để ngoài bảng       | Một người một kết nối; ngắt khi rời sàn                                 |
| Tài khoản Zalo của liên hệ | RESO `SocialMedia` (thêm loại Zalo) | `companyId`, `contactId`, mã người dùng Zalo                                                                               | Chỉ của liên hệ đã có trong sàn                                         |
| `Conversation`             | Của mình                            | `companyId`, `contactId` (bắt buộc), `connectionId`, mã cuộc trò chuyện bên Zalo                                           | Chỉ lưu cuộc trò chuyện gắn với một liên hệ; ở lại sàn khi người rời đi |
| `ConversationMessage`      | Của mình                            | `companyId`, `conversationId`, chiều (đến, đi), `sentByMemberId` (bắt buộc với tin đi), nội dung, thẻ căn, lúc, trạng thái | Tin đi phải có người bấm gửi (SP-3); thẻ căn dựng từ luật che (SP-4)    |

Nhãn đề xuất cho bảng nhãn (chưa thêm): `Inbox` «Hộp thư», `Conversation` «Cuộc trò chuyện», `ZaloConnection` «Nối
Zalo», `AttachUnit` «Kèm căn». «Gửi» đã có.

Mô-đun: một mô-đun riêng trong Inventory (tạm gọi `messaging`), phụ thuộc `contacts` và `identity`; cần dòng mới trong
`architecture/modules.yaml` và trang quyết định khi làm.

## 6. Mẫu bấm được

- Chạy: `next dev`, mở `/proto/zalo-inbox`. Bảng chọn ở đầu trang đổi lối và trạng thái nối.
- Bấm «Gửi» chỉ thêm tin vào trang; không tin nào rời máy. «Kèm căn» thêm thẻ căn vào ô soạn, bỏ được trước khi gửi.
- Lối B mở hồ sơ căn thật của Bảng hàng mẫu (`&record=<id>`); phần «Chủ nhà» là bản đứng thay, không đụng mã của hàng 13.
- Bản dựng thật trả «không tìm thấy» cho địa chỉ này.

## 7. Câu hỏi còn mở

Mỗi lượt hỏi một câu, theo thứ tự:

1. ~~Lối giao diện~~ — chủ kho chọn lối A.
2. Ai được đọc cuộc trò chuyện của người khác: chỉ người giữ căn hiện tại, hay cả Trưởng nhóm và Quản trị sàn?
3. Chủ nhà chưa có trong sàn nhắn tới: bỏ qua, hay hiện để người bấm «Lưu thành liên hệ»?
4. Gửi hàng loạt: máy khuyên không có trong bản đầu (luật không nói; mỗi tin một người một lần bấm).
5. Ảnh chủ gửi qua Zalo: kéo vào phần Hình ảnh của hồ sơ căn (hàng 15) bằng một lần bấm?
6. Chỗ chạy dịch vụ giữ kết nối Zalo (§3): hạ tầng mới, cần chủ kho chọn nơi và chi phí.
