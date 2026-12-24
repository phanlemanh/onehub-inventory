# Giao thức chung giữa sản phẩm và dịch vụ Zalo (bản 3.2)

Chủ của phần này: hàng ZL-2. Người dùng thứ nhất ngoài ZL-2: hàng ZL-4. Bản này mở rộng quyết định 0093, không thay nó.
Trạng thái: đã chốt giữa hai hàng để thiết kế; chưa có mã. Quyền mới của hai hàm đặc quyền còn chờ lời chủ kho ở Cổng Phạm vi của ZL-2.

## 1. Giữ nguyên từ ZL-1

Dịch vụ hỏi sản phẩm qua `POST /api/v1/messaging/service`, sản phẩm không gọi ngược lại. Sàn lấy từ dòng của kênh, không từ
lời dịch vụ. Chỉ bản đang thuê kênh, nói đúng `generation`, mới được nghe. Thời gian đi bằng tuổi (mili giây). Nhật ký không
có chữ, tên, số hay mã người dùng Zalo.

## 2. Việc dịch vụ nhận

| Việc (`kind`)  | Vào                         | Ra khi xong                                             | Ai dựng |
| -------------- | --------------------------- | ------------------------------------------------------- | ------- |
| `send-text`    | người nhận, chữ             | mã tin của Zalo                                         | ZL-2    |
| `find-user`    | một số điện thoại           | có hay không; mã người dùng, quan hệ bạn bè; tên và ảnh chỉ khi được hỏi (`card`) | ZL-2 |
| `read-profile` | một mã người dùng           | số điện thoại nếu Zalo cho thấy                         | ZL-2    |
| `ask-friend`   | người nhận, lời chào        | nay là đã mời, hay đã thành bạn                         | ZL-4    |

Mỗi việc nhắm đúng một người. Không có việc nào nhận danh sách, nhóm, giờ hẹn. `send-text` và `ask-friend` chỉ sinh ra từ một
lần bấm của một người (SP-3): dòng việc bắt buộc có người bấm. `read-profile` là việc duy nhất máy tự đặt; nó không gửi gì cho ai.

## 3. Hình dạng lời gọi

Thêm vào `src/modules/messaging/service-protocol.ts`. Mọi trường mới là tuỳ chọn (mục 6).

```ts
export type TaskKind = "send-text" | "find-user" | "read-profile" | "ask-friend";

/** Dịch vụ gửi lên. */
type ServiceRequest = /* như ZL-1 */ & {
  /** Sinh ngẫu nhiên mỗi lần tiến trình khởi động; khác `instance`, vốn sống qua lần chạy lại. */
  run?: string;
  /** Tài khoản đang nối của từng kênh, có ngay khi nối xong, không chờ tin đầu tiên. */
  accounts?: { channelId: string; generation: number; account: string }[];
  /** Việc bản này làm được. */
  can?: TaskKind[];
  /** Việc muốn nhận làm, chưa làm. */
  claims?: string[];
  results?: TaskResult[];
  messages?: InboundMessage[];
};

/** Sản phẩm trả về. */
type ServiceAnswer = /* như ZL-1 */ & {
  /** Sản phẩm này hiểu các trường mới. */
  accepts?: "tasks-1";
  offers?: TaskWork[];
  /** Được làm, đúng một lần, và chỉ trong `forMs` kể từ lúc dịch vụ gửi lời xin nhận. */
  granted?: { taskId: string; forMs: number }[];
  /** Kết quả và tin đã ghi xong: dịch vụ được quên. */
  settled?: string[];
  received?: string[];
  /** Có người đang ở màn cần dịch vụ: hỏi mỗi giây. */
  busy?: true;
};

type TaskWork = { taskId: string; channelId: string; generation: number; account: string } & (
  | { kind: "send-text"; to: string; text: string }
  | { kind: "find-user"; phone: string; card: boolean }
  | { kind: "read-profile"; user: string }
  | { kind: "ask-friend"; to: string; greeting: string }
);

type TaskResult = { taskId: string } & (
  | { outcome: "done"; kind: "send-text"; messageRef: string }
  | { outcome: "done"; kind: "find-user"; found: false }
  | { outcome: "done"; kind: "find-user"; found: true; user: string; name?: string; avatarUrl?: string;
      relation: "friend" | "asked" | "asked-us" | "none" | "unknown" }
  | { outcome: "done"; kind: "read-profile"; phone?: string }
  | { outcome: "done"; kind: "ask-friend"; now: "asked" | "friend" }
  | { outcome: "not-done"; why: "refused" | "offline" | "waited" | "wrong-account" | "not-allowed" | "unsupported"; code?: number }
  | { outcome: "unclear" }
);

type InboundMessage = {
  channelId: string; generation: number; account: string;
  messageRef: string; from: string; agoMs: number;
  body: { kind: "text"; text: string; cut?: true } | { kind: "photo" | "file" | "voice" | "sticker" | "other" };
};
```

- `account` là dấu băm của tài khoản Zalo đang nối. Mã người dùng Zalo được coi là chỉ đúng với một tài khoản: sàn đổi sang số
  khác thì mã cũ không dùng lại. Dịch vụ thấy `account` khác tài khoản đang nối thì trả `wrong-account`, không làm.
- Trần khi gửi: chữ một tin 2.000 ký tự, lời chào 150 ký tự (theo thư viện, chưa đối chứng).
- Khi nhận: chữ dài quá 10.000 ký tự thì dịch vụ cắt và đánh dấu `cut`; ký tự NUL bị bỏ. **Tin tới đi ở lời gọi riêng**, tối đa 20 tin và 200 KB,
  không đi cùng báo cáo kênh. Sản phẩm xét từng tin: tin sai khuôn được trả `received` và ghi thành «một tin không đọc được», không làm hỏng
  tin khác, kênh khác hay lần thuê.
- `phone` là mười chữ số bắt đầu bằng 0, như `readPhone` của mô-đun `contacts`.

## 4. Không gửi trùng

Thư viện tự đặt mã cho mỗi tin nên Zalo không giúp chống trùng. Luật là **làm nhiều nhất một lần**, chia ba nhịp:

1. Sản phẩm **mời** (`offers`), lặp lại tới khi có người nhận. Lời mời mất dọc đường thì không sao.
2. Dịch vụ **nhận** (`claims`) kèm `run`. Sản phẩm ghi `run` vào dòng việc rồi mới **cho làm** (`granted`). Cùng `run` xin lại thì
   cho lại; `run` khác thì không cho, và việc ấy thành «chưa rõ».
3. Dịch vụ làm đúng một lần rồi báo `results` tới khi thấy `settled`.

**Lời cho làm có hạn, tính từ lần cho đầu tiên.** Hạn là 20 giây. Câu trả lời mất dọc đường và dịch vụ xin lại thì `forMs` chỉ còn phần chưa dùng
của 20 giây ấy; hết hạn thì không cho lại nữa và việc thành «chưa rõ». Dịch vụ đếm từ lúc nó gửi lời xin nhận, bằng đồng hồ không lùi. Quá hạn mà chưa gọi Zalo thì
không gọi nữa, trả `not-done` (`offline`). Một lời gọi Zalo chờ tối đa 20 giây rồi thành «chưa rõ». Vì vậy chậm nhất 40 giây sau lần cho đầu tiên là không
còn lời gọi nào có thể đi ra, trong khi mốc đổi sang «chưa rõ» là 60 giây: màn đã nói «chưa rõ» thì không có tin nào đi thêm sau lưng người đọc.

**Mỗi kênh một việc.** Dịch vụ chỉ xin nhận việc kế khi việc đang cầm đã có `settled`; sản phẩm cũng chỉ cho một việc mỗi kênh, kiểm ở cơ sở
dữ liệu. Việc xếp sau vẫn là «đang gửi», chưa ai nhận, nên quá 60 giây thì là «chưa đi» chắc chắn (`waited`), không phải «chưa rõ». Việc người bấm đi trước
`read-profile`.

**Xét lại quyền đúng lúc cho làm.** Giữa lúc bấm và lúc cho làm, căn có thể đổi người giữ, chủ nhà có thể bị gỡ khỏi căn, người bấm có thể bị khoá. Sản phẩm
hỏi lại một câu có hay không: «người bấm còn được làm việc này với liên hệ này không». Không còn thì việc thành «chưa đi» (`not-allowed`).
Các lý do đã xét lúc bấm cũng được xét lại lúc này, bằng cùng một hàm: số của chủ nhà đã đổi thì «chưa đi» (`number-changed`), cuộc thuộc số Zalo
trước của sàn thì «chưa đi» (`wrong-account`). Tin đã được làm (tối đa 20 giây) thì không rút lại được.

| Chuyện xảy ra                                          | Việc thành                                                  |
| ------------------------------------------------------ | ----------------------------------------------------------- |
| Đặt việc lúc kênh chưa nối, mất kết nối, hết phiên     | «chưa đi» (`offline`) ngay, không chờ                       |
| 60 giây không ai nhận                                  | «chưa đi» (`offline` khi dịch vụ im, `waited` khi đang bận); không bao giờ được mời lại |
| Dịch vụ chết hay chạy lại sau khi được làm             | «chưa rõ»                                                   |
| Zalo trả lỗi máy chủ, câu trả lời không đọc được       | «chưa rõ»                                                   |
| Lệnh gửi tin nhận một mã số lỗi mà ta chưa biết nghĩa  | «chưa rõ»; mã số vào nhật ký                                |
| Được làm mà 60 giây không có kết quả                   | «chưa rõ»; kết quả tới muộn của đúng `run` ấy vẫn được nhận |
| Ngắt Zalo, đổi số khi việc còn chờ                     | «chưa đi»                                                   |
| Người bấm hai lần, trình duyệt gọi lại                 | cùng `requestId` do trình duyệt sinh thì ra cùng một việc   |

Không có nhánh nào tự làm lại. Muốn gửi lại thì người bấm lần nữa, và đó là một việc mới.

## 5. Báo lỗi

- `not-done` nghĩa là chắc chắn chưa có gì đi ra. `refused`: Zalo trả lời từ chối, kèm mã số; với lệnh gửi tin
  chỉ dùng cho mã đã biết chắc là không đi, hiện chưa có mã nào: thư viện báo mã sau khi Zalo đã nhận lời gọi và không nói nghĩa của mã. `offline`: chưa chạm tới Zalo.
- `unclear` nghĩa là lời gọi đã đi mà không có trả lời đọc được: hết giờ, đứt giữa chừng. Cấm đổi nó thành `not-done`.
- Chữ lỗi của thư viện không qua cửa và không vào nhật ký; chỉ mã số. Sản phẩm đổi mã thành lời thường ở một bảng chung.
- Hai việc liền nhau của một kênh cách nhau ít nhất 1 giây. Dịch vụ hỏi mỗi giây khi thấy `busy`:
  trong 60 giây sau việc hay tin gần nhất, và khi có người đang mở Hộp thư hay hộp «Xem trên Zalo». Lúc khác vẫn 5 giây.
- Trần số lần `find-user` và `ask-friend` mỗi ngày của cả sàn đếm ở `placeTask`, một chỗ cho cả hai hàng. Số trần do ZL-4 hỏi chủ kho;
  chưa có lời thì `find-user` dùng 100, không bao giờ là không giới hạn.
  Ngày tính theo giờ Việt Nam. Hai loại việc đếm riêng.
- **Việc nào tính vào trần:** việc đang chờ, việc đã được làm, việc «chưa rõ», và việc Zalo từ chối (`refused`). Việc «chưa đi» vì lý do
  khác thì trả lại lượt, vì chưa chạm tới Zalo. Bấm lại cùng `requestId` không tính thêm.
- **Hết lượt:** `placeTask` trả `{ placed: false, why: "day-full" }`, không ghi dòng việc nào. Lý do này chỉ có ở phía sản phẩm, dịch vụ
  không thấy, nên nó không nằm trong `TaskResult`. Đếm và ghi nằm trong cùng một lần khoá theo sàn: hai người bấm cùng lúc ở lượt cuối thì
  đúng một người được.

## 6. Hai bên cập nhật lệch nhau

Sản phẩm và dịch vụ được đặt lên ở hai lúc khác nhau, và cửa hiện nay từ chối trường lạ. Vì vậy: **sản phẩm lên trước**; dịch vụ
chỉ gửi trường mới sau khi thấy `accepts`; sản phẩm chỉ mời việc có trong `can`. Việc không có trong `can` thành `unsupported` ngay,
không treo. Thêm một loại việc về sau không cần đổi `accepts`.

## 7. Tin tới

- Tin tới là dịch vụ gọi sản phẩm ngay, không chờ nhịp hỏi. Dịch vụ giữ tin trong bộ nhớ tới khi thấy `received`; không ghi tin xuống đĩa.
- **Dịch vụ chết khi còn giữ tin thì tin ấy mất ở phía mình.** Bù bằng cách xin Zalo các tin gần đây mỗi khi nối lại. Zalo có trả đủ không là điều
  chưa kiểm. Vì vậy sau một lần đứt từ 60 giây trở lên, Hộp thư nói «Zalo của sàn mất kết nối từ … tới …, có thể thiếu tin» trong 24 giờ. Giờ mất và giờ nối
  lại là hai giờ sản phẩm đã giữ từ ZL-1, nên có cả khi dịch vụ bị tắt hẳn.
- Tin bù được lọc: bỏ tin của chính số sàn, tin gửi trước lần nối đầu tiên của tài khoản ấy, và tin của người chưa có cuộc mà gửi trước lần xoá dữ
  liệu cá nhân gần nhất của sàn. Luật cuối giữ cho người vừa được xoá không quay lại qua tin cũ; nó chỉ cần một mốc giờ, không cần giữ gì về người ấy.
- Thứ tự trong cuộc, «Chờ trả lời» và tự mở lại tính theo lúc tin **vào sản phẩm**; giờ hiện trên màn là giờ chủ nhà gửi.
- Trùng tin chặn ở cơ sở dữ liệu theo (kênh, `account`, `messageRef`).
- Tin của nhóm bị bỏ ngay trong dịch vụ. Tin gửi từ điện thoại giữ số sàn chưa đưa về ở bản này.

## 8. Chỗ dữ liệu nằm

- Một bảng việc `messaging_tasks`: sàn, kênh, loại, người bấm (trống chỉ với `read-profile`), `requestId`, trạng thái, `run`, đầu
  vào, kết quả. Tên, ảnh và lời chào hết hạn 2 phút sau khi việc kết thúc;
  số và mã người dùng của `find-user` hết hạn sau 15 phút, để `linkFound` còn dùng được. Kết cục và giờ thì ở lại. Kho không có lịch chạy nền: quá hạn là không lối đọc
  nào trả ra nữa, và bị xoá hẳn ở lần dịch vụ hay người dùng gọi kế tiếp. `send-text`
  không chép chữ vào đây: dòng việc trỏ tới tin trong cuộc trò chuyện.
- Nối số với người nằm ngay ở cuộc trò chuyện: mỗi cuộc là một người dùng Zalo trên một tài khoản đã nối (`account`), kèm liên hệ nếu đã
  nhận ra. Không có bảng nối riêng. ZL-2 không hỏi tên hay ảnh Zalo (`card: false`).
- **Đã gắn thì không tự chuyển.** Người Zalo đã gắn với liên hệ khác thì lần tra không kéo cuộc sang liên hệ mới. Một số nằm ở hai liên hệ thì không tự gắn, chờ
  người chọn.
- **Đổi số của liên hệ** (một số cũ bị bỏ): cuộc của liên hệ ấy đọc được nhưng khoá gửi và mời, tới khi một lần `find-user` bằng số mới ra đúng người ấy.
- **Xoá dữ liệu cá nhân của một liên hệ** xoá trong cùng một lần: mọi cuộc trò chuyện gắn với liên hệ ấy (tức cả mối nối), mọi tin và ghi chú trong đó, và mọi
  dòng việc nhắm tới số hay mã người dùng của họ, kể cả việc đang chờ. Việc đã cho làm thì kết quả về sau bị bỏ, không tạo lại cuộc. Liên hệ
  đã bị gộp thì theo cả chuỗi gộp. ZL-4 xoá bảng «đã mời» của mình ở cùng chỗ ấy.
- Trình duyệt gọi cửa của sản phẩm để đặt việc, rồi hỏi dòng việc ấy tới khi xong. Chỉ người bấm đọc được dòng việc của mình.

## 9. ZL-4 cắm vào đâu

| Cần                      | ZL-4 dùng                                                                                          |
| ------------------------ | -------------------------------------------------------------------------------------------------- |
| Tra số có Zalo           | `placeTask({ kind: "find-user", phone, card: true, requestId })` ở `messaging/server`, rồi `readTask(taskId)`. Có sẵn từ ZL-2 |
| Tên và ảnh chỉ hiện tại chỗ | Lấy từ kết quả của dòng việc; không chép đi đâu. Hết 2 phút là mất. Ảnh là địa chỉ https thuộc miền ảnh của Zalo, không thì bỏ trống |
| Lưu chủ nhà rồi mới mời  | `linkFound({ taskId, contactId })`: chỉ nhận dòng việc của chính người bấm, còn trong 15 phút, và liên hệ đang có đúng số ấy. Quá hạn thì tra lại |
| Đã là bạn, đã mời        | `relation` trong kết quả `find-user`                                                               |
| Mời kết bạn              | `placeTask({ kind: "ask-friend", contactId, greeting, requestId })`; máy chủ tự lấy mã người dùng từ cuộc đang gắn của tài khoản đang nối. ZL-4 thêm hàm `askFriend` ở `services/zalo/src/zalo-adapter.ts` và một dòng ở bảng việc của dịch vụ; mã 225, 222 đổi thành `now: "friend"` |
| Kết cục cho người khác đọc | `readOutcome(taskId)`: đang đi, xong, không đi, chưa rõ; giờ; `now`. Không kèm đầu vào, tên, ảnh. Cho người được xem số của liên hệ ấy |
| Hôm nay còn lượt không   | `dayHasRoom(kind)` ở `messaging/server`, `kind` là `"find-user"` hay `"ask-friend"`: trả còn hay hết, của sàn người gọi. Chỉ đọc: không đặt việc, không trừ lượt, không kèm con số. Đây là lời báo sớm cho màn; `placeTask` vẫn là chỗ chặn cuối |
| Sàn đã nối Zalo chưa     | `channelState()`: «đang nối», «mất kết nối từ …», «hết phiên», «không nối» (chưa nối hay đã ngắt). Hai trạng thái sau kèm tên Quản trị sàn để người dùng biết nhờ ai. Không kèm tên tài khoản, người nối, email, ảnh mã |
| Mở một cuộc trong Hộp thư | Địa chỉ theo mã liên hệ, không theo số hay tên. Liên hệ có nhiều cuộc thì mở cuộc mới nhất. Người không đọc được thì thấy như không có cuộc nào, không có câu nào nói cuộc ấy tồn tại. Cửa hỏi trước «có đọc được cuộc nào không» là của ZL-5, cùng nút «Mở Hộp thư» ở hồ sơ |
| Chỗ «Kết bạn» trong Hộp thư | ZL-4 dựng sau khi ZL-2 vào bản chính. Khối «người Zalo» chạy ở dáng không ảnh: chữ đầu tên và tên trong danh bạ |
| Dấu «đã mời» của sàn     | Bảng riêng của ZL-4 (ai mời, lúc nào, `account`), không nằm ở `messaging_tasks`                    |
| Cửa, quyền, màn          | Của ZL-4. Quyền xem số chủ nhà vẫn kiểm bằng `app.contact_phones` trước khi đặt việc               |

- ZL-4 không sửa `service-protocol.ts`, `service-http.ts`, `service-request.ts`; cần đổi thì nhắn ZL-2.
- Mỗi lần bấm một số. Cửa không nhận danh sách số.
- `find-user` thấy số thuộc một liên hệ của sàn thì gắn (hay mở) cuộc trò chuyện cho liên hệ ấy, nên tra ở màn của ZL-4 cũng làm Hộp thư
  nhận ra chủ nhà. Cuộc chưa có tin nào thì không hiện trong danh sách. Số tra trước khi lưu liên hệ thì gắn bằng `linkFound`.
- Bài canh `tests/zalo-khong-gui.test.ts` hiện cấm mọi tên ngoài danh sách. ZL-2 đổi nó thành «chỉ bảng việc được gọi hàm gửi»;
  ZL-4 thêm đúng tên `sendFriendRequest`.

## 10. Chưa kiểm với Zalo thật

Đọc từ mã thư viện `zca-js` 2.4.0, chưa đối chứng: mã người dùng có đổi theo tài khoản hay không; `read-profile` trả số trong
trường hợp nào; `find-user` trả gì khi số không có Zalo hay chặn tìm (mã 216 không bị coi là lỗi); xin lại tin cũ khi nối lại;
nhắn người chưa là bạn. Thiết kế chọn nhánh an toàn cho từng điều; lần thử với Zalo thật của ZL-2 trả lời cả năm.

## Đổi so với bản 3.1

- Chỉ ở phía sản phẩm, dịch vụ không đổi: `channelState()` tách «hết phiên» và kèm tên Quản trị sàn; địa chỉ mở cuộc theo mã liên hệ; chỗ «Kết bạn» trong Hộp thư (mục 9). ZL-4 xin ngày 24/12.

## Đổi so với bản 3

- Chỉ thêm ở phía sản phẩm, dịch vụ không đổi: `dayHasRoom`, lý do `day-full` của `placeTask`, và luật việc nào tính vào trần (mục 5, 9). ZL-4 xin ngày 24/12.

## Đổi so với bản 2

- Hạn cho làm tính từ lần cho đầu tiên; xét lại quyền đúng lúc cho làm (mục 4).
- Dịch vụ báo `account` ngay khi nối; tin tới đi riêng và xét từng tin; `card`, `busy`, `now`, ba lý do mới của `not-done` (mục 3, 5).
- Dòng báo đứt kết nối lấy từ giờ sản phẩm đã giữ; tin bù có luật lọc; thứ tự theo lúc vào sản phẩm (mục 7).
- Luật khi đã gắn liên hệ khác, khi một số ở hai liên hệ, khi đổi số; hạn 2 phút và 15 phút (mục 8).
- Nhận bảy điều của ZL-4: `channelState`, trả ngay khi mất kết nối, `linkFound`, `now`, miền ảnh, `readOutcome`, đổi số thì khoá (mục 9).

## Đổi so với bản 1

- Lời cho làm có hạn; mỗi kênh cầm một việc; xoá dữ liệu cá nhân gồm cuộc, mối nối, tin, ghi chú và việc.
- Bỏ bảng nối riêng `contact_messaging_accounts` và trường `fromName`.
