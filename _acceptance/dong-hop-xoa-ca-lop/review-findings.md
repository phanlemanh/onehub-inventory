# Review findings: dong-hop-xoa-ca-lop (round 2)

## Trong hợp đồng

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Unrelated refusal on a retry erases the earlier 'unknown' outcome, so the screen can say 'not erased' after an erase that may have gone through (r1)**
  Người dùng thấy gì: Nếu lần xoá đầu không rõ kết quả, rồi người dùng bấm lại và bị báo hết phiên hoặc không đủ quyền, màn có thể báo «Chưa xoá» dù tên và số của liên hệ có thể đã được xoá thật. Người dùng sẽ tưởng dữ liệu cá nhân còn nguyên trong khi nó có thể đã mất.
  Căn cứ: Lời báo sai về việc xoá dữ liệu cá nhân là hậu quả khá nặng, nhưng chỉ xảy ra khi một lần xoá đã không rõ kết quả rồi lại bị từ chối ở lần bấm sau, và tải lại trang là thấy sự thật; sửa gọn nhưng cần quy định rõ trong một hợp đồng riêng.
  file: `src/modules/contacts/ui/erase-dialog.tsx`
  severity: medium
  Đề xuất: new-contract

- **Hình dạng 4 (chỉ khẳng định phủ định, không có đối chứng dương): các ô «hộp còn mở» của E3 chỉ đòi «không gì xảy ra», không ghim lời trong hộp (r1)**
  Người dùng thấy gì: Bài kiểm tra ở tầng bảng không bắt được trường hợp hộp xoá im lặng, không hiện lý do và không có nút «Thử lại» khi lần gửi hỏng. Việc này vẫn được kiểm ở bài trên trình duyệt thật.
  Căn cứ: Người dùng không bị ảnh hưởng trực tiếp vì bài trình duyệt thật đã kiểm phần này; chỉ là lưới bảo vệ ở tầng bảng mỏng hơn lời hứa, và bổ sung sau cũng rẻ.
  file: `src/modules/contacts/ui/dong-hop-xoa.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp nhưng ma trận có ô trùng): ô «chờ trong hộp» chạy đúng như ô «Thôi sau câu trả lời» (r1)**
  Người dùng thấy gì: Một số ô trong bảng kiểm tra chạy trùng nhau nên số ô tuyên bố nhiều hơn số trường hợp khác nhau thật. Người dùng không thấy gì khác đi trên màn.
  Căn cứ: Không ảnh hưởng người dùng và không làm lọt lỗi nào; chỉ làm con số báo cáo hơi đẹp hơn thực tế, còn gỡ trùng thì tốn công đổi cả bảng đã được chủ kho chốt.
  file: `src/modules/contacts/ui/dong-hop-xoa.test.tsx`
  severity: medium
  Đề xuất: wont-fix

- **Hình dạng 4 (không ghim thông điệp): phép «đỏ trên main» (E7d) coi mọi trạng thái khác passed là đỏ, không xét lý do đỏ (r1)**
  Người dùng thấy gì: Phép kiểm «bài đỏ khi bỏ bản sửa» chỉ xét có đỏ hay không, không xét đỏ có đúng lý do. Một bài có thể đỏ vì lỗi khác mà vẫn được tính là chứng minh bản sửa.
  Căn cứ: Không ảnh hưởng người dùng; chỉ làm bằng chứng «bài này bắt đúng lỗi» yếu hơn, ghi lại như hạn chế đã biết là đủ.
  file: `_acceptance/dong-hop-xoa-ca-lop/rang/do-tren-main.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên lớp, đo điểm): E6 hứa bốn phiên thật T, P, K, S nhưng bài e2e chỉ có T và P (r1)**
  Người dùng thấy gì: Trên trình duyệt thật chỉ thử với Trưởng nhóm và Đầu chủ, chưa thử Đầu khách và Quản trị sàn khi hỏi «đã xoá chưa». Hai vai này vẫn được kiểm ở tầng dữ liệu.
  Căn cứ: Quyền của cả bốn vai đã được kiểm ở tầng cơ sở dữ liệu nên nguy cơ lộ dữ liệu thấp; thêm hai phiên thật vào bài trình duyệt là việc nhỏ có thể làm sau.
  file: `tests/e2e-db/dong-hop-xoa.spec.ts`
  severity: low
  Đề xuất: known-limits

## Chưa adversarial-verify (refuter chết)

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
