# Review findings: chuan-hoa-he-design-3 (round 1)

## Trong hợp đồng

Không có finding nào map được vào AC.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **The contacts module reads the listings table directly, although it does not depend on listings**
  Người dùng thấy gì: Phần ghi chủ nhà đọc thẳng bảng tin hàng thay vì đi qua cửa chính của module tin hàng. Người dùng không thấy gì khác, chỉ khó bảo trì về sau.
  Căn cứ: Không ảnh hưởng người dùng hiện tại, không mất hay lộ dữ liệu; chỉ là nợ cấu trúc, sửa sau không đắt.
  file: `src/modules/contacts/owners-http.ts`
  severity: medium
  Đề xuất: known-limits

- **The owner part's sentences hard-code the concept word «chủ nhà», while «căn» comes from label()**
  Người dùng thấy gì: Nếu một sàn đổi cách gọi «chủ nhà», một số câu thông báo vẫn giữ chữ cũ. Tiêu đề và nút đã đổi theo.
  Căn cứ: Chỉ lệch chữ ở vài câu thông báo, chỉ xảy ra khi sàn đổi tên khái niệm, và không làm hỏng thao tác nào.
  file: `src/modules/contacts/ui/owner-copy.ts`
  severity: low
  Đề xuất: known-limits

- **A refused owner removal shows no message: the refusal text is thrown, then lost as an unhandled rejection**
  Người dùng thấy gì: Khi gỡ một chủ nhà mà máy chủ từ chối hoặc phiên hết hạn, hộp thoại đóng lại và không có lời giải thích nào, chủ nhà vẫn còn đó.
  Căn cứ: Người dùng bối rối nhưng không mất dữ liệu và có thể thử lại; cần sửa trong hồ sơ riêng của phần chủ nhà.
  file: `src/modules/contacts/ui/owner-part.tsx`
  severity: medium
  Đề xuất: new-contract

- **Undoing a newly added owner ignores the removal's answer: a failed undo says nothing**
  Người dùng thấy gì: Bấm «Hoàn tác» sau khi ghi chủ nhà, nếu việc hoàn tác thất bại thì không có thông báo gì và chủ nhà vẫn còn trong danh sách.
  Căn cứ: Hậu quả nhẹ, không mất dữ liệu, người dùng tải lại và gỡ tay được; thuộc hồ sơ riêng của phần chủ nhà.
  file: `src/modules/contacts/ui/owner-part.tsx`
  severity: medium
  Đề xuất: new-contract

- **Hinh dang 2 (fixture/writer viet tay, khong round-trip): bai DB cua so-chu-nha do ban CHEP tay SQL cua cac lenh chu nha, khong do handler that**
  Người dùng thấy gì: Bài kiểm tra cơ sở dữ liệu của phần chủ nhà chạy trên bản chép tay của câu lệnh thay vì mã thật, nên có thể xanh dù mã thật đã lệch.
  Căn cứ: Là lỗ hổng trong lưới an toàn, không phải lỗi người dùng đang gặp; thuộc hồ sơ chủ nhà nên xử lý ở đó.
  file: `tests/db/so-chu-nha.db.test.ts`
  severity: high
  Đề xuất: new-contract

- **Hinh dang 2 (input viet san dung khuon ben doc): ca «+84 900 000 012» cua E2 truyen so da chuan hoa, khong qua quy tac so**
  Người dùng thấy gì: Bài kiểm tra việc nhiều cách viết số điện thoại ra cùng một liên hệ chưa thử đúng cách viết khác; chỉ bài giao diện thật mới thử.
  Căn cứ: Việc này vẫn được một bài khác phủ ở mức giao diện, nên rủi ro thấp và không chạm người dùng.
  file: `tests/db/so-chu-nha.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hinh dang 3 (assert co mat thay vi quan he): «số sai» khai cot fields theo tung ca nhung khong assert ten truong**
  Người dùng thấy gì: Bài kiểm tra khi nhập số sai không so tên ô bị báo lỗi, nên nếu báo nhầm ô thì bài vẫn xanh.
  Căn cứ: Chỉ làm lưới kiểm tra lỏng hơn, người dùng chưa gặp lỗi nào; sửa rẻ nhưng không gấp.
  file: `src/modules/contacts/owners-http.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hinh dang 5 (tuyen ma tran day du nhung co o khong do): o «counted» cua lop «an unknown status=» la hang so viet tay**
  Người dùng thấy gì: Một ô trong bảng kiểm tra đường dẫn lạ được ghi cứng thay vì đo, nên nếu trạng thái lạ bị đếm nhầm vào dòng báo «không áp được» thì bài không bắt được.
  Căn cứ: Chỉ có thể lộ ra một chip báo thừa trong tình huống hiếm, người dùng bỏ chip được; không mất dữ liệu.
  file: `tests/loc-loi-thuong.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hinh dang 5 (bai dem khong the do): cac bien dem «đã chạy bằng số dòng» tang vo dieu kien trong chinh vong lap tren bang**
  Người dùng thấy gì: Một số bộ đếm trong bài kiểm tra lời đọc bộ lọc luôn đúng theo cách viết vòng lặp, nên không bắt được việc bỏ sót một dòng bảng.
  Căn cứ: Rủi ro thấp, người dùng không thấy gì, các phép đo khác vẫn phủ các kiểu cột; sửa tốn công hơn lợi ích.
  file: `tests/loc-loi-thuong.test.ts`
  severity: low
  Đề xuất: wont-fix

- **Hinh dang 4 (chi co assertion am tinh): «no owner door is asked» khong duoc do, chi co hai toHaveCount(0)**
  Người dùng thấy gì: Bài kiểm tra việc tin hàng của người khác không hiện phần chủ nhà chỉ kiểm sự vắng mặt, nên nếu giao diện đổi tên thì bài vẫn xanh dù sai.
  Căn cứ: Chỉ làm bài kiểm tra kém nhạy, người dùng không bị ảnh hưởng; sửa rẻ nhưng thuộc hồ sơ chủ nhà.
  file: `tests/e2e/so-chu-nha.spec.ts`
  severity: low
  Đề xuất: known-limits

- **Hinh dang 4 (doi chung duong khong cung duong do): dau quet so chi thu tren chuoi hang, khong cai vao trang hay cau tra loi**
  Người dùng thấy gì: Phép quét tìm số điện thoại lộ trên trang chỉ được thử trên chuỗi viết sẵn, chưa chứng minh nó thật sự bắt được số khi số hiện ra trên trang.
  Căn cứ: Là độ tin cậy của bài kiểm tra, chưa có số nào bị lộ thật; thuộc hồ sơ chủ nhà, sửa sau không đắt.
  file: `tests/e2e-db/so-chu-nha.spec.ts`
  severity: low
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 9/11 lỗi rơi vào file không bộ đo nào phủ (src/modules/contacts/owners-http.ts, src/modules/contacts/ui/owner-copy.ts, src/modules/contacts/ui/owner-part.tsx, tests/db/so-chu-nha.db.test.ts, src/modules/contacts/owners-http.test.ts, tests/e2e/so-chu-nha.spec.ts, tests/e2e-db/so-chu-nha.spec.ts) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
