# Review findings: noi-zalo-cua-san (round 3)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **E12 khai rang/** trong paths nhưng doc-thu-that.mjs không so thư mục ấy: phép đo xanh dù một tệp trong paths đã đổi sau lần thử thật**
  Người dùng thấy gì: Cách thử với Zalo thật có thể bị sửa sau lần chủ kho thử mà kết quả cũ vẫn được báo là đạt. Người dùng sản phẩm không thấy khác gì; người ký có thể tin bằng chứng mới hơn mức thật.
  Căn cứ: Không ảnh hưởng dữ liệu hay người dùng, và thay đổi đã thấy sau lần thử chỉ là một dòng chú thích, nên ghi thành hạn chế đã biết là đủ.
  file: `_acceptance/noi-zalo-cua-san/rang/doc-thu-that.mjs`
  severity: medium
  Đề xuất: known-limits

- **Lần khai «tệp thước» vào paths chỉ thêm rang/**, bỏ sót bài trình duyệt và Zalo giả mà E1–E8, E10 thật sự chạy**
  Người dùng thấy gì: Nếu sau này các bài kiểm hoặc bản Zalo giả bị nới lỏng, những kết quả đạt cũ vẫn có thể được giữ nguyên mà không chạy lại. Người dùng không thấy gì ngay, nhưng một lỗi về sau có thể lọt qua.
  Căn cứ: Hiện không gây lỗi cho người dùng và không lộ dữ liệu; rủi ro chỉ nằm ở các lần sửa sau và bổ sung sau này rẻ.
  file: `_acceptance/noi-zalo-cua-san/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **doc-thu-that.mjs tuyên «turns each rule red» nhưng năm luật không có ca đỏ, gồm cả ngưỡng 60 giây của AC-11**
  Người dùng thấy gì: Một vài quy tắc soát nhật ký thử, gồm cả mốc một phút, chưa từng được chứng minh là bắt được lỗi. Nếu quy tắc ấy hỏng, một lần thử chậm vẫn có thể được báo đạt.
  Căn cứ: Chỉ ảnh hưởng độ tin của phép soát, không ảnh hưởng người dùng hay dữ liệu, và thêm sau này rẻ.
  file: `_acceptance/noi-zalo-cua-san/rang/doc-thu-that.mjs`
  severity: low
  Đề xuất: known-limits

- **E12 reports green although a file inside its declared paths changed after the trial: PATHS in doc-thu-that.mjs was not extended when evals.yaml gained rang/****
  Người dùng thấy gì: Các kịch bản dùng để thử với Zalo thật có thể được viết lại sau lần thử mà nhật ký cũ vẫn được chấp nhận. Người ký có thể không biết bằng chứng đã không còn khớp cách thử.
  Căn cứ: Khác biệt hiện tại vô hại, không mất hay lộ dữ liệu, người dùng sản phẩm không gặp gì.
  file: `_acceptance/noi-zalo-cua-san/rang/doc-thu-that.mjs`
  severity: medium
  Đề xuất: known-limits

- **The real-Zalo trial stamps HEAD on every line without checking that the working tree is clean**
  Người dùng thấy gì: Nếu lần thử với Zalo thật chạy trên bản đang sửa dở, nhật ký vẫn ghi như thể đã thử đúng bản được lưu. Chưa thấy dấu hiệu lần thử đã ghi bị như vậy.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu, chỉ có thể xảy ra ở lần thử do người chủ động chạy, và bổ sung sau rẻ.
  file: `_acceptance/noi-zalo-cua-san/rang/thu-that.pw.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, danh sách chép tay thiếu phần tử): E12 hứa «các tệp trong paths không đổi từ commit của lần thử» nhưng PATHS bỏ sót rang/****
  Người dùng thấy gì: Phép soát lần thử thật không nhận ra khi chính cách thử bị đổi về sau, nên bằng chứng cũ vẫn được tính là đạt.
  Căn cứ: Nội dung bằng chứng lần này chưa sai, người dùng không bị ảnh hưởng và không có dữ liệu nào bị lộ.
  file: `_acceptance/noi-zalo-cua-san/rang/doc-thu-that.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2 (đầu vào viết tay thay cho đầu ra của mã thật): ca đỏ «a file changed since» của E12 không chạy qua phép so git**
  Người dùng thấy gì: Nếu sau này một phần sản phẩm được đổi tên hay dời chỗ, phép soát có thể không nhận ra phần ấy đã đổi sau lần thử thật. Người dùng không thấy gì.
  Căn cứ: Chỉ xảy ra khi có đổi tên về sau và chỉ chạm độ tin của một phép soát một hàng, chi phí làm cho chặt lớn hơn hậu quả.
  file: `_acceptance/noi-zalo-cua-san/rang/doc-thu-that.mjs`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 3 (assert chuỗi có mặt trong khi lời hứa là quan hệ «đổi»): bước inbound-shown của lần thử thật không xem màn trước khi tin tới**
  Người dùng thấy gì: Trong trường hợp hiếm có hai tin tới trong cùng một phút, lần thử thật có thể ghi là màn đã cập nhật dù màn đứng yên. Khi đó người quản trị sẽ thấy giờ tin gần nhất không đổi mà lần thử không báo.
  Căn cứ: Cần trùng hợp hiếm mới sai, không mất hay lộ dữ liệu, và người dùng tải lại trang là thấy giờ đúng.
  file: `_acceptance/noi-zalo-cua-san/rang/thu-that.pw.ts`
  severity: low
  Đề xuất: known-limits

- **Nút «Ngắt» và «Nối Zalo» viết cứng trong src/, lệch với nhãn vừa thêm vào từ điển cho đúng hai thao tác ấy (r2)**
  Người dùng thấy gì: Người dùng vẫn thấy đúng chữ đã duyệt trên nút, nhưng cùng một thao tác có hai tên, và đổi tên trong từ điển thì nút không đổi theo.
  Căn cứ: Hậu quả nhẹ, không mất hay lộ dữ liệu, người dùng không bị chặn việc gì, và sửa sau rẻ.
  file: `src/modules/messaging/ui/copy.ts`
  severity: low
  Đề xuất: known-limits

- **Dùng khái niệm RESO `StandardStatus` (trạng thái của tin rao) làm nhãn cho trạng thái kết nối Zalo (r2)**
  Người dùng thấy gì: Hôm nay màn Zalo hiện đúng chữ, nhưng nếu sau này đổi tên trạng thái của tin rao thì chữ trên màn Zalo cũng đổi theo một cách sai.
  Căn cứ: Chưa ai thấy lỗi lúc này, không đụng dữ liệu, và sửa sau rẻ.
  file: `src/modules/messaging/ui/copy.ts`
  severity: low
  Đề xuất: known-limits

- **A failed state read is swallowed on the settings page, so it keeps showing «Đã nối · Sản phẩm đang nhận tin tới số này» while the state is unknown (r2)**
  Người dùng thấy gì: Nếu sản phẩm gặp lỗi hoặc phiên đăng nhập của quản trị đã hết, trang vẫn ghi «Đã nối» như cũ và lời báo hết phiên không hiện, nên quản trị sàn tưởng tin vẫn đang tới.
  Căn cứ: Gây hiểu nhầm đáng kể nhưng chỉ xảy ra khi sản phẩm đang lỗi hoặc hết đăng nhập, không mất hay lộ dữ liệu, và tải lại trang thì người dùng thấy được vấn đề.
  file: `src/modules/messaging/ui/channel-settings.tsx`
  severity: medium
  Đề xuất: known-limits

- **Every failed watch of a scan is dropped, so the dialog can hang on «Đã quét…» or blame the Zalo service for a fault of the product's own API (r2)**
  Người dùng thấy gì: Khi sản phẩm lỗi giữa lúc quét, hộp mã có thể đứng mãi ở «Đã quét» hoặc báo nhầm là dịch vụ Zalo chưa chạy, khiến người vận hành đi sửa sai chỗ.
  Căn cứ: Chỉ xảy ra khi sản phẩm đang lỗi, người dùng đóng hộp rồi quét lại được, không mất hay lộ dữ liệu.
  file: `src/modules/messaging/ui/channel-settings.tsx`
  severity: low
  Đề xuất: known-limits

- **A sign-in confirmed near the end of the code's 100 seconds is aborted and reported as «Mã đã hết hạn» (r2)**
  Người dùng thấy gì: Người bấm «Đăng nhập» trên điện thoại vào những giây cuối của mã có thể bị báo «Mã đã hết hạn», và điện thoại có thể còn ghi một thiết bị mà sản phẩm không giữ.
  Căn cứ: Cửa sổ thời gian hẹp, người dùng lấy mã mới quét lại là được, không lộ dữ liệu.
  file: `services/zalo/src/channel-runner.ts`
  severity: low
  Đề xuất: known-limits

- **If the answer that accepts a sign-in is lost and the product then stays unreachable for 75 seconds, the only copy of the session key is discarded and the new connection ends as «Hết phiên» (r2)**
  Người dùng thấy gì: Nếu sản phẩm mất liên lạc đúng lúc vừa quét xong và kéo dài hơn một phút, kết nối mới sẽ thành «Hết phiên» và quản trị phải quét lại.
  Căn cứ: Rất hiếm vì cần hai sự cố trùng nhau, người dùng được báo và quét lại là xong, không lộ dữ liệu.
  file: `services/zalo/src/channel-runner.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay thay cho mã sản phẩm): cảnh E3 «tin tới» và bản phá «đếm cả tin của nhóm» đo phép lọc nằm trong Zalo giả (r2)**
  Người dùng thấy gì: Người dùng không thấy gì khác hôm nay; rủi ro là nếu sau này sản phẩm lỡ tính cả tin nhóm thì bài kiểm trọn vòng không phát hiện được.
  Căn cứ: Hai lời hứa này vẫn được kiểm ở mức từng phần, nên rủi ro thấp và có thể bổ sung sau mà không tốn nhiều.
  file: `_acceptance/noi-zalo-cua-san/rang/pha.pw.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): bài E10 «mọi trạng thái, bốn khổ, sáng và tối» không phủ hết bảng trạng thái và không đối chiếu với sổ (r2)**
  Người dùng thấy gì: Một vài trạng thái ít gặp của màn Zalo chưa được kiểm ở màn hình nhỏ và chế độ tối, nên nếu chữ bị tràn hay khó đọc ở đó thì chưa ai biết.
  Căn cứ: Chỉ ảnh hưởng hiển thị ở trạng thái ít gặp, không đụng dữ liệu, và bổ sung bài kiểm sau rẻ.
  file: `tests/e2e-db/zalo-cua-san.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (assert có mặt/đổi khác trong khi lời hứa là quan hệ): giờ «Tin gần nhất» không được so với giờ của tin (r2)**
  Người dùng thấy gì: Nếu dòng «Tin gần nhất» hiện sai giờ, chẳng hạn lệch múi giờ, bài kiểm trọn vòng sẽ không bắt được.
  Căn cứ: Chưa thấy sai thật, hậu quả chỉ là một mốc giờ hiển thị, và siết bài kiểm sau rẻ.
  file: `tests/e2e-db/zalo-san-canh.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): bản giả của zca-js không được lệnh chấm nào đối chiếu với thư viện thật (r2)**
  Người dùng thấy gì: Nếu sau này nâng phiên bản thư viện Zalo mà cách nó báo sự kiện thay đổi, bài kiểm vẫn xanh và người dùng có thể gặp lỗi nối hoặc báo sai lý do hết phiên.
  Căn cứ: Chỉ phát sinh khi chủ động nâng thư viện, lúc đó có thể thử thật lại; hiện không ảnh hưởng người dùng và không lộ dữ liệu.
  file: `services/zalo/test/zalo-adapter.test.ts`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
