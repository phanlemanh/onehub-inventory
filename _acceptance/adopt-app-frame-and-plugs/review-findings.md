# Review findings: adopt-app-frame-and-plugs (round 2)

## Trong hợp đồng

Không có finding nào map được vào AC.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **khuon-nap.json còn ghim bản cũ của app-frame.md, nên bước chấm khuôn của kit trên nhánh này vẫn đọc trang cũ (app-shell / khe screens) và xanh rỗng**
  Người dùng thấy gì: Trên nhánh này, nếu ai bỏ một khe của khung ứng dụng thì bước kiểm khuôn vẫn báo xanh, nên lỗi có thể lọt qua. Hiện chưa có mã nào bị đổi nên chưa ai gặp hậu quả.
  Căn cứ: Nhánh chỉ đổi tài liệu, không đổi giao diện chạy, và sau khi gộp vào nhánh chính thì tệp ghim hết tác dụng, nên rủi ro nhẹ và tự hết; chạy lại bước ghim là sửa được rẻ.
  file: `_acceptance/adopt-app-frame-and-plugs/khuon-nap.json`
  severity: medium
  Đề xuất: known-limits

- **Hai mục ngày 2026-12-12 nằm trên các mục ngày 2026-12-14, trái quy ước «newest first» của tệp**
  Người dùng thấy gì: Người đọc ghi chú thay đổi của hệ thống thiết kế sẽ thấy hai mục cũ hơn nằm trên cùng và có thể tưởng đó là thay đổi mới nhất.
  Căn cứ: Chỉ gây nhầm khi đọc, không mất hay lộ dữ liệu, không ảnh hưởng người dùng cuối, và đổi lại thứ tự sau này rất rẻ.
  file: `design/release-notes.md`
  severity: low
  Đề xuất: known-limits

- **khuon-nap.json vẫn ghim bản cũ của trang app-frame, nên bước chấm khuôn của kit trên nhánh này đọc khuôn `app-shell` và khe `screens` đã bị thay**
  Người dùng thấy gì: Trên nhánh này, bước kiểm khuôn của khung ứng dụng chấm theo trang đã cũ, nên có thể báo xanh dù một khe bị bỏ. Chưa có thay đổi mã nào nên chưa có kết quả sai thực tế.
  Căn cứ: Ảnh hưởng nhỏ và chỉ trong lúc nhánh còn mở; người dùng cuối không gặp, và chạy lại bước ghim là khắc phục ngay.
  file: `_acceptance/adopt-app-frame-and-plugs/khuon-nap.json`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 3 (assert chuỗi có mặt thay vì quan hệ): phép đo rules vẫn xanh với câu cấm dùng kỹ năng nằm ngoài danh sách từ phủ định**
  Người dùng thấy gì: Nếu sau này ai viết lại luật thành câu cấm dùng kỹ năng bằng cách diễn đạt lạ, phép kiểm vẫn báo xanh và tác tử dựng màn có thể bị dặn ngược mà không ai hay.
  Căn cứ: Nội dung hiện tại đúng, chỉ phép kiểm có kẽ hở với cách viết hiếm gặp; không mất dữ liệu và việc siết lại có thể làm sau khi gặp thực tế.
  file: `_acceptance/adopt-app-frame-and-plugs/rang/kiem.mjs`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): AFTER_THE_FRAME thiếu hai bước sau khung của framePart, và ba mục trong danh sách chưa ca nào chạy qua**
  Người dùng thấy gì: Trong vài tình huống hiếm của kho, phép kiểm có thể báo đỏ sai và làm người duyệt mất thời gian tìm một lỗi không có.
  Căn cứ: Chỉ gây báo động giả ở các trạng thái chưa xảy ra, không làm lọt lỗi thật, người dùng cuối không gặp và có thể tự gỡ bằng cách chạy lại sau khi chỉnh danh sách.
  file: `_acceptance/adopt-app-frame-and-plugs/rang/kiem.mjs`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay thay vì rút từ nguồn thật): mọi ca đỏ của «shape now» đưa danh sách tệp qua cờ --now-files, đường đọc HEAD bằng git chưa từng thấy đỏ**
  Người dùng thấy gì: Phép kiểm xem commit đang chấm có chạm vào mã sản phẩm hay không chưa được thử đỏ bằng commit thật, nên nếu cách đọc commit hỏng thì có thể không ai biết.
  Căn cứ: Chỉ là độ tin cậy của công cụ kiểm trong hồ sơ này, không ảnh hưởng người dùng cuối, và phát hiện này mới đọc từ code chứ chưa chứng minh có lỗi.
  file: `_acceptance/adopt-app-frame-and-plugs/rang/hai-chieu.mjs`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
