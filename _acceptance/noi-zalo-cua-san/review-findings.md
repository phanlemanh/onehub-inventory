# Review findings: noi-zalo-cua-san (round 2)

## Trong hợp đồng

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): phép quét «gọi thẳng tới địa chỉ Zalo» của E9 bỏ sót địa chỉ nằm sau chỗ chèn của template literal** — `tests/zalo-khong-gui.test.ts:73` · medium · AC: AC-9
  Lời hứa (đầu tệp, AC-9): «nobody calls a Zalo address directly», mọi lời gọi mạng thẳng tới tên miền Zalo làm bài đỏ. Dòng 73 chỉ xét `ts.isStringLiteralLike(node) || ts.isTemplateHead(node)`; các nút TemplateMiddle và TemplateTail không được xét. Đã chạy chính hàm `breaks()` lấy từ tệp này trên mã cấy: `fetch("https://tt.chat.zalo.me/api/message/sms")` ra đỏ (đối chứng dương). `fetch(`https://${h}.chat.zalo.me/api/message/sms`)` đặt ở src/modules/messaging/p.ts ra `[]`, và đặt ở services/zalo/src/zalo-adapter.ts cũng ra `[]`, vì tệp nối thuộc NETWORK_FILES nên `fetch` cũng không bị bắt. Bảng it.each (dòng 120-157) chỉ có một ca địa chỉ, là chuỗi thường; không có ca nào cho các dạng viết khác, nên lỗ này không lộ ra.
- **Hình dạng 4 (khẳng định không thể đỏ, không đối chứng): bước «connected-shown» sau khi nối lại của lần thử thật luôn đúng** — `_acceptance/noi-zalo-cua-san/rang/thu-that.pw.ts:98` · medium · AC: AC-11
  Sau `w.kill(first)`, bài chạy ngay bản thứ hai, chờ nhật ký dịch vụ ghi `connected`, rồi `until(... data-state === "connected")` và ghi bước `connected-shown` nguồn `screen` (dòng 94-106). SIGKILL không đổi dòng kênh: `state` trong cơ sở dữ liệu vẫn là `connected`, và channelView chỉ thành `lost` khi dịch vụ im quá 90 giây (channel.test.ts:47-49). Vì vậy trong khoảng 90 giây sau khi dừng, màn ghi «Đã nối» dù bản mới có báo về sản phẩm hay không. Ở lần thử đã ghi (evidence/thu-that.jsonl): dừng 00:33:13, nối lại 00:33:18, «connected-shown» 00:33:19. Bài không chờ màn sang «Mất kết nối» trước, cũng không kiểm `service_seen_at` hay báo cáo của bản thứ hai. AC-11 lại đòi «Ba điều đầu và lời báo đọc từ chữ trên màn, không chỉ từ dịch vụ»; với «tự nối lại», dòng nguồn `screen` không mang thông tin nào, và doc-thu-that.mjs vẫn coi đó là bằng chứng.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Nút «Ngắt» và «Nối Zalo» viết cứng trong src/, lệch với nhãn vừa thêm vào từ điển cho đúng hai thao tác ấy**
  Người dùng thấy gì: Người dùng vẫn thấy đúng chữ đã duyệt trên nút, nhưng cùng một thao tác có hai tên, và đổi tên trong từ điển thì nút không đổi theo.
  Căn cứ: Hậu quả nhẹ, không mất hay lộ dữ liệu, người dùng không bị chặn việc gì, và sửa sau rẻ.
  file: `src/modules/messaging/ui/copy.ts:39`
  severity: low
  Đề xuất: known-limits

- **Dùng khái niệm RESO `StandardStatus` (trạng thái của tin rao) làm nhãn cho trạng thái kết nối Zalo**
  Người dùng thấy gì: Hôm nay màn Zalo hiện đúng chữ, nhưng nếu sau này đổi tên trạng thái của tin rao thì chữ trên màn Zalo cũng đổi theo một cách sai.
  Căn cứ: Chưa ai thấy lỗi lúc này, không đụng dữ liệu, và sửa sau rẻ.
  file: `src/modules/messaging/ui/copy.ts:24`
  severity: low
  Đề xuất: known-limits

- **A failed state read is swallowed on the settings page, so it keeps showing «Đã nối · Sản phẩm đang nhận tin tới số này» while the state is unknown**
  Người dùng thấy gì: Nếu sản phẩm gặp lỗi hoặc phiên đăng nhập của quản trị đã hết, trang vẫn ghi «Đã nối» như cũ và lời báo hết phiên không hiện, nên quản trị sàn tưởng tin vẫn đang tới.
  Căn cứ: Gây hiểu nhầm đáng kể nhưng chỉ xảy ra khi sản phẩm đang lỗi hoặc hết đăng nhập, không mất hay lộ dữ liệu, và tải lại trang thì người dùng thấy được vấn đề.
  file: `src/modules/messaging/ui/channel-settings.tsx:90`
  severity: medium
  Đề xuất: known-limits

- **Every failed watch of a scan is dropped, so the dialog can hang on «Đã quét…» or blame the Zalo service for a fault of the product's own API**
  Người dùng thấy gì: Khi sản phẩm lỗi giữa lúc quét, hộp mã có thể đứng mãi ở «Đã quét» hoặc báo nhầm là dịch vụ Zalo chưa chạy, khiến người vận hành đi sửa sai chỗ.
  Căn cứ: Chỉ xảy ra khi sản phẩm đang lỗi, người dùng đóng hộp rồi quét lại được, không mất hay lộ dữ liệu.
  file: `src/modules/messaging/ui/channel-settings.tsx:150`
  severity: low
  Đề xuất: known-limits

- **A sign-in confirmed near the end of the code's 100 seconds is aborted and reported as «Mã đã hết hạn»**
  Người dùng thấy gì: Người bấm «Đăng nhập» trên điện thoại vào những giây cuối của mã có thể bị báo «Mã đã hết hạn», và điện thoại có thể còn ghi một thiết bị mà sản phẩm không giữ.
  Căn cứ: Cửa sổ thời gian hẹp, người dùng lấy mã mới quét lại là được, không lộ dữ liệu.
  file: `services/zalo/src/channel-runner.ts:355`
  severity: low
  Đề xuất: known-limits

- **If the answer that accepts a sign-in is lost and the product then stays unreachable for 75 seconds, the only copy of the session key is discarded and the new connection ends as «Hết phiên»**
  Người dùng thấy gì: Nếu sản phẩm mất liên lạc đúng lúc vừa quét xong và kéo dài hơn một phút, kết nối mới sẽ thành «Hết phiên» và quản trị phải quét lại.
  Căn cứ: Rất hiếm vì cần hai sự cố trùng nhau, người dùng được báo và quét lại là xong, không lộ dữ liệu.
  file: `services/zalo/src/channel-runner.ts:165`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay thay cho mã sản phẩm): cảnh E3 «tin tới» và bản phá «đếm cả tin của nhóm» đo phép lọc nằm trong Zalo giả**
  Người dùng thấy gì: Người dùng không thấy gì khác hôm nay; rủi ro là nếu sau này sản phẩm lỡ tính cả tin nhóm thì bài kiểm trọn vòng không phát hiện được.
  Căn cứ: Hai lời hứa này vẫn được kiểm ở mức từng phần, nên rủi ro thấp và có thể bổ sung sau mà không tốn nhiều.
  file: `_acceptance/noi-zalo-cua-san/rang/pha.pw.ts:146`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): bài E10 «mọi trạng thái, bốn khổ, sáng và tối» không phủ hết bảng trạng thái và không đối chiếu với sổ**
  Người dùng thấy gì: Một vài trạng thái ít gặp của màn Zalo chưa được kiểm ở màn hình nhỏ và chế độ tối, nên nếu chữ bị tràn hay khó đọc ở đó thì chưa ai biết.
  Căn cứ: Chỉ ảnh hưởng hiển thị ở trạng thái ít gặp, không đụng dữ liệu, và bổ sung bài kiểm sau rẻ.
  file: `tests/e2e-db/zalo-cua-san.spec.ts:128`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (assert có mặt/đổi khác trong khi lời hứa là quan hệ): giờ «Tin gần nhất» không được so với giờ của tin**
  Người dùng thấy gì: Nếu dòng «Tin gần nhất» hiện sai giờ, chẳng hạn lệch múi giờ, bài kiểm trọn vòng sẽ không bắt được.
  Căn cứ: Chưa thấy sai thật, hậu quả chỉ là một mốc giờ hiển thị, và siết bài kiểm sau rẻ.
  file: `tests/e2e-db/zalo-san-canh.ts:317`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): bản giả của zca-js không được lệnh chấm nào đối chiếu với thư viện thật**
  Người dùng thấy gì: Nếu sau này nâng phiên bản thư viện Zalo mà cách nó báo sự kiện thay đổi, bài kiểm vẫn xanh và người dùng có thể gặp lỗi nối hoặc báo sai lý do hết phiên.
  Căn cứ: Chỉ phát sinh khi chủ động nâng thư viện, lúc đó có thể thử thật lại; hiện không ảnh hưởng người dùng và không lộ dữ liệu.
  file: `services/zalo/test/zalo-adapter.test.ts:13`
  severity: low
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 5/12 lỗi rơi vào file không bộ đo nào phủ (tests/zalo-khong-gui.test.ts, _acceptance/noi-zalo-cua-san/rang/pha.pw.ts, tests/e2e-db/zalo-cua-san.spec.ts, tests/e2e-db/zalo-san-canh.ts, _acceptance/noi-zalo-cua-san/rang/thu-that.pw.ts) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
