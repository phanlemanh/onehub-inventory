# Review findings: nap-tep-xoa-chu-goc — round 1

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **E1 chạy don-chu-goc.mjs trên Postgres thật nhưng `paths` và `covers` của E1 không khai tệp ấy và AC-7**
  Người dùng thấy gì: Nếu sau này ai sửa lệnh dọn chữ quá hạn, phép thử trên cơ sở dữ liệu thật có thể không được chạy lại và kết quả cũ vẫn được coi là đúng. Một lỗi xoá nhầm, không lấy lại được, khi đó dễ lọt hơn.
  Căn cứ: Hôm nay người dùng không gặp gì và không mất dữ liệu; rủi ro chỉ đến khi lệnh bị sửa về sau, nên cần được ghi lại để người sửa biết mà chạy đủ phép thử.
  file: `_acceptance/nap-tep-xoa-chu-goc/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **Lệnh dọn chữ gốc mượn hằng số hạn giữ ảnh KEEP_DAYS để nói hạn giữ chữ của lần nạp**
  Người dùng thấy gì: Nếu sau này đổi hạn giữ chữ hoặc hạn giữ ảnh, câu thông báo của lệnh dọn có thể nói sai số ngày so với hạn thật đang dùng để xoá.
  Căn cứ: Hôm nay con số in ra đúng và không mất hay lộ dữ liệu; chỉ lệch khi có người đổi hạn, và người đọc thông báo là người vận hành chứ không phải khách.
  file: `tools/deploy/don-chu-goc.mjs`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP, chỉ có điểm-case): E4 hứa «mọi bài Postgres cũ» nhưng danh sách tệp bỏ sót ít nhất 12 bài có xoá dữ liệu người**
  Người dùng thấy gì: Đợt kiểm này chưa chạy lại hết các bài thử cũ có xoá dữ liệu người, nên nếu thay đổi mới làm hỏng một thao tác như xoá khách hay gỡ thành viên thì kết quả xanh ở đây không báo.
  Căn cứ: Chưa thấy lỗi nào cho người dùng, nhưng việc đụng tới xoá dữ liệu người nên người ký cần biết vùng chưa được đợt này kiểm và có thể đòi chạy toàn bộ bài thử trước khi đưa lên.
  file: `_acceptance/nap-tep-xoa-chu-goc/rang/chay.sh`
  severity: high
  Đề xuất: known-limits

- **Hình dạng 2 (fixture VIẾT TAY đúng khuôn bên đọc): npx giả tự viết JSON của vitest, luôn ghi numPendingTests 0, nên che việc E4 tính ca bị bỏ qua là xanh**
  Người dùng thấy gì: Nếu một bài thử cũ bị tắt bớt trường hợp, đợt kiểm hồi quy vẫn báo đạt mà không ai được nhắc, nên có thể có phần chưa thật sự được kiểm.
  Căn cứ: Không ảnh hưởng trực tiếp tới người dùng hay dữ liệu; chỉ làm mức tin cậy của kết quả kiểm thấp hơn, đủ để ghi lại.
  file: `_acceptance/nap-tep-xoa-chu-goc/rang/ba-lan-thu.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm-tính-một-mình): checkNoSession không có đối chứng dương, câu kiểm cuối luôn đúng vì đã rollback**
  Người dùng thấy gì: Bài thử về việc người chưa đăng nhập đúng sàn không xoá được chữ có thể đạt vì một lý do khác, nên lời bảo đảm ấy chưa được chứng minh chắc.
  Căn cứ: Chưa thấy ai xoá được chữ sai quyền, nhưng đây là lớp bảo vệ quyền trên dữ liệu nên đáng ghi lại để người ký biết.
  file: `tests/db/nap-tep-xoa-chu-goc.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP, thiếu ma trận): «bỏ từng trigger» nhưng chỉ phá 3 trong 4 trigger của 093**
  Người dùng thấy gì: Lớp chặn việc mở một lần nạp đã bị đánh dấu là bỏ chữ từ đầu chưa được chứng minh là bài thử sẽ phát hiện khi nó hỏng.
  Căn cứ: Người dùng hôm nay không gặp gì; chỉ là một chỗ phòng vệ chưa được thử ngược, bổ sung về sau không tốn nhiều.
  file: `tests/db/nap-tep-xoa-chu-goc.db.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 3 (assert «có mặt» trong khi lời hứa là QUAN HỆ): bảng LEARNED chỉ bị đòi có hơn 0 khoá**
  Người dùng thấy gì: Bảng phân loại phần máy đã học từ tệp không được bài thử đối chiếu, nên ghi nhầm loại ở đó sẽ không ai được báo.
  Căn cứ: Phần này đã được chủ ý giữ lại ngoài phạm vi của đợt này, người dùng không mất thêm gì, và công làm phép đối chiếu lớn hơn lợi ích.
  file: `tests/nap-tep-xoa-chu-goc-cho-chu.test.ts`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 4 (không ghim thông điệp phân biệt): hai bản phá của «the opening clears with the rights of who opens» cùng ghim «server-error»**
  Người dùng thấy gì: Một phép thử ngược chỉ nhận ra có lỗi chung chứ không phân biệt được nguyên nhân, nên có thể đạt vì lý do khác với điều nó định chứng minh.
  Căn cứ: Không ảnh hưởng tới người dùng hay dữ liệu, chỉ là độ sắc của một phép thử phụ.
  file: `tests/db/nap-tep-xoa-chu-goc.db.test.ts`
  severity: low
  Đề xuất: wont-fix

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
