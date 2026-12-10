# Review findings: cot-thu-hai-chi-noi-chon (round 7)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **The SavedView definition in ontology still says saved views are items of the App Shell's second column**
  Người dùng thấy gì: Mô tả nội bộ về góc nhìn đã lưu vẫn nói chúng nằm ở cột thứ hai, trong khi màn hình thật đã đưa chúng vào nút «Góc nhìn». Người dùng không thấy gì sai; chỉ người đọc tài liệu khái niệm bị hiểu nhầm.
  Căn cứ: Hậu quả nhẹ vì chỉ là chữ mô tả, không đụng dữ liệu hay màn hình, và có thể sửa sau bất cứ lúc nào bằng một thay đổi nhỏ.
  file: `ontology/entities/SavedView.yaml`
  severity: medium
  Đề xuất: known-limits

- **Circular import between views-button.tsx and save-view-buttons.tsx**
  Người dùng thấy gì: Hai phần của thanh công cụ góc nhìn tham chiếu lẫn nhau trong mã. Người dùng không thấy khác biệt nào, nút vẫn chạy đúng.
  Căn cứ: Không ảnh hưởng người dùng và hiện chạy đúng; chi phí dọn lớn hơn lợi ích ngay lúc này nên chấp nhận và ghi vết.
  file: `src/modules/listings/ui/views-button.tsx`
  severity: low
  Đề xuất: wont-fix

- **A cancelled drag of the column edge leaves the column at the dragged width without saving it**
  Người dùng thấy gì: Nếu việc kéo mép cột bị hệ thống ngắt giữa chừng, cột ở lại bề rộng đang kéo nhưng khi tải lại lại quay về bề rộng cũ. Người dùng thấy cột nhảy bề rộng một lần.
  Căn cứ: Hiếm khi gặp, chỉ lệch bề rộng cột chứ không mất dữ liệu, và người dùng tự khắc phục bằng cách kéo lại hoặc tải lại trang.
  file: `src/components/templates/app-shell/second-column.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 2: fixture viết tay đúng khuôn bên đọc. Đơn vị «places only» của E1 dùng PROJECT tự gõ, không lấy từ geoSections**
  Người dùng thấy gì: Bài kiểm tra cột thứ hai dùng tên dự án gõ tay thay vì dữ liệu thật của sàn, nên có thể không bắt được lỗi nếu tên thật chứa chữ số. Người dùng chưa gặp lỗi nào, chỉ là lưới an toàn mỏng hơn lời hứa.
  Căn cứ: Không có hậu quả trực tiếp cho người dùng hôm nay; rủi ro là một lỗi hiển thị về sau lọt qua bài kiểm tra, và bài kiểm tra có thể bổ sung sau với chi phí vừa phải.
  file: `tests/cot-thu-hai-chi-noi-chon.test.tsx`
  severity: high
  Đề xuất: known-limits

- **Hình dạng 2: bài tự nối địa chỉ với dải thay cho mã thật. «lights the open shortcut by its query» không round-trip qua InventoryGrid**
  Người dùng thấy gì: Bài kiểm tra việc thẻ trạng thái sáng đúng theo đường dẫn tự nối dữ liệu thay vì đi qua bảng hàng thật. Nếu bảng đưa sai bộ lọc cho dải thẻ thì bài kiểm tra này vẫn xanh.
  Căn cứ: Người dùng không bị ảnh hưởng ngay; chỉ là một lỗi thẻ sáng sai về sau có thể không bị bắt sớm, và các bài trình duyệt khác vẫn kiểm phần này.
  file: `tests/app-shell-status-shortcuts.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3: chỉ grep chuỗi có mặt trong khi lời hứa là quan hệ. red_first của E8 không kiểm mỗi thông điệp ghim ở cả hai khổ**
  Người dùng thấy gì: Phần kiểm chứng rằng hai lỗi cũ đã đỏ trước khi sửa chỉ dò sự có mặt của vài câu, không đếm theo từng khổ màn hình. Người dùng không bị ảnh hưởng, chỉ là bằng chứng lỗi cũ kém chặt hơn.
  Căn cứ: Không đụng tới người dùng hay dữ liệu; chỉ làm bằng chứng nội bộ lỏng hơn một chút, và có thể siết lại sau mà không rủi ro.
  file: `_acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
