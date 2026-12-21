# Review findings: du-an-cho-khop (round 3)

## Trong hợp đồng

Không có finding nào map được vào AC ở vòng này.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **The Settings data still reads and sends every catalog project, which no screen uses any more**
  Người dùng thấy gì: Mỗi lần mở Cài đặt, máy vẫn tải cả danh sách dự án của danh mục mà không màn nào dùng nữa. Người dùng không thấy sai gì, chỉ có thể mở hơi chậm khi danh mục lớn.
  Căn cứ: Hậu quả nhẹ: không mất hay lộ dữ liệu, chỉ tốn một chút thời gian tải, và danh mục hiện chỉ có vài dự án; dọn lại sau rẻ.
  file: `src/modules/company-config/store.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 1 (đo bản ghi thay vì đầu ra): cau-do.py chứng «câu đỏ nào cũng có ca phá nói ra nó» bằng cách đọc tệp chứng đã commit, không chạy ca phá nào**
  Người dùng thấy gì: Phép kiểm nội bộ nói rằng mọi bài kiểm đỏ đều có ca phá chứng minh, nhưng nó chỉ đọc bản ghi cũ. Nếu ai đó sửa bài kiểm sau này, phép kiểm vẫn báo xanh dù không còn đúng. Người dùng cuối không bị ảnh hưởng.
  Căn cứ: Chỉ làm yếu lưới an toàn của đội làm việc chứ không ảnh hưởng người dùng; không mất dữ liệu, và có thể siết lại ở một hàng riêng khi cần.
  file: `_acceptance/du-an-cho-khop/rang/cau-do.py`
  severity: medium
  Đề xuất: known-limits

- **ontology/actions.yaml không khai hai cửa API mới của assignPendingUnitProject (r2 · tệp đã đổi)**
  Người dùng thấy gì: Hai chỗ thêm và sửa căn cũng hỏi quyền gán dự án, nhưng bảng quyền không ghi nên không có phép đo riêng cho hai chỗ này. Người dùng không thấy gì khác, quyền vẫn được kiểm khi dùng.
  Căn cứ: Hành vi đúng và quyền vẫn được kiểm; chỉ thiếu ghi chép trong tài liệu quyền, nên hậu quả nhẹ và bổ sung sau rẻ.
  file: `ontology/actions.yaml`
  severity: medium
  Đề xuất: known-limits

- **readLayer vẫn đọc và gửi toàn bộ dự án danh mục dù màn không còn dùng (r2 · tệp đã đổi)**
  Người dùng thấy gì: Mỗi lần mở Cài đặt, máy vẫn tải một danh sách dự án mà màn không dùng nữa, nên mở chậm hơn một chút.
  Căn cứ: Chỉ tốn một ít dữ liệu tải thêm, không sai kết quả hay lộ dữ liệu, và dọn đi sau này rất rẻ.
  file: `src/modules/company-config/store.ts`
  severity: low
  Đề xuất: known-limits

- **Thêm căn kèm dự án rơi vào căn danh mục thì không đọc loại căn của danh mục (r2 · tệp đã đổi)**
  Người dùng thấy gì: Khi gọi thẳng cửa thêm căn kèm dự án và căn đó có trong danh mục, tầng và số phòng ngủ có thể bị bỏ mà không báo. Giao diện hiện nay không gặp lỗi này.
  Căn cứ: Chỉ lộ với người gọi thẳng cửa kỹ thuật, không lộ qua màn hình; dữ liệu bị bỏ nhưng nhập lại được ở hồ sơ căn.
  file: `src/modules/listings/add-listing.ts`
  severity: low
  Đề xuất: known-limits

- **Thêm căn kèm dự án mà căn rơi vào căn danh mục: tầng và số phòng ngủ đã gửi bị bỏ im lặng, vẫn trả 201 (r2 · tệp đã đổi)**
  Người dùng thấy gì: Gọi thẳng cửa thêm căn kèm dự án với căn của danh mục thì tầng và số phòng ngủ có thể mất mà vẫn báo thành công. Trên màn hình người dùng không gặp.
  Căn cứ: Chỉ ảnh hưởng người gọi thẳng cửa kỹ thuật, nhập lại được, không lộ dữ liệu giữa các sàn.
  file: `src/modules/listings/add-listing.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình): E7 đo «Đầu khách không có ô Dự án» mà không chứng hồ sơ đã vào chế độ sửa (r2 · tệp đã đổi)**
  Người dùng thấy gì: Bài kiểm có thể báo xanh dù chưa chắc đã thử đúng trường hợp Đầu khách mở chế độ sửa. Người dùng không thấy gì khác ngay.
  Căn cứ: Chỉ làm bài kiểm kém chắc, hành vi thật chưa sai; củng cố bài kiểm sau là việc rẻ.
  file: `tests/e2e-db/du-an-cho-khop.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (chuỗi có mặt thay cho quan hệ): E6 chỉ đếm bản chép có chứa tên dự án, không nối tên với đúng căn (r2 · tệp đã đổi)**
  Người dùng thấy gì: Bài kiểm có thể không bắt được trường hợp bản gửi khách ghi nhầm dự án giữa hai căn. Chưa có bằng chứng lỗi thật xảy ra.
  Căn cứ: Rủi ro nằm ở khả năng bắt lỗi về sau, hiện chưa có lỗi thật, và siết bài kiểm sau rẻ.
  file: `tests/e2e-db/du-an-cho-khop.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (không ghim đúng thông điệp): hai trong ba câu đỏ của E8 không bao giờ in ra được (r2 · tệp đã đổi)**
  Người dùng thấy gì: Một số câu báo lỗi ghi trong hồ sơ không khớp với câu bài kiểm thật in ra, nên công cụ chấm có thể không nhận ra khi bài đỏ. Người dùng không bị ảnh hưởng.
  Căn cứ: Chỉ ảnh hưởng công cụ kiểm nội bộ, không chạm người dùng, sửa sau rất rẻ.
  file: `tests/db/du-an-cho-khop.db.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên lớp, chỉ có điểm-case): phần lớn chiều đỏ khai trong evals.yaml không có ca phá (r2 · tệp đã đổi)**
  Người dùng thấy gì: Nhiều kiểu lỗi đã khai chưa có ca thử cố tình phá để chứng minh bài kiểm bắt được. Người dùng không thấy khác, nhưng độ tin cậy của bộ kiểm thấp hơn lời khai.
  Căn cứ: Không có lỗi thật đối với người dùng; bổ sung ca phá dần sau tốn công nhưng không gấp.
  file: `_acceptance/du-an-cho-khop/rang/pha-do.py`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay lệch bên ghi): hộp gán được thử với mã trạng thái cửa thật không trả (r2 · tệp đã đổi)**
  Người dùng thấy gì: Bài kiểm hộp gán dùng một mã lỗi khác với mã máy chủ thật trả. Người dùng hiện không bị ảnh hưởng.
  Căn cứ: Chỉ có thể gây hại nếu sau này màn phân nhánh theo mã lỗi; sửa bài kiểm rẻ.
  file: `tests/du-an-cho-khop-gan.test.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (không ghim thông điệp): câu từ chối dưới ô Dự án chỉ được so là «có chữ» (r2 · tệp đã đổi)**
  Người dùng thấy gì: Bài kiểm chỉ xác nhận có một câu hiện ra, chưa chắc đúng câu cho từng lý do từ chối. Người dùng chưa thấy lỗi nào.
  Căn cứ: Chưa có câu sai thật; nếu sau này lẫn câu thì người dùng chỉ thấy lời giải thích lệch, không mất dữ liệu.
  file: `tests/du-an-cho-khop-man.test.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 1 (đo mã nguồn thay vì đầu ra): «cùng một khối với ô Mã căn» được so bằng cách đọc tệp .tsx (r2 · tệp đã đổi)**
  Người dùng thấy gì: Bài kiểm so hai ô Dự án và Mã căn bằng cách đọc mã chứ không so giao diện thật, nên có thể bỏ sót khi hai ô trông khác nhau.
  Căn cứ: Chưa có bằng chứng hai ô khác nhau với người dùng; lệch giao diện nếu có thì thấy ngay bằng mắt và sửa nhẹ.
  file: `tests/du-an-cho-khop-o.test.tsx`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
