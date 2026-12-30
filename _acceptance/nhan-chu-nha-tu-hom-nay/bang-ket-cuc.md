# ZL-5: máy chủ trả gì, ngăn «Nhắn» nói gì

Lập ngày 25/12/2026 sau lượt soát đầu, vì năm lỗi soát thấy cùng một dạng: màn nói khác việc đã xảy ra. Mỗi dòng dưới đây có một ca ở
`tests/nhan-chu-nha-ngan.test.tsx`, trừ dòng ghi rõ «không có ca».

## Lúc mở ngăn, chưa đọc được gì

| Máy chủ trả | Câu trên màn | Ô viết | Nút |
|---|---|---|---|
| 200, gửi được | (không câu nào) | có | Gửi |
| 401 | Phiên đăng nhập đã hết hạn. Bạn đăng nhập lại, ứng dụng sẽ đưa bạn về đúng màn này. | không | Đóng |
| 403 | Bạn không còn quyền nhắn chủ nhà này. | không | Đóng |
| 404, căn đã sang người khác | Bạn không còn giữ căn của chủ nhà này. | không | Đóng |
| 409 `not-owner`, căn không còn chủ nào có số | Căn này chưa có chủ nhà nào để nhắn. | không | Đóng |
| 500, mất mạng | Chưa lấy được tin mới | không | Thử lại |

## Đang mở, đang viết

Chữ đang viết còn nguyên ở mọi dòng.

| Máy chủ trả | Câu trên màn | Ô viết | Nút |
|---|---|---|---|
| 401 | Phiên đăng nhập đã hết hạn. Chữ bạn viết còn ở đây: chép lại trước khi đăng nhập lại. | có | không |
| 403 | Bạn không còn quyền nhắn chủ nhà này. | có | không |
| 404 | Bạn không còn giữ căn của chủ nhà này. | có | không |
| 409 `not-owner`, còn chủ khác | [Tên] A không còn là chủ của căn này. Chọn người khác để nhắn. | chỉ để chép | thẻ tên từng người, chưa ai được chọn |
| 409 `not-owner` của người vừa chọn, còn chủ khác | Người vừa chọn không còn là chủ của căn này. Chọn người khác để nhắn. | chữ gõ cho người trước, chỉ để chép | thẻ tên từng người |
| 409 `no-number`: vẫn là chủ, vừa bị gỡ số | [Tên] A không còn số nào để nhắn. Chọn người khác để nhắn. | chỉ để chép | thẻ tên từng người |
| 409 `not-owner`, không còn ai | [Tên] A không còn là chủ của căn này. | chỉ để chép | không |
| 200, `lost` | Zalo của sàn mất kết nối từ 09:12, đang tự nối lại. | có | không |
| 200, `expired` | Zalo của sàn đã hết phiên. Nhờ Quản trị sàn [Tên] quét lại mã… | có | không |
| 500, mất mạng | Không câu nào về lúc này; bấm «Gửi» thì máy chủ trả lời | có | Gửi |

## Sau khi bấm «Gửi»

| Máy chủ trả | Tin đã lưu? | Câu trên màn | Ô viết | Nút |
|---|---|---|---|---|
| 200 | có | Ngăn đóng; dòng ghi «Đang gửi», «Đã nhắn…», «Chưa đi» hay «Chưa rõ…» theo kết cục | | |
| 200 mà không đọc được cuộc nữa | có | Ngăn đóng; dòng ghi «Đang gửi», rồi hỏi kết cục của việc | | |
| 500, mất mạng | chưa biết | Chưa rõ đã lưu chưa. Chữ bạn viết còn nguyên, bấm lại vẫn chỉ tính một lần. | có | Gửi, cùng mã lần gửi |
| 401 ngay lần đầu | không | Phiên đăng nhập đã hết hạn. Chữ bạn viết còn ở đây… | có | Gửi, tới lần đọc sau thì hết |
| 403 | không | Bạn không còn quyền nhắn chủ nhà này. | có | không |
| 404 (vừa mất vai Đầu chủ) | không | Bạn không còn giữ căn của chủ nhà này. Không có ca riêng: đọc lại sau khi bấm cho cùng câu với dòng 404 ở bảng trên. | có | không |
| 409 `unit-moved` | không | Ngăn đóng; lời báo «Tin chưa đi: bạn không còn giữ căn …» | | |
| 409 `not-owner` | không | Như dòng `not-owner` ở bảng trên | chỉ để chép | thẻ tên |
| 409 `number-changed`, `old-account`, `locked`, `never-wrote` | không | Lý do của Hộp thư, đọc lại sau khi bấm | chỉ để chép | không |
| 409 như trên mà lần đọc lại bị mất | không | Chưa gửi được lúc này. Chữ bạn viết còn nguyên. | có | Gửi |
| 409 `conflict` (mã lần gửi dùng cho tin khác) | không | Chưa lưu được. Chữ bạn viết còn nguyên, bạn thử lại. Không có ca. | có | Gửi, mã mới |
| 403, 409 tới khi ngăn đã đóng, hay đang ở chủ khác | không | Lời báo «Tin hỏi về căn S1.01-0901 chưa đi.», đúng một lần | ô của chủ đang mở giữ nguyên | |
| 400 | không | Không tới được từ màn: ô viết đã chặn chữ rỗng và quá 2.000 ký tự | | |

## Tin đã lưu, dòng không còn dấu, hay mang dấu của câu hỏi khác

Dấu biến khỏi dòng khi căn đổi người giữ, khi người nhận không còn là chủ, hay khi vừa ghi cuộc gọi. Khi ấy trang hỏi kết cục của việc.

| Kết cục | Căn còn của mình? | Lời báo, đúng một lần |
|---|---|---|
| Đã đi | còn | Không |
| Đã đi | không | Không; Hôm nay đọc lại |
| Chưa đi, `unit-moved` hay không kèm lý do | không | Tin chưa đi: bạn không còn giữ căn S1.01-0901. |
| Chưa đi, `unit-moved`, hay không kèm lý do mà người nhận thôi là chủ | còn | Tin chưa đi: căn S1.01-0901 đã đổi chủ nhà. |
| Chưa đi, lý do khác, hay không kèm lý do mà căn và chủ vẫn vậy | còn hay không | Tin hỏi về căn S1.01-0901 chưa đi. |
| Chưa rõ | còn hay không | Chưa rõ tin hỏi về căn S1.01-0901 đã đi chưa. Xem Zalo của sàn trên điện thoại trước khi gửi lại. |

Cửa việc nói «chưa đi» mà không kèm lý do ở hai ca: người bấm không còn giữ căn nào của chủ nhà ấy (073: điều Zalo nói về chủ nhà không
còn là của họ), và người nhận chưa từng nhắn cho sàn. Khi ấy trang tự hỏi căn này còn của mình không và người nhận còn là chủ không, rồi
mới chọn câu; không suy từ chỗ trống. Cửa căn không cho người này xem thì chỉ nói tin chưa đi, không nói
gì về căn hay chủ; phiên đã hết thì dặn thêm: «Tin hỏi về căn S1.01-0901 chưa đi. Phiên đăng nhập đã hết hạn. Bạn đăng nhập lại rồi gửi.»

Căn có hai chủ và dòng đang mang dấu của câu hỏi cho người kia thì dấu ấy ở nguyên, và lời báo vẫn ra đúng một lần theo bảng trên. Trừ
khi dòng đã nói đúng điều ấy: dấu «Chưa đi» với tin bị từ chối, dấu «Chưa rõ» với tin chưa rõ. Cửa việc trả 403 hay 404 thì không báo gì:
căn còn thì im, căn mất thì Hôm nay đọc lại (không có ca). Cửa việc trả 401 thì chưa báo gì và giữ mã việc: đăng nhập lại rồi thì lời
báo ra đúng một lần theo bảng trên.

## Còn lại

- Lần bấm chưa từng tới máy chủ, rồi người nhận thôi là chủ mà căn còn: không có việc nào để hỏi, nên dấu «Chưa rõ tin đã đi chưa» mất mà
  không có lời báo. Tin đã lưu thì trang hỏi được và báo theo bảng trên.
- Tải lại trang giữa lúc tin chưa đi: các mã việc mất theo trang, nên không có lời báo.
