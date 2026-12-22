# Review findings: noi-zalo-cua-san (round 1)

## Trong hợp đồng

Không có finding nào.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Nút và hộp hỏi lại viết cứng «Ngắt», trong khi từ điển đã có nhãn «Ngắt kết nối» cho đúng thao tác ấy**
  Người dùng thấy gì: Một thao tác đang có hai tên: nút ghi «Ngắt» còn từ điển ghi «Ngắt kết nối», và đổi tên trong từ điển sẽ không đổi chữ trên màn.
  Căn cứ: Người dùng vẫn hiểu và làm được, không mất hay lộ dữ liệu, chữ trên màn đúng như đã duyệt, sửa sau rẻ.
  file: `src/modules/messaging/ui/copy.ts:39`
  severity: low
  Đề xuất: known-limits

- **Zalo library errors while reading a message are swallowed: messages are lost with no trace and the screen still says it is receiving**
  Người dùng thấy gì: Nếu Zalo đổi cách gửi dữ liệu, tin tới có thể không được ghi nhận trong khi màn vẫn báo đang nhận tin, và người vận hành không có dấu vết nào để biết.
  Căn cứ: Ở hàng này sản phẩm chưa lưu nội dung tin nên chỉ sai mốc giờ và không lộ dữ liệu, nhưng người dùng không tự biết được, nên cần ghi rõ và xem lại trước khi làm hộp thư.
  file: `services/zalo/src/zalo-adapter.ts:63`
  severity: medium
  Đề xuất: known-limits

- **E12's «no new scan before the reconnection» check can never fail on a real trial, because the recorder never writes `code-created`**
  Người dùng thấy gì: Lần thử với Zalo thật không tự chứng minh được rằng dịch vụ nối lại mà không phải quét mã; nếu phải quét lại, kết quả vẫn có thể báo đạt.
  Căn cứ: Người dùng không gặp lỗi trực tiếp và chủ kho quan sát được trong lúc thử, nhưng một lời hứa của lần thử thật đang không được máy đo, nên người ký cần biết; sửa rẻ.
  file: `_acceptance/noi-zalo-cua-san/rang/doc-thu-that.mjs:47`
  severity: medium
  Đề xuất: known-limits

- **Every failure to get a code or log in after a scan is swallowed and logged as an ordinary end of a scan**
  Người dùng thấy gì: Khi nối Zalo không thành, người vận hành không phân biệt được là do mạng, do Zalo từ chối hay chỉ vì không ai quét mã.
  Căn cứ: Người dùng vẫn thấy chưa nối được và thử lại được, không mất hay lộ dữ liệu; chỉ việc tìm nguyên nhân khó hơn.
  file: `services/zalo/src/channel-runner.ts:361`
  severity: low
  Đề xuất: known-limits

- **The settings page swallows a failed channel read without logging it**
  Người dùng thấy gì: Nếu trang Zalo của sàn báo lỗi ngay khi mở, người vận hành không tìm thấy dòng nào ghi lại nguyên nhân.
  Căn cứ: Người dùng vẫn thấy trang báo lỗi và tải lại được, không mất hay lộ dữ liệu, sửa sau rẻ.
  file: `src/app/(app)/settings/zalo/page.tsx:36`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (âm-tính-một-mình): phép tìm tên người giữ số trong tệp không bao giờ đỏ được, vì tệp đọc bằng latin1 còn chuỗi tìm có chữ «ê»**
  Người dùng thấy gì: Lời hứa rằng tên người giữ số Zalo không bị ghi ra tệp chưa được kiểm thật: nếu tên bị ghi ra, bài kiểm vẫn báo đạt.
  Căn cứ: Đây là vế về dữ liệu cá nhân đang không được đo, chưa thấy bằng chứng bị lộ, sửa rẻ, nên người ký cần cân nhắc kỹ trước khi chấp nhận.
  file: `tests/e2e-db/zalo-san.ts:299`
  severity: high
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay, không round-trip từ writer): luật «không quét mã lại giữa lúc dừng và lúc nối lại» của E12 tìm một dòng mà bên ghi không bao giờ ghi**
  Người dùng thấy gì: Kết quả lần thử với Zalo thật có thể báo đạt kể cả khi phải quét mã lại sau khi dịch vụ khởi động lại.
  Căn cứ: Người dùng không gặp lỗi trực tiếp và không lộ dữ liệu, nhưng lời hứa tự nối lại trên Zalo thật đang không được máy đo, nên người ký cần biết; sửa rẻ.
  file: `_acceptance/noi-zalo-cua-san/rang/doc-thu-that.mjs:47`
  severity: high
  Đề xuất: known-limits

- **Hình dạng 4 (âm-tính-một-mình): «số lần thử lại bằng 0» sau khi hết phiên không thể đỏ ở hai trong ba nguyên nhân**
  Người dùng thấy gì: Khi phiên bị từ chối hoặc bị đăng xuất, bài kiểm không phát hiện được nếu dịch vụ cứ thử nối lại liên tục với Zalo.
  Căn cứ: Chưa thấy bằng chứng sản phẩm thử lại, nhưng nếu có thì số Zalo của sàn có thể bị Zalo để ý mà người dùng không tự thấy; sửa rẻ.
  file: `tests/e2e-db/zalo-san-canh.ts:781`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm-tính-một-mình): ca «ngắt lúc đang quét lại» gọi đăng nhập xong khi mã đã đóng, nên không có đăng nhập nào tới dịch vụ**
  Người dùng thấy gì: Trường hợp ngắt giữa lúc đang quét lại rồi đăng nhập tới muộn chưa được kiểm thật.
  Căn cứ: Việc huỷ mã vẫn được kiểm và báo cáo tới muộn đã có ca khác kiểm, không thấy lộ hay mất dữ liệu, người dùng bấm ngắt lại được.
  file: `tests/e2e-db/zalo-san-canh.ts:619`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): bài «mọi trạng thái» của E10 không phủ hết bảng trạng thái và không đối chiếu với bảng ấy**
  Người dùng thấy gì: Một vài trạng thái của màn Zalo, như dịch vụ chưa chạy, không đủ quyền, đang tải và vài lý do hết phiên, chưa được kiểm đủ bốn khổ màn và sáng tối.
  Căn cứ: Nếu có lỗi thì là lỗi hiển thị, không mất hay lộ dữ liệu, sửa sau rẻ; người ký nên biết lời «mọi trạng thái» chưa được đo trọn.
  file: `tests/e2e-db/zalo-cua-san.spec.ts:133`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay thay cho đầu ra thật): chiều đỏ «đếm cả tin của nhóm» phá Zalo giả, không phá mã sản phẩm**
  Người dùng thấy gì: Bài kiểm đầu cuối về việc tin nhóm không được tính chỉ đang kiểm bản Zalo giả, chưa kiểm phần lọc thật của sản phẩm.
  Căn cứ: Phần lọc thật vẫn có một bài kiểm riêng giữ, hậu quả nếu sai chỉ là mốc giờ tin gần nhất lệch, không lộ dữ liệu.
  file: `_acceptance/noi-zalo-cua-san/rang/pha.pw.ts:149`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): bản giả của thư viện Zalo không được lệnh chấm nào đối chiếu với thư viện thật**
  Người dùng thấy gì: Khi nâng phiên bản thư viện Zalo, các bài kiểm có thể vẫn báo đạt dù kết nối Zalo đã không còn hoạt động đúng.
  Căn cứ: Chỉ xảy ra khi có người chủ động nâng thư viện, các bước chính còn được thử trên Zalo thật, không lộ dữ liệu.
  file: `services/zalo/test/zalo-adapter.test.ts:13`
  severity: low
  Đề xuất: known-limits

## Chi tiết kỹ thuật và nguồn (theo thứ tự các mục trên)

### 1. src/modules/messaging/ui/copy.ts:39 — source: conventions

AGENTS.md: chữ người dùng thấy lấy từ ontology/labels.yaml theo khái niệm, không viết cứng nhãn trong src/. design/language.md mục 5: nút là «Động từ + danh từ». Chính diff này thêm DisconnectMessagingChannel (pref «Ngắt kết nối») và ConnectMessagingChannel (pref «Nối bằng quét mã») vào labels.yaml. Nhưng CHANNEL_COPY viết cứng `disconnect: "Ngắt"` và `` connect: `Nối ${ZALO}` ``, còn channel-settings.tsx dùng «Ngắt» làm `verb` của useChange, nơi chú thích đòi «verb plus noun from the labels». Trong src/, hai nhãn mới không được giao diện nào của mô-đun messaging dùng; chỉ ViewMessagingChannel được dùng. Hệ quả: một thao tác có hai tên, và sửa nhãn trong từ điển không đổi được chữ trên nút. Hợp đồng đã duyệt ghi «Ngắt» và «Nối Zalo», nên cách khớp có thể là sửa `pref` trong labels.yaml theo chữ đã duyệt rồi đọc từ LABELS, không cần đổi chữ trên màn.

### 2. services/zalo/src/zalo-adapter.ts:63 — source: bugs

`listener.on("error", () => undefined)` drops every error event. The comment above it says «The close that follows says what happened», but in the pinned zca-js 2.4.0 (dist/apis/listen.js, end of `ws.onmessage`) the whole decoding of a frame sits in a try/catch that only does `this.emit("error", error)`. It does not close the socket. So when decodeEventData, JSON.parse or the reading of `msgs` fails (Zalo changes a payload, or the cipher key is missing), or when our own `message` callback throws, the message is lost, no close follows, nothing is logged, and the channel keeps reporting `open`. The page keeps saying «Sản phẩm đang nhận tin tới số này» while «Tin gần nhất tới số này» stops moving. An operator reading the log cannot tell that anything failed. Only errors of the socket itself are followed by a close. Fix: count or log a content-free event for errors that arrive while the connection is open (log.ts has a closed event list, so this leaks nothing), and correct the comment.

### 3. _acceptance/noi-zalo-cua-san/rang/doc-thu-that.mjs:47 — source: bugs

doc-thu-that.mjs looks for a line with `step === "code-created"` between `service-stopped` and `reconnected`, and evals.yaml E12 states this as a pass condition. The only writer of evidence/thu-that.jsonl is rang/thu-that.pw.ts. Its `note()`/`logged()` calls write only connected, connected-shown, message-sent, inbound-shown, service-stopped, reconnected, expired and notice-shown. The service does log `code-created` (channel-runner.ts:333), but the trial never copies that event. If the second service reconnects only because someone scanned a new code, `logged(second, "connected", "reconnected")` still records `reconnected` and E12 passes, although reconnecting without a scan is what the step is meant to prove. The red case for this rule stays red only because it inserts a hand-made `code-created` line in memory, which hides the gap. Fix: in thu-that.pw.ts, copy every `code-created` event from the logs of both services into the lines, in time order, before writing the file.

### 4. services/zalo/src/channel-runner.ts:361 — source: bugs

The bare `catch { this.#endAttempt(attempt, "failed"); }` in #scan discards the error of `adapter.requestCode` and `login.open`. The only log line is then `code-ended` (line 375), which is also what a normal expiry or a decline on the phone writes. A network fault, a refusal by Zalo, a changed login page («Cannot get API login version») or a session closed while opening (SessionEnded with its close code) all look the same as a code nobody scanned. The reconnect path (#failed) does separate these with `login-refused`, `login-failed` and the close code. The user sees only «Chưa nối được với Zalo.», and the log and the runbook table in docs/van-hanh/zalo.md give no lead. Fix: in the catch, when the attempt was not aborted, log `login-refused` or `login-failed` (plus the code of a SessionEnded) before ending the attempt; the closed log format keeps this free of session data.

### 5. src/app/(app)/settings/zalo/page.tsx:36 — source: bugs

`try { view = await withCompany(door.pool, door.ctx, readChannel); } catch { view = null; }` turns any exception into the error page and logs nothing. That covers a missing migration 064, a missing grant on app.messaging_clean_codes, a lock or connection failure, and a bug in channelView. The API door for the same query logs `[messaging] channel call failed: <code>` (channel-http.ts), but on a first page load that door is not called, and withCompany rethrows without logging. An outage of this page therefore leaves no line in the server log. Fix: log `errorCode(err)` in this catch, as the API handler does.

### 6. tests/e2e-db/zalo-san.ts:299 — source: measurement

`seenIn` đọc mọi tệp của thư mục dữ liệu bằng `readFileSync(..., "latin1")` (dòng 299) rồi gọi `places[place].includes(marker)` (dòng 306). Cảnh E8 «chìa phiên không lộ» (zalo-san-canh.ts dòng 692, 707-709) dùng `name = "[Tên] Dau danh so"` và khẳng định `not.toContain("files")`. Chữ «ê» ghi ra tệp dạng UTF-8 (C3 AA), đọc latin1 thành «Ãª», nên chuỗi tìm không khớp dù tên nằm nguyên văn trong tệp. Người soát đã chạy thử: buffer chứa đúng tên ấy cho `latin1 includes = false`, `utf8 includes = true`. Không có đối chứng dương: hai bản phá E8 trong pha.pw.ts chỉ tìm chìa phiên (chuỗi ASCII). Lời hứa «tên người giữ số: 0 lần thấy ở tệp» của E8 vì vậy xanh kể cả khi dịch vụ ghi tên ra tệp.

### 7. _acceptance/noi-zalo-cua-san/rang/doc-thu-that.mjs:47 — source: measurement

Bên đọc kiểm `lines.slice(stopped, back).some((l) => l.step === "code-created")`. Bên ghi thật là thu-that.pw.ts chỉ gọi `note(...)`/`logged(...)` cho connected, connected-shown, message-sent, inbound-shown, service-stopped, reconnected, expired, notice-shown. Trong thư mục rang, «code-created» chỉ có ở doc-thu-that.mjs. Dịch vụ có ghi sự kiện này vào nhật ký của nó (channel-runner.ts), nhưng bài thử không chép sang thu-that.jsonl. Nếu ở lần thử thật dịch vụ chạy lại phải lấy mã mới rồi mới nối, tệp vẫn không có dòng ấy và E12 vẫn xanh. Chiều đỏ (dòng 105-113) tự chèn dòng bằng `toSpliced`, nên chỉ chứng minh bên đọc nhận ra dòng viết tay, không chứng minh lần thử thật làm nó đỏ. Vế «tự nối lại không quét mã» của AC-11 vì vậy không được đo.

### 8. tests/e2e-db/zalo-san-canh.ts:781 — source: measurement

`expect(w.zalo.opened(), "reconnected after expiry").toBe(opened)` đếm bằng `opened` của Zalo giả. Trong tests/support/fake-zalo-server.ts, `refuse()` và `kick()` gọi `sessions.clear()`, và `/listen` trả 401 cho phiên lạ trước khi tới `opened++`. Lần thử lại nào cũng bị 401 và không được đếm. Người soát chạy thử với chính Zalo giả này: sau refuse và sau kick, mở lại bằng chìa cũ thì `opened` vẫn là 1; chỉ sau openElsewhere mới lên 2. Vậy ở ca «chìa bị từ chối» và «bị đăng xuất», dịch vụ có thử lại liên tục thì khẳng định vẫn xanh. Bản phá E5 «giữ tệp chìa khi hết phiên» chỉ chạy ca «mở ở nơi khác», đúng ca duy nhất đỏ được, nên không lộ ra. evals.yaml E5 lại hứa «mỗi ca: … số lần thử lại sau đó bằng 0». Zalo giả cần đếm cả lần gọi bị từ chối.

### 9. tests/e2e-db/zalo-san-canh.ts:619 — source: measurement

Cảnh chờ `!w.zalo.codeOpen()` (tức `code === null` trong Zalo giả) rồi mới gọi `w.zalo.confirm()`. Lúc ấy `endCode` chạy `code?.end(...)` trên null: không sự kiện `login` nào được gửi đi. Các khẳng định sau đó (`state` là disconnected, `account_name` null) đúng một cách hiển nhiên, vì không có gì xảy ra sau khi ngắt. evals.yaml E6 hứa «ngắt lúc đang quét lại: đăng nhập sau đó không nối», nhưng ca này không đưa được một lần đăng nhập muộn nào tới dịch vụ hay sản phẩm. Cảnh «đóng hộp» làm đúng: nó gửi báo cáo `connected` muộn bằng `w.say`. pha.pw.ts cũng không có bản phá nào cho ca này.

### 10. tests/e2e-db/zalo-cua-san.spec.ts:133 — source: measurement

Bài tên «mọi trạng thái, bốn khổ, sáng và tối», và E10 hứa «mỗi trạng thái của bảng trạng thái … đúng câu viết trước, không cuộn ngang, 0 vi phạm axe». Danh sách thật là hai mảng viết tay PAGE_STATES (dòng 75) và CODE_STATES (dòng 108). So với bảng ở design.md và `states` của design/screens/company-zalo.yaml, thiếu: `error` (hộp mã «Dịch vụ nối Zalo chưa chạy.» với nút «Thử lại»), `forbidden` («Không đủ quyền») và `page-loading`. Dòng `failed` («Chưa nối được với Zalo.») là câu khác, không thay cho `error`. `expired` chỉ vẽ lý do `refused`; câu dài nhất («Số này được mở ở Zalo trên máy tính hoặc trình duyệt…») không được đo cuộn ngang ở 360. Không có khẳng định nào so số ca hay tên ca với sổ trạng thái, nên bỏ sót hoặc thêm trạng thái mới thì bài vẫn xanh. Bản phá E10 chỉ đổi một câu và xoá cả tệp sổ màn, không bắt được thiếu một trạng thái.

### 11. _acceptance/noi-zalo-cua-san/rang/pha.pw.ts:149 — source: measurement

Bản phá sửa `FAKE = services/zalo/test/fake-adapter.ts`: đổi `event.type === "message" && !event.group` thành `event.type === "message"`. Phép lọc tin nhóm mà cảnh «tin tới» đo nằm trong bản thay viết tay ở thư mục test. Phép lọc thật nằm ở services/zalo/src/zalo-adapter.ts (`message.type !== ThreadType.User`) và không chạy trong cảnh này. Khẳng định «group message counted» vì vậy đo fixture: xoá phép lọc ở mã sản phẩm thì cảnh vẫn xanh, còn bản đỏ chỉ chứng minh fixture bị sửa. Đầu tệp lại ghi «each test applies one break to the product». Phép lọc thật chỉ có bài đơn vị zalo-adapter.test.ts giữ, và bài ấy không có chiều đỏ trong E3.

### 12. services/zalo/test/zalo-adapter.test.ts:13 — source: measurement

`vi.mock("zca-js")` tự viết các số của LoginQRCallbackEventType, ThreadType, mã đóng 3000/3003 và câu «Đăng nhập thất bại», đúng những giá trị zalo-adapter.ts đọc. Phép đối chiếu với thư viện thật có sẵn ở services/zalo/test/surface.ts, và chú thích của tệp ấy nói chính nó cho biết khi bản mới không còn khớp. Nhưng tìm cả kho thì không lệnh nào chạy tệp này: chay.sh không gọi (kể cả E3, E8, E9), chỉ kế hoạch ghi chạy tay. E9 đặt ZALO_LIBRARY_REQUIRED nhưng chỉ khởi động dịch vụ khi không có việc, nên không chạm các giá trị trên. Thư viện đổi số sự kiện hay câu từ chối thì các bài này vẫn xanh.

⚠ Cụm ngoài vùng phủ: 7/12 lỗi rơi vào file không bộ đo nào phủ (_acceptance/noi-zalo-cua-san/rang/doc-thu-that.mjs, tests/e2e-db/zalo-san.ts, tests/e2e-db/zalo-san-canh.ts, tests/e2e-db/zalo-cua-san.spec.ts, _acceptance/noi-zalo-cua-san/rang/pha.pw.ts) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
