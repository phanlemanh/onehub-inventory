# Review findings: mot-lan-luu-mot-dong (round 1)

## Trong hợp đồng

Không có finding nào map vào AC.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Ontology mô tả leftVersion thiếu một trường hợp để trống: cuộc gọi ghi từ tin nhắn chủ nhà**
  Người dùng thấy gì: Người dùng không thấy gì khác. Người bảo trì đọc tài liệu có thể tưởng mọi cuộc gọi làm căn đổi đều giữ dấu phiên bản, trong khi cuộc ghi từ tin nhắn chủ nhà thì không.
  Căn cứ: Chỉ là câu chữ mô tả chưa đủ, không ảnh hưởng người dùng hay dữ liệu, sửa sau rất rẻ.
  file: `ontology/entities/OwnerCall.yaml`
  severity: low
  Đề xuất: known-limits

- **Lựa chọn kỹ thuật lớn và luật mới cho toàn kho không có trang wiki/decisions**
  Người dùng thấy gì: Người dùng không thấy gì khác. Người làm tiếp có thể gặp phép kiểm báo đỏ mà không tìm được trang nào giải thích vì sao có luật ấy.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu; lý do đã được ghi trong hồ sơ của hàng này và viết thêm một trang sau rất rẻ.
  file: `tests/mot-lan-luu/doors.yaml`
  severity: low
  Đề xuất: known-limits

- **A lost call that never reached the server lets the next call silently overwrite the same person's newer call from another device**
  Người dùng thấy gì: Nếu một lần lưu bị mất mạng, rồi cùng người ấy đổi giá căn từ máy khác, sau đó quay lại máy đầu lưu tiếp, thì giá mới hơn có thể bị ghi đè mà không báo căn đã đổi.
  Căn cứ: Hiếm gặp vì phải cùng một người dùng hai máy đúng lúc mất mạng; người ấy đã được nhắc xem Lịch sử và cả hai cuộc vẫn còn đó, giá sai ghi lại được.
  file: `src/modules/listings/listings-http.ts`
  severity: low
  Đề xuất: known-limits

- **Hình 5 (tuyên quét LỚP nhưng chỉ có điểm-case): phép E6 hứa thấy mọi nơi gọi mới, nhưng nơi gọi qua một hàm trung gian chỉ được dò cho đúng một hàm viết tay**
  Người dùng thấy gì: Người dùng hôm nay không bị gì. Về sau, nếu thêm một đường lưu mới đi vòng qua phần có sẵn, phép kiểm có thể không nhắc và đường ấy có thể ghi trùng khi người dùng bấm lại.
  Căn cứ: Chỉ là lưới phòng ngừa cho việc làm sau này, chưa gây mất hay trùng dữ liệu nào; siết thêm lúc nào cũng được.
  file: `tests/mot-lan-luu/doors-read.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình 3 (assert «chuỗi có mặt» trong khi lời hứa là QUAN HỆ): E7 chỉ đòi `was`/`is`/`row` dài hơn 5 ký tự, không đối chiếu với ca cũ, ca mới hay bảng hành vi**
  Người dùng thấy gì: Người dùng không thấy gì khác. Người duyệt không thể dựa riêng vào phép kiểm này để tin rằng bản kê các bài thử đã sửa là đúng và không bài nào bị làm yếu đi.
  Căn cứ: Ảnh hưởng tới độ tin của bản kê khi duyệt, không chạm người dùng hay dữ liệu, và bản kê vẫn đọc soát được bằng mắt.
  file: `_acceptance/mot-lan-luu-mot-dong/rang/old-cases.mjs`
  severity: medium
  Đề xuất: known-limits

## Chi tiết kỹ thuật của các mục trên

### 1. ontology/entities/OwnerCall.yaml:76 (low, source: conventions)

Mô tả của `leftVersion` nói giá trị chỉ vắng ở «a call that is only noted» và ở cuộc lưu trước hàng này. `saveChange` (src/modules/listings/listings-http.ts:609) chỉ ghi `leftVersion` khi `source === "Call"`, nên cuộc có source `ZaloMessage` làm căn đổi phiên bản vẫn để cột trống. Chú thích ở owner-calls.ts nói đúng; ontology, src/generated/ontology.ts, dòng chú thích của migration 089 và wiki/entities/owner-call.md (dòng 35) đều bỏ sót. `movedByOwnCalls` dựa đúng vào chỗ trống ấy để báo xung đột. Hướng bổ sung: sửa mô tả trong ontology, chạy `make gen`, sửa câu ở trang wiki; migration đã commit thì không sửa.

### 2. tests/mot-lan-luu/doors.yaml:1 (low, source: conventions)

AGENTS.md đòi «significant technical choice → new wiki/decisions/NNNN-title.md». Diff đưa vào ba lựa chọn vượt phạm vi một màn: (1) giao thức chống ghi trùng ở /api/v1 qua các header `Idempotency-Key`, `X-Ask-If-Recorded`, `X-Unheard-Calls`, lưu băm thay mã trần; (2) nới phép kiểm phiên bản khi mọi thay đổi ở giữa là cuộc gọi của chính người ấy (`movedByOwnCalls`); (3) mỗi câu `insert into` mới phải khai một dòng ở doors.yaml, thiếu thì doors.test.ts đỏ. Không có tệp mới trong wiki/decisions; wiki/, AGENTS.md và .claude/skills/ không nhắc doors.yaml. Lý do hiện chỉ nằm trong design.md và decisions.jsonl của hồ sơ.

### 3. src/modules/listings/listings-http.ts:276 (low, source: bugs)

Phép kiểm phiên bản được bỏ qua khi `listing.version - input.version <= unheard` và `movedByOwnCalls(...)` đúng. `movedByOwnCalls` (owner-call-once.ts:546) chỉ đếm cuộc gọi của cùng người giữa hai phiên bản, không kiểm đó có phải các cuộc trang đang chưa rõ; trang chỉ gửi số đếm (`unheard`, call-lost.ts:252).

Kịch bản, căn ở phiên bản V: trang 1 gửi cuộc A, mạng rớt trước khi tới máy chủ; cùng người ấy trên máy thứ hai lưu «Hạ giá» 2,7 tỷ (V+1); quay lại trang 1 chọn «Hạ giá» 2,9 tỷ, được bảo xem Lịch sử một lần rồi bấm lại với version V và `X-Unheard-Calls: 1`; máy chủ cho qua và thay 2,7 bằng 2,9, trả «đã lưu» chứ không trả xung đột. design.md (mục `left_version`) hứa điều ngược lại; luật `one-press-one-call` cũng giả định một cuộc ở giữa là cuộc bị mất câu trả lời. Các bài thử không phủ tổ hợp này. Tìm ra bằng đọc mã, chưa chạy tái hiện. Hướng sửa có thể: gửi mã của các lần bấm chưa rõ để máy chủ đối chiếu.

### 4. tests/mot-lan-luu/doors-read.ts:42 (medium, source: measurement)

Tầng gọi thứ hai chỉ được dò qua bảng viết tay `SAVES_FOR_OTHERS = { recordOwnerCall: "saveChange" }`. `doorsOf` gán câu INSERT cho `export function/const` gần nhất phía trên, nên INSERT trong hàm không export bị gán sai tên hoặc không có tên (`pressIn`, `claim`, `moveUnit`). Chạy `doorsOf` trong bộ nhớ với một tệp mới gọi `writeFloorPrice`, `recordPress` hay `openReply`: kết quả giống hệt bản gốc, bài vẫn xanh. Ca đỏ «a new caller» trong doors.test.ts chỉ thử `recordOwnerCall` và `saveChange`. `owner_floor_prices` đang khai `press-key` với lý do «written in the transaction of its call»; một nơi gọi mới không kèm mã sẽ làm lý do ấy sai mà phép đo vẫn xanh.

### 5. _acceptance/mot-lan-luu-mot-dong/rang/old-cases.mjs:129 (medium, source: measurement)

Phép kiểm thật chỉ là `[line.was, line.is, line.row].every((x) => typeof x === "string" && x.length > 5)`, không so `was` với base, `is` với bản hiện tại, hay `row` với bảng. Thử trên bản chép: trong tests/don-mot-kieu/call.test.tsx, ca «the call mode, the unit never left: the same call pressed again is kept once», đổi `toBe(1)` thành `toBeGreaterThan(0)`; `old-cases.mjs` vẫn in «34 changed, all listed: true» và đạt. Hai ngưỡng còn lại (số ca, số `expect`) chỉ đếm, không bắt được câu đòi bị làm yếu.

⚠ Cụm ngoài vùng phủ: 2/5 lỗi rơi vào file không bộ đo nào phủ (tests/mot-lan-luu/doors-read.ts, _acceptance/mot-lan-luu-mot-dong/rang/old-cases.mjs) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
