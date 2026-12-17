# Review findings: xoa-du-lieu-khong-sot (round 5)

## Trong hợp đồng

Không có finding nào.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **The settled erase path repeats the done-or-who-is-due rule that onMore already holds**
  Người dùng thấy gì: Người dùng không thấy gì khác. Hai đoạn mã đang làm cùng một việc nên hôm nay màn hình vẫn đúng, chỉ sau này sửa một nơi mà quên nơi kia thì hai chỗ mới lệch nhau.
  Căn cứ: Không ảnh hưởng người dùng lúc này, không mất dữ liệu, và gộp lại sau rất rẻ khi có dịp sửa vùng này.
  file: `src/modules/contacts/ui/contacts-grid.tsx`
  severity: low
  Đề xuất: wont-fix

- **The pending erase is passed untyped and cast back, when the door already types it**
  Người dùng thấy gì: Người dùng không thấy khác biệt nào. Rủi ro chỉ là sau này đổi dạng kết quả xoá mà công cụ kiểm tra không báo chỗ này.
  Căn cứ: Không gây lỗi hay mất dữ liệu cho người dùng, và việc chặt lại kiểu có thể làm bất cứ lúc nào mà không ảnh hưởng ai.
  file: `src/modules/contacts/ui/erase-dialog.tsx`
  severity: low
  Đề xuất: wont-fix

- **An erase whose answer is lost but which went through, with nobody else due, is announced as «Chưa xoá» (not erased)**
  Người dùng thấy gì: Khi mạng cắt đúng lúc xoá và người này đã bị xoá thật, trưởng nhóm có thể thấy báo «Chưa xoá» dù dữ liệu đã mất, nên có thể nghĩ việc xoá chưa xảy ra. Có khi không thấy thông báo nào.
  Căn cứ: Thông báo sai về việc xoá dữ liệu cá nhân không thể hoàn tác, nhưng chỉ xảy ra khi mạng cắt đúng lúc và không còn ai đến hạn, và tải lại trang hoặc thử xoá lần nữa sẽ cho thấy người này đã không còn.
  file: `src/modules/contacts/ui/contacts-grid.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm tính một mình): kiểm «hàng L rời lưới» bằng not.toContain("[Tên] L ") không bao giờ đỏ, kể cả khi hàng L vẫn còn trên lưới**
  Người dùng thấy gì: Người dùng không thấy lỗi nào ngay. Chỉ là một bài kiểm tự động không bắt được trường hợp liên hệ đã xoá mà vẫn còn hiện trên lưới, nên nếu sau này lỗi ấy xảy ra thì có thể không ai phát hiện sớm.
  Căn cứ: Không ảnh hưởng người dùng hôm nay và không mất dữ liệu, chỉ làm lưới an toàn mỏng hơn ở hai bài; vá lại bài kiểm khá rẻ khi có dịp.
  file: `src/modules/contacts/ui/erase-item.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Esc or «Thôi» during an erase that succeeds can tell the team lead «Chưa xoá: … vừa rời danh sách» (r4 · tệp đã đổi)**
  Người dùng thấy gì: Nếu trưởng nhóm bấm «Thôi» hoặc Esc đúng lúc lệnh xoá đang chạy và lệnh vẫn thành công, màn báo «Chưa xoá» dù tên và số đã bị xoá. Họ có thể tưởng yêu cầu xoá chưa làm được và xoá lại hoặc báo sai cho khách.
  Căn cứ: Lời báo sai về việc xoá dữ liệu cá nhân, nhưng dữ liệu vẫn được xoá đúng và trưởng nhóm tự thấy lại bằng cách tải lại trang; chỉ xảy ra khi bấm đóng đúng lúc đang gửi, nên nên làm thành việc riêng.
  file: `src/modules/contacts/ui/contacts-grid.tsx`
  severity: medium
  Đề xuất: new-contract

- **Closing the erase box while the erase is on its way: when that erase succeeds, the screen says «Chưa xoá» (not erased) (r4 · tệp đã đổi)**
  Người dùng thấy gì: Khi đóng hộp xoá lúc lệnh đang chạy và lệnh thành công, màn nói liên hệ «vừa rời danh sách» thay vì «Đã xoá». Nếu việc đọc lại danh sách cũng lỗi, lưới còn vẽ người đã xoá, nên trưởng nhóm không biết yêu cầu đã xong chưa.
  Căn cứ: Thông báo gây hiểu nhầm nhưng không mất hay lộ dữ liệu, và tải lại trang cho thấy đúng trạng thái; cùng gốc với lỗi trên nên sửa chung trong một việc riêng.
  file: `src/modules/contacts/ui/contacts-grid.tsx`
  severity: high
  Đề xuất: new-contract

- **Shape 5 (claims a whole class, measures only point cases): the scan promises a positive control in every table but plants one in owner_calls only (r1)**
  Người dùng thấy gì: Phép quét tìm số đã xoá ở 30 bảng chỉ được chứng minh là nhìn thấy số ở hai bảng. Nếu một bảng khác giữ số dưới dạng lạ, phép quét có thể bỏ sót mà vẫn báo sạch.
  Căn cứ: Hợp đồng chỉ yêu cầu chứng minh ở bảng liên hệ và hai bảng đã được kiểm, nên rủi ro là sót số ở bảng ít dùng; không làm mất dữ liệu ngay và bổ sung sau không đắt.
  file: `tests/db/xoa-du-lieu-khong-sot.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 2 (fixture written by hand in the reader's shape): the matrix cells for «tải lại trang» re-implement page.tsx instead of running it (r1)**
  Người dùng thấy gì: Các ô thử tải lại trang trong bảng bài thử dùng bản mô phỏng của trang, nên nếu ai đó xoá dòng nối danh sách người đến hạn vào màn, bảng vẫn xanh. Lỗi ấy chỉ bắt được ở bài chạy trên trình duyệt thật.
  Căn cứ: Bài chạy trình duyệt thật vẫn bắt được lỗi này nên người dùng ít khả năng gặp; mất dữ liệu thì không, nhưng sửa cho bảng chạy trang thật khá tốn công.
  file: `src/modules/contacts/ui/erase-paths.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Shape 4 (negative assertion with no control in the same run): the e2e check that nothing of the screen is kept in the browser (r1)**
  Người dùng thấy gì: Bài kiểm tra trình duyệt không giữ bản sao màn Liên hệ có thể báo sạch ngay cả khi nó đọc nhầm chỗ hoặc bỏ sót một khoá. Nếu sau này màn lỡ lưu tên hay số trên máy, bài này có thể không phát hiện.
  Căn cứ: Hiện chưa có dấu hiệu màn lưu gì trên máy và bài đơn vị khác đã có đối chứng cho phần lưu trữ; rủi ro thấp, thêm đối chứng sau rẻ.
  file: `tests/e2e-db/xoa-du-lieu-khong-sot.spec.ts`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
