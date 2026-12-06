## Trong hợp đồng

- **For a ListAgent, the whole owner section disappears during every reload after an add, a remove or a retry** — `src/modules/contacts/ui/owner-part.tsx:216` · medium · AC: AC-1
  `load()` sets `read` back to "loading" before it fetches (line 216). Line 238 returns null whenever `read === "loading"` and `!permitted("viewOwnerPhone", false)`. That condition is always true for a role with `own` scope (ListAgent: own), even when the listing is theirs and the section was already showing (`mine` was true). So after each save, removal or «retry», the Section is unmounted (title, list and RowActions included) and mounted again when the answer comes back. The layout jumps and focus is lost; on removal, the RowActions holding the confirm dialog unmounts while its apply is still awaiting `load`. Only TeamLead (company scope) sees the skeleton as intended. Fix: on a reload, keep the previous `mine` (or a 'reloading' state) and do not drop back to the 'loading' state that hides the frame.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **The new contacts table and the Contact entity in the ontology disagree on shape**
  Người dùng thấy gì: Mô tả liên hệ trong mô hình nghiệp vụ lệch với cách cơ sở dữ liệu lưu loại liên hệ. Người dùng chưa thấy gì khác, nhưng sau này dễ sinh lỗi khi có màn dùng đúng mô hình.
  Căn cứ: Chưa ảnh hưởng người dùng hôm nay, không mất dữ liệu, và sửa sau vẫn rẻ vì chưa có màn nào đọc theo mô hình này.
  file: `db/migrations/022_chu_nha_cua_can.sql`
  severity: medium
  Đề xuất: known-limits

- **Rule one-number-one-contact: the server and the sample door enforce it differently, and the ontology points to the wrong file**
  Người dùng thấy gì: Khi một liên hệ có nhiều số, trang mẫu và máy chủ có thể xử lý trùng số khác nhau. Hiện chưa ai tạo được liên hệ như vậy.
  Căn cứ: Chỉ xảy ra khi có liên hệ nhiều số, mà tính năng đó chưa có; không mất dữ liệu và xử lý được cùng hàng thêm số thứ hai.
  file: `src/modules/contacts/owners-http.ts`
  severity: low
  Đề xuất: known-limits

- **The phone separator is defined again instead of imported from the module**
  Người dùng thấy gì: Không ảnh hưởng người dùng; chỉ là cùng một quy ước viết hai nơi trong mã.
  Căn cứ: Không có hậu quả nhìn thấy được, hai bản hiện đang giống nhau, và sửa lúc nào cũng được.
  file: `src/modules/contacts/owners-http.ts`
  severity: low
  Đề xuất: wont-fix

- **Undo after recording an owner ignores a refused removal**
  Người dùng thấy gì: Khi bấm «Hoàn tác» mà mạng rớt hoặc phiên hết hạn, chủ nhà vẫn còn trên căn và không có thông báo nào cho biết việc gỡ đã thất bại.
  Căn cứ: Hiếm gặp, không mất hay lộ dữ liệu, và người dùng tự gỡ lại được bằng menu của dòng.
  file: `src/modules/contacts/ui/owner-part.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): bài Postgres đo bản chép SQL của chính bài, không đo bộ xử lý thật**
  Người dùng thấy gì: Nếu sau này ai đó sửa câu lệnh thật khiến mở số hoặc gỡ chủ nhà sai, bài kiểm tra trên cơ sở dữ liệu vẫn xanh nên có thể không bắt được. Người dùng chưa gặp lỗi nào hiện nay.
  Căn cứ: Đây là lỗ hổng trong lưới kiểm tra chứ chưa phải lỗi người dùng thấy; nhưng nó liên quan quyền xem số chủ nhà nên đáng làm thành việc riêng.
  file: `tests/db/so-chu-nha.db.test.ts`
  severity: high
  Đề xuất: new-contract

- **Hình dạng 2 (đầu vào viết sẵn ở dạng chuẩn của bên đọc): «một người một liên hệ» nói ghi «+84 900 000 012» nhưng truyền số đã chuẩn hoá**
  Người dùng thấy gì: Việc ghi cùng một số bằng hai cách viết khác nhau chưa được kiểm tra đầu cuối trên cơ sở dữ liệu thật, nên có nguy cơ lọt tạo liên hệ trùng mà không ai biết.
  Căn cứ: Chỉ là độ phủ kiểm tra chưa trọn, hành vi hiện đã được thử ở tầng khác, và bổ sung bài sau rất rẻ.
  file: `tests/db/so-chu-nha.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (assert chuỗi có mặt thay cho quan hệ): ca «số sai» chép sẵn tên trường mong đợi nhưng không assert tên trường**
  Người dùng thấy gì: Bài kiểm tra có thể không phát hiện nếu máy chủ báo sai trường lỗi khi nhập số hoặc tên sai.
  Căn cứ: Việc chặn số sai vẫn đúng, chỉ có thông tin trường lỗi kém chắc; không mất dữ liệu và bổ sung assert rất rẻ.
  file: `src/modules/contacts/owners-http.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (assert âm tính một mình): «a listing another agent keeps has no owner part, and no owner door is asked» không có mốc dương và không ghim lời hứa ở tên bài**
  Người dùng thấy gì: Bài kiểm tra có thể xanh dù trang chưa trả lời xong, nên chưa chắc chứng minh người không giữ căn không thấy phần chủ nhà.
  Căn cứ: Hành vi thật chưa được chỉ ra là sai, chỉ là bằng chứng yếu; sửa bài sau rẻ.
  file: `tests/e2e/so-chu-nha.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính không đối chứng đúng phép đo): phép quét số trên cả trang dùng FULL_SAMPLE, nhưng đối chứng dương chỉ thử hàm holds**
  Người dùng thấy gì: Phép kiểm tra số điện thoại lộ ra trang có thể bỏ sót một cách viết lạ như có ngoặc đơn, nên một lần lộ số hiếm gặp có thể không bị bắt.
  Căn cứ: Mới là lỗ hổng trong kiểm tra, chưa thấy số nào lộ, và mở rộng phép quét rất rẻ.
  file: `tests/e2e/so-chu-nha.spec.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp nhưng chỉ có điểm-case): phép quét «không tệp nào chạm contacts» chỉ nhận một cách viết đường nhập**
  Người dùng thấy gì: Nếu sau này ai đó nhập module liên hệ vào trang khách theo cách viết đường dẫn tương đối, bài kiểm tra riêng này có thể không bắt được.
  Căn cứ: Chưa có đường lộ số thật, một kiểm tra khác của kho vẫn chặn kiểu nhập này, và sửa sau rẻ.
  file: `tests/so-chu-nha-ra-ngoai.test.ts`
  severity: low
  Đề xuất: known-limits

## Chưa adversarial-verify (refuter chết)

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
