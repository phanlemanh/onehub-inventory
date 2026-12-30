# Thiết kế: một lần lưu, một dòng (cuộc gọi)

Đọc mã ở `main` `b07353580`, đối chiếu ZL-6 `8feb5f434`, ngày 29/12/2026. Chưa sửa mã sản phẩm.

## Cách chữa

Mỗi lần bấm «Lưu» mang một mã ngẫu nhiên. Gửi lại cùng nội dung thì giữ mã cũ; máy chủ gặp lại thì trả kết quả đã ghi, không ghi
thêm. Hộp thư Zalo đã làm như vậy từ migration 072.

| Phần | Việc |
| --- | --- |
| Migration 089 | thêm cột `request_key` cho phép trống vào `owner_calls`; chỉ mục duy nhất theo sàn và khoá ấy. Dòng cũ để trống. Không đổi quyền hay luật theo dòng |
| Ontology | `OwnerCall` thêm `requestKey`, không hiện ở màn nào; thêm luật `one-press-one-call` |
| Máy chủ | tệp mới `listings/owner-call-once.ts`: suy khoá, tìm cuộc đã ghi, tìm cuộc giống vừa ghi. `listings-http.ts` gọi nó |
| Cửa lưu | `save-door.ts`, `ui/http-save-door.ts`: mã lần bấm và dấu «hỏi nếu đã có» đi ở phần đầu của yêu cầu, không ở thân. Câu trả lời thêm: vừa ghi một cuộc như thế lúc mấy giờ |
| Trí nhớ của trang | `call-lost.ts` nhớ thêm mã, nội dung và giờ gửi của lần chưa có câu trả lời; vẫn chỉ trong bộ nhớ, vẫn mất khi đổi người hay đổi sàn |
| Màn | `call-mode.tsx`, `call-result.tsx`, `call-copy.ts` |
| Trao mã cho cửa lưu | tệp mới `ui/record-parts/call-press-key.ts`. Không sửa `listing-details-edit.tsx`, `use-listing-cell-edit.tsx`, `use-change.tsx` |

**Khoá khi nâng.** Migration 089 chỉ chạm `owner_calls`: thêm một cột, một điều kiện trên chính cột ấy và một chỉ mục. Không khoá ngoài mới,
không câu nào đọc hay sửa bảng khác trong cùng giao dịch, nên không thể chặn nhau với người đang lưu vì khoá hai bảng ngược thứ tự.
Người đang lưu cuộc gọi chỉ chờ tới khi 089 xong.

**Khoá lưu lại không phải mã trần.** Máy chủ băm mã cùng người, căn và toàn bộ nội dung. Dòng cuộc gọi không giữ giá hay chi tiết đã
trả lời, nên so từng phần với dòng cũ là không đủ. Băm thì nội dung khác thành khoá khác, tức một cuộc khác. Mã trần không được lưu.

**Mã đi ở phần đầu của yêu cầu.** Máy chủ bản trước từ chối trường lạ trong thân nhưng bỏ qua phần đầu lạ. Lùi bản thì trang đang mở
vẫn lưu được cuộc gọi, chỉ mất phần chống trùng.

**Vì sao không phải sửa đường lưu của Bảng hàng.** Trạng thái Gọi và ngăn kết quả đều được hỏi một câu ngay trước khi yêu cầu rời máy
(`WriteTurn.leaves` và phần trước `door.save`), và cửa lưu chạy tiếp trong cùng một nhịp, không việc nào chen vào giữa. Mã được trao ở
đúng lúc ấy, theo căn, và cửa lưu lấy ra dùng một lần. Các lần lưu của một căn đi lần lượt nên không lẫn mã. Câu trả lời «đã có cuộc như
thế» về bằng kết cục xung đột có sẵn, còn giờ của cuộc ấy ghi vào chính mã đã trao, nên không thêm kiểu kết cục nào. Đã đối chiếu ở
`db78ce412` (#460) và `d181b76b5` (#459): hai hàng ấy thêm một trường vào `WriteTurn`, không đổi điểm này.

**Gửi lại mà căn đã ở bản mới hơn bản được gửi.** Cửa lưu báo Bảng hàng là căn đã đổi, kèm căn hiện tại, còn cuộc gọi thì báo đã lưu. Nhờ
vậy Bảng hàng không coi thay đổi của người khác là của mình.

**Thứ tự ở máy chủ.** Khoá căn; tìm khoá lưu. Thấy: kiểm vai và người giữ căn, rồi trả «đã lưu» hoặc «đã ghi lúc …», không ghi gì.
Không thấy: đi đúng thứ tự hôm nay, không đổi bước nào; ngay trước khi ghi, có dấu hỏi thì tìm cuộc giống trong 10 phút. Cuộc giống là
cùng người, căn, kết quả, ghi chú, và ghi bằng lối gọi điện, không phải từ tin nhắn.

## Bảng quyết định của trang khi bấm «Lưu»

«Chưa rõ» là lần gửi mất câu trả lời hoặc đang gửi.

| # | Căn có lần chưa rõ? | Nội dung | Trang làm gì |
| --- | --- | --- | --- |
| 1 | không | | mã mới; kèm dấu hỏi nếu từ lúc tải, trang chưa thấy cuộc nào của căn được lưu |
| 2 | có, cuộc gọi còn mở, chưa quá 10 phút | như cũ, hoặc đổi rồi trả về | mã cũ, không dấu hỏi: một cuộc, không hỏi |
| 3 | có, đã rời rồi mở lại, đang gửi, hoặc quá 10 phút | như cũ | mã cũ, kèm dấu hỏi: đã ghi thì hỏi kèm giờ, chưa ghi thì ghi |
| 4 | có | đã đổi | bảo xem «Lịch sử», một lần; bấm nữa thì mã mới, không dấu hỏi |
| 5 | có, kết quả cũ không còn chọn được | | nói chưa rõ và bảo xem «Lịch sử» ngay khi mở lại hay khi trang đọc lại |

Người đồng ý «Ghi thêm cuộc này» thì gửi mã mới, không dấu hỏi. Mã được chọn lúc yêu cầu rời máy, sau khi lần gửi trước có kết cục, và
theo điều người bấm đã thấy lúc bấm. Nhờ dòng 3, một cuộc gọi thật sau đó không bao giờ bị coi là lần gửi lại mà không hỏi.

Gửi lại mã cũ mà máy chủ báo căn đã bị đổi thì chắc cuộc trước chưa được ghi, nên màn nói đúng lý do ấy (AC-7).

## Bổ sung khi viết mã, 29/12

Hai lượt soát độc lập trước khi chấm thấy vài chỗ chưa giữ đủ AC-2, AC-3, AC-4, AC-6, AC-8, AC-9. Đã sửa, mỗi chỗ có bài riêng:

- **Cuộc gọi giữ thêm phiên bản của căn sau nó** (`left_version`, cho phép trống, vẫn ở migration 089, vẫn chỉ chạm `owner_calls`).
  Trước đó, khi cuộc mất câu trả lời đã làm căn đổi (giữ giá, hạ giá, đặt cọc…), lần ghi sau bị báo «vừa đổi từ chỗ khác» dù chỉ có
  chính người ấy đổi. Nay trang nói kèm nó còn bao nhiêu cuộc chưa rõ; máy chủ cho ghi tiếp chỉ khi mọi lần đổi từ bản trang đang giữ
  là cuộc của chính người ấy và không nhiều hơn số đó. Có một lần đổi của người khác, hay một cuộc của chính mình từ máy khác mà
  trang chưa biết, thì báo như cũ, không ghi đè.
- **Kết quả mà căn chỉ nhận một lần** (đặt cọc, chủ đổi ý…): mở lại rồi ghi như cũ thì màn nói «Bạn vừa ghi «…» cho căn này lúc …»,
  không mời ghi thêm, vì cuộc thứ hai như thế không ghi được. Câu này là nửa đầu của câu hỏi đã duyệt; trình trên thẻ Cổng Bằng chứng.
- **Dấu hỏi có thêm một giá trị: chỉ hỏi về đúng lần bấm này.** Dùng ở dòng 3 khi trang đã báo lưu một cuộc giống thế trước đó, để cuộc
  chưa ghi thì ghi luôn, không hỏi về cuộc người gọi đã biết.
- **Quyền được kiểm trước khi tìm lần bấm cũ**, nên người không còn quyền ghi nhận cùng một câu từ chối dù cuộc cũ đã ghi hay chưa.
- **Giá lệch quá 20% đã được trả lời mà mất mạng thì bấm lại không hỏi giá nữa**, khi giá đang đứng vẫn là giá lúc bấm trước, kể cả khi
  căn đã đổi thứ khác (lời chủ kho 30/12, ghi ở hợp đồng). Trang đã đọc lại căn ở một giá khác, hay lần trước là máy chủ báo lỗi, thì
  hỏi giá như một lần ghi mới, ở cả trạng thái Gọi và ngăn kết quả; đồng ý thì vẫn là lần bấm cũ, một cuộc. Ở trạng thái Gọi, câu hỏi
  hiện thì câu «Chưa rõ cuộc gọi đã lưu chưa…» lui đi.
- **Ngăn kết quả nhận bản mới của căn sau lần bấm lại được báo đã lưu**, như Bảng hàng đã làm.
- **Migration 089 chờ khoá tối đa 5 giây**, chỉ trong giao dịch của nó; tệp nâng kế tiếp giữ giới hạn như cũ.

**Người đưa bản lên cần biết:** nếu lúc nâng có người dùng bảng cuộc gọi lâu hơn 5 giây, bước `migration` đỏ với dòng «lỗi khi áp
089_…» và dừng ở đó: 089 chưa đổi gì, các tệp trước nó đã xong, bản đang chạy vẫn dùng được; chạy lại đúng lệnh đưa bản lên là nó đi tiếp.

**Người lùi bản cần biết:** lùi máy chủ về trước hàng này khi có người còn mở trang mới thì trang ấy vẫn ghi được cuộc gọi, nhưng không còn
được bảo vệ khỏi ghi hai lần. Bấm lại sau khi mất câu trả lời, màn có thể nói «vừa đổi từ chỗ khác» cho một cuộc đã ghi, và một cuộc chỉ ghi
thì có thể thành hai. Người dùng tải lại trang và xem «Lịch sử» của căn trước khi ghi lại. Cuộc đã ghi không mất.

## Chỗ chồng với ZL-6

ZL-6 chuyển phần lưu căn sang hàm `saveChange` và thêm trường tuỳ chọn `source` cho `recordOwnerCall` (migration 085). Hàng này viết
mã trên `main` `b07353580`, không xếp chồng lên ZL-6. Trước khi chấm thì ghép `main` mới và bản ZL-6 đã đạt. Tới 12:00 ngày 30/12 mà ZL-6 chưa
đạt thì chấm thẳng trên `main` và vào trước. Bộ chạy migration áp theo tên tệp còn thiếu, nên 089 vào trước 085 vẫn được.

- **Mã là trường tuỳ chọn ở `recordOwnerCall`.** Không có mã thì ghi như hôm nay, cột `request_key` để trống. Cuộc gọi ghi từ gợi ý
  trả lời đã tự chống ghi hai lần theo gợi ý, nên không gửi mã và không phải đổi. Mã nằm ở phần đầu của yêu cầu, nên lối ấy cũng không
  nhận nhầm.
- **Hai lối dùng chung một câu tạo dòng.** Vì vậy phép đo E6 khai theo nơi gọi, không chỉ theo câu tạo dòng.
- **Bỏ qua cuộc ghi từ tin nhắn** khi tìm cuộc giống: chỉ thêm được khi cột nguồn đã có. ZL-6 chưa vào thì chưa có cuộc nào như vậy.
- Phần chèn vào chỗ lưu căn chỉ vài dòng vì luật nằm ở tệp mới. Không tệp nào của hàng này nằm trong phần đọc tin mà ZL-6 đã đo và khoá.

## Khi hàng khác vào trước hay vào sau

Soát ngày 29/12, có ghép thử với «Quay lại giữ bộ lọc» (BL-1) và #460:

- **Không phép đo nào đếm trên cả kho.** Số ghi cứng là số của chính bài. Phép đọc các chỗ tạo dòng chỉ có ngưỡng «nhiều hơn».
- **Phép E6 đỏ có chủ ý khi hàng khác thêm, bỏ hay đổi tên một chỗ tạo dòng.** Hàng ấy khai một dòng ở `tests/mot-lan-luu/doors.yaml`.
- **Phép E7 so với một điểm gốc cố định.** Ghép `main` mới thì dời điểm gốc ở `rang/old-cases.mjs` tới bản `main` vừa ghép. Sau khi hàng này
  vào `main`, hàng khác đổi bài cuộc gọi thì chạy lại phần so này sẽ đỏ; đó không phải lỗi sản phẩm.
- **BL-1 vào trước:** chỉ xung đột ở `tests/don-mot-kieu/call-memory.test.tsx`. Ở bốn ca mà Bảng hàng giữ nguyên lưới, người gọi được hỏi rồi ghi
  được, thay cho câu bảo nạp lại trang ở ngăn kết quả. Một ca phá trong hồ sơ BL-1 hết bài để cắn; bài của hàng này giữ đúng điều đó.

**Bài trình duyệt cũ có ghi cuộc gọi, chạy ngày 29/12:** 91 xanh, 48 tự bỏ qua, 1 đỏ (`nhan-can-doi-nguoi-giu`, `nut-theo-vai`, khổ 1440). Ca đỏ hỏng ở
bước mở trang đăng nhập, đúng lúc một commit đang cất tạm tệp trên cùng cây. Chạy lại trên cây đứng yên: khổ 1440 xanh 1/1, khổ 360 xanh 2/2.

<!-- <<<UX-SPEC-TEMPLATE -->
## Đặc tả UX

### 1. Luồng

Đầu chủ gọi chủ nhà → chọn kết quả, ghi chú → «Lưu» → mất câu trả lời → đọc câu dưới các lựa chọn → «Lưu» lại → «Đã lưu». Không thêm bước.

### 2. Kiểm kê màn

| Màn | Đổi |
| --- | --- |
| Hồ sơ căn, trạng thái Gọi | câu khi mất câu trả lời; câu hỏi khi đã có một cuộc như thế |
| Ngăn kết quả cuộc gọi (hồ sơ căn, Hôm nay) | như trên |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->
| Trạng thái | Chữ |
| --- | --- |
| Mất câu trả lời, nội dung còn nguyên (Hỏi-2, lối khuyên) | «Chưa rõ cuộc gọi đã lưu chưa vì mất kết nối mạng. Bấm «Lưu» lại là được, không bị ghi thành hai cuộc.» Máy chủ lỗi: «… vì máy chủ báo lỗi. …». Câu gọi đúng tên nút của khối: «Lưu» ở ngăn kết quả, «Lưu cuộc gọi» ở trạng thái Gọi |
| Mất câu trả lời, đã đổi nội dung, hay kết quả cũ không còn chọn được | câu hôm nay: «Chưa rõ cuộc gọi đã lưu chưa vì … Xem «Lịch sử» của căn trước khi ghi lại.» |
| Mất mạng từ trước lần gửi đầu | câu hôm nay: «Chưa lưu — mất kết nối mạng. …» |
| Vừa ghi một cuộc như thế (Hỏi-1, lối khuyên) | «Bạn vừa ghi «Không nghe máy» cho căn này lúc 14:05. Ghi thêm một cuộc nữa?» Nút: «Ghi thêm cuộc này», «Thôi» |
| Gửi lại mà máy chủ đã có | câu đã lưu của hôm nay |
<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

Câu hỏi đứng đúng chỗ và đúng cách bày nút mà mỗi khối đang dùng cho câu hỏi giá lệch quá 20%. «Thôi» vẫn rời cuộc gọi như hôm nay, và vẫn hỏi «Bỏ thay đổi?» khi đã gõ chữ hay số. Hai câu hỏi cùng cần thì hỏi giá trước. Lần chạm thứ
hai của cú bấm đôi không trả lời câu hỏi. Đọc được bằng trình đọc màn hình như câu lỗi hôm nay.

### 5. Xuất xứ component

Không khối mới. Câu lỗi, chỗ hỏi và nút đều có sẵn ở hai khối.

### 6. Khuôn IA đã chọn + căn cứ

Giữ khuôn hồ sơ căn (`design/patterns/ho-so-can.md`) và ngăn kết quả; không màn nào đổi bố cục.

### 7. Thẻ việc

| Trường | Giá trị |
| --- | --- |
| Ai dùng | Đầu chủ đang giữ căn |
| Việc chính | Ghi kết quả một cuộc gọi, kể cả khi mạng chập chờn, và tin rằng Lịch sử đúng với số cuộc đã gọi |
| Tần suất | mỗi ngày nhiều lần |
| Số bản ghi | một |
| Thiết bị | cả hai |
<!-- UX-SPEC-TEMPLATE>>> -->

## Phép đo dễ xanh giả

- Bài chặn yêu cầu trước khi tới máy chủ thì gửi lại luôn ra một dòng. Phải để máy chủ thật ghi xong rồi mới cắt câu trả lời.
- Bài chỉ đọc câu trên màn thì không thấy dòng thứ hai. Phải đếm dòng trong bảng.
- Số kết quả lấy từ luật lúc chạy: ZL-6 thêm một kết quả chỉ ghi từ tin nhắn.
