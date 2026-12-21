# Review findings: du-an-cho-khop (round 4)

## Trong hợp đồng

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

Round này không có mục mới; 13 mục của round trước được máy chèn mang nhãn (r3).

- **Thêm căn kèm dự án rơi vào căn danh mục thì không đọc loại căn của danh mục (r2)**
  Người dùng thấy gì: Khi gọi thẳng cửa thêm căn kèm dự án và căn đó có trong danh mục, tầng và số phòng ngủ có thể bị bỏ mà không báo. Giao diện hiện nay không gặp lỗi này.
  Căn cứ: Đã sửa trước vòng 3 (sha ab0d15bf), vòng 3 chấm lại tệp ấy không còn thấy; bài «values typed with a project are kept when the unit turns out to be the catalog's» ở tests/db/du-an-cho-khop.db.test.ts giữ nó, và có ca phá đỏ khi bỏ chỗ sửa.
  file: `src/modules/listings/add-listing.ts`
  severity: low
  Đề xuất: wont-fix

- **Thêm căn kèm dự án mà căn rơi vào căn danh mục: tầng và số phòng ngủ đã gửi bị bỏ im lặng, vẫn trả 201 (r2)**
  Người dùng thấy gì: Gọi thẳng cửa thêm căn kèm dự án với căn của danh mục thì tầng và số phòng ngủ có thể mất mà vẫn báo thành công. Trên màn hình người dùng không gặp.
  Căn cứ: Đã sửa trước vòng 3 (sha ab0d15bf), vòng 3 chấm lại tệp ấy không còn thấy; cùng chỗ sửa với mục trên, cùng bài ở tests/db/du-an-cho-khop.db.test.ts giữ nó.
  file: `src/modules/listings/add-listing.ts`
  severity: low
  Đề xuất: wont-fix

- **The Settings data still reads and sends every catalog project, which no screen uses any more (r3)**
  Người dùng thấy gì: Mỗi lần mở Cài đặt, máy vẫn tải cả danh sách dự án của danh mục mà không màn nào dùng nữa. Người dùng không thấy sai gì, chỉ có thể mở hơi chậm khi danh mục lớn.
  Căn cứ: Hậu quả nhẹ: không mất hay lộ dữ liệu, chỉ tốn một chút thời gian tải, và danh mục hiện chỉ có vài dự án; dọn lại sau rẻ.
  file: `src/modules/company-config/store.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 1 (đo bản ghi thay vì đầu ra): cau-do.py chứng «câu đỏ nào cũng có ca phá nói ra nó» bằng cách đọc tệp chứng đã commit, không chạy ca phá nào (r3)**
  Người dùng thấy gì: Phép kiểm nội bộ nói rằng mọi bài kiểm đỏ đều có ca phá chứng minh, nhưng nó chỉ đọc bản ghi cũ. Nếu ai đó sửa bài kiểm sau này, phép kiểm vẫn báo xanh dù không còn đúng. Người dùng cuối không bị ảnh hưởng.
  Căn cứ: Chỉ làm yếu lưới an toàn của đội làm việc chứ không ảnh hưởng người dùng; không mất dữ liệu, và có thể siết lại ở một hàng riêng khi cần.
  file: `_acceptance/du-an-cho-khop/rang/cau-do.py`
  severity: medium
  Đề xuất: known-limits

- **ontology/actions.yaml không khai hai cửa API mới của assignPendingUnitProject (r2)**
  Người dùng thấy gì: Hai chỗ thêm và sửa căn cũng hỏi quyền gán dự án, nhưng bảng quyền không ghi nên không có phép đo riêng cho hai chỗ này. Người dùng không thấy gì khác, quyền vẫn được kiểm khi dùng.
  Căn cứ: Đúng theo thiết kế (G-1912-266): bảng quyền đọc mỗi cửa là «có một trong các quyền là qua», khai hai cửa ấy thì Quản trị sàn thêm và sửa được căn; hai bài của tests/db/du-an-cho-khop.db.test.ts đo hai cửa ấy hỏi cả hai quyền.
  file: `ontology/actions.yaml`
  severity: medium
  Đề xuất: wont-fix

- **readLayer vẫn đọc và gửi toàn bộ dự án danh mục dù màn không còn dùng (r2)**
  Người dùng thấy gì: Mỗi lần mở Cài đặt, máy vẫn tải một danh sách dự án mà màn không dùng nữa, nên mở chậm hơn một chút.
  Căn cứ: Trùng Ngoài-3 (cùng một chỗ, lượt 2 ghi lại): đi cùng lối với mục ấy.
  file: `src/modules/company-config/store.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình): E7 đo «Đầu khách không có ô Dự án» mà không chứng hồ sơ đã vào chế độ sửa (r2)**
  Người dùng thấy gì: Bài kiểm có thể báo xanh dù chưa chắc đã thử đúng trường hợp Đầu khách mở chế độ sửa. Người dùng không thấy gì khác ngay.
  Căn cứ: Đã sửa trước vòng 3 (sha ab0d15bf), vòng 3 chấm lại tệp ấy không còn thấy; bài kiểm đã siết ở cùng commit, kèm 24 ca phá mới.
  file: `tests/e2e-db/du-an-cho-khop.spec.ts`
  severity: medium
  Đề xuất: wont-fix

- **Hình dạng 3 (chuỗi có mặt thay cho quan hệ): E6 chỉ đếm bản chép có chứa tên dự án, không nối tên với đúng căn (r2)**
  Người dùng thấy gì: Bài kiểm có thể không bắt được trường hợp bản gửi khách ghi nhầm dự án giữa hai căn. Chưa có bằng chứng lỗi thật xảy ra.
  Căn cứ: Đã sửa trước vòng 3 (sha ab0d15bf), vòng 3 chấm lại tệp ấy không còn thấy; bài kiểm đã siết ở cùng commit, kèm 24 ca phá mới.
  file: `tests/e2e-db/du-an-cho-khop.spec.ts`
  severity: medium
  Đề xuất: wont-fix

- **Hình dạng 4 (không ghim đúng thông điệp): hai trong ba câu đỏ của E8 không bao giờ in ra được (r2)**
  Người dùng thấy gì: Một số câu báo lỗi ghi trong hồ sơ không khớp với câu bài kiểm thật in ra, nên công cụ chấm có thể không nhận ra khi bài đỏ. Người dùng không bị ảnh hưởng.
  Căn cứ: Đã sửa trước vòng 3 (sha ab0d15bf), vòng 3 chấm lại tệp ấy không còn thấy; bài kiểm đã siết ở cùng commit, kèm 24 ca phá mới.
  file: `tests/db/du-an-cho-khop.db.test.ts`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 5 (tuyên lớp, chỉ có điểm-case): phần lớn chiều đỏ khai trong evals.yaml không có ca phá (r2)**
  Người dùng thấy gì: Nhiều kiểu lỗi đã khai chưa có ca thử cố tình phá để chứng minh bài kiểm bắt được. Người dùng không thấy khác, nhưng độ tin cậy của bộ kiểm thấp hơn lời khai.
  Căn cứ: Đã sửa trước vòng 3 (sha ab0d15bf), vòng 3 chấm lại tệp ấy không còn thấy; bài kiểm đã siết ở cùng commit, kèm 24 ca phá mới.
  file: `_acceptance/du-an-cho-khop/rang/pha-do.py`
  severity: medium
  Đề xuất: wont-fix

- **Hình dạng 2 (fixture viết tay lệch bên ghi): hộp gán được thử với mã trạng thái cửa thật không trả (r2)**
  Người dùng thấy gì: Bài kiểm hộp gán dùng một mã lỗi khác với mã máy chủ thật trả. Người dùng hiện không bị ảnh hưởng.
  Căn cứ: Đã sửa trước vòng 3 (sha ab0d15bf), vòng 3 chấm lại tệp ấy không còn thấy; bài kiểm đã siết ở cùng commit, kèm 24 ca phá mới.
  file: `tests/du-an-cho-khop-gan.test.tsx`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 4 (không ghim thông điệp): câu từ chối dưới ô Dự án chỉ được so là «có chữ» (r2)**
  Người dùng thấy gì: Bài kiểm chỉ xác nhận có một câu hiện ra, chưa chắc đúng câu cho từng lý do từ chối. Người dùng chưa thấy lỗi nào.
  Căn cứ: Đã sửa trước vòng 3 (sha ab0d15bf), vòng 3 chấm lại tệp ấy không còn thấy; bài kiểm đã siết ở cùng commit, kèm 24 ca phá mới.
  file: `tests/du-an-cho-khop-man.test.tsx`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 1 (đo mã nguồn thay vì đầu ra): «cùng một khối với ô Mã căn» được so bằng cách đọc tệp .tsx (r2)**
  Người dùng thấy gì: Bài kiểm so hai ô Dự án và Mã căn bằng cách đọc mã chứ không so giao diện thật, nên có thể bỏ sót khi hai ô trông khác nhau.
  Căn cứ: Đã sửa trước vòng 3 (sha ab0d15bf), vòng 3 chấm lại tệp ấy không còn thấy; bài kiểm đã siết ở cùng commit, kèm 24 ca phá mới.
  file: `tests/du-an-cho-khop-o.test.tsx`
  severity: low
  Đề xuất: wont-fix

## Chưa adversarial-verify (refuter chết)

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
