# Review findings: cot-thu-hai-chi-noi-chon (round 2)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

Không có.

- **Status-filter helpers duplicated: a third STATUS_FIELD and a second way to drop the status filter (r1)**
  Người dùng thấy gì: Người dùng không thấy khác biệt. Chỉ là cùng một quy tắc lọc trạng thái được viết ở hai chỗ, về sau sửa một chỗ có thể quên chỗ kia.
  Căn cứ: Không ảnh hưởng người dùng hôm nay, không mất dữ liệu, và dọn sau này rẻ nên chấp nhận và ghi vết.
  file: `src/modules/listings/ui/status-strip.tsx`
  severity: low
  Đề xuất: wont-fix

- **Status shortcut code left dead after the column's status group was removed (r1)**
  Người dùng thấy gì: Người dùng không thấy gì. Còn sót một đoạn xử lý lối tắt trạng thái không còn được cột gọi tới.
  Căn cứ: Không có hậu quả nhìn thấy được, không mất dữ liệu, dọn lúc nào cũng được nên không cần mở việc riêng.
  file: `src/modules/listings/ui/inventory-rows.ts`
  severity: low
  Đề xuất: wont-fix

- **Frame ledger still says the frame shows SavedView after its actions were emptied (r1)**
  Người dùng thấy gì: Người dùng không thấy gì khác. Sổ thiết kế vẫn ghi cột thứ hai hiển thị góc nhìn đã lưu trong khi thực tế cột chỉ còn nơi chốn.
  Căn cứ: Chỉ là ghi chép thiết kế lệch với thực tế, không ảnh hưởng màn hình, sửa một dòng bất cứ lúc nào.
  file: `design/screens/_shared.yaml`
  severity: low
  Đề xuất: known-limits

- **TouchTarget's doc comment is cut off from the component by the new KIND_CLASS constant (r1)**
  Người dùng thấy gì: Người dùng không thấy gì. Chỉ là phần chú thích của nút chạm không hiện trong trình soạn code.
  Căn cứ: Không ảnh hưởng sản phẩm, không mất dữ liệu, và sửa chỉ là đổi chỗ một dòng khi tiện tay.
  file: `src/components/candidate/touch-target.tsx`
  severity: low
  Đề xuất: wont-fix

- **A cancelled column drag leaves the dragged width on screen without saving it (r1)**
  Người dùng thấy gì: Nếu việc kéo mép cột bị ngắt giữa chừng, cột vẫn hiện bề rộng vừa kéo nhưng không được lưu. Lần tải lại sau cột quay về bề rộng cũ.
  Căn cứ: Hiếm gặp, nhẹ, không mất dữ liệu, và người dùng tự kéo lại được; sửa không đắt nhưng không chặn bàn giao.
  file: `src/components/templates/app-shell/second-column.tsx`
  severity: low
  Đề xuất: known-limits

- **Before hydration the grid is drawn taller than the screen because the toolbar row left the fixed height (r1)**
  Người dùng thấy gì: Khi trang vừa mở, bảng có thể cao hơn màn hình khoảng một dòng rồi giật lại ngay khi trang tải xong. Chân trang thoáng bị đẩy khuất.
  Căn cứ: Chỉ giật nhẹ trong chốc lát rồi tự về đúng, không mất dữ liệu, tải lại không làm nặng thêm; cần xử lý chiều cao ban đầu nên sửa vừa phải.
  file: `src/components/candidate/data-region.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): bài đơn vị E1 «places only» dùng nhóm dự án viết tay thay vì geoSections thật (r1)**
  Người dùng thấy gì: Màn hình đúng như hợp đồng, nhưng một bài kiểm tra cột chỉ nơi chốn lấy dữ liệu viết tay nên có thể không báo đỏ nếu danh sách dự án thật bị lẫn mục lạ.
  Căn cứ: Không ảnh hưởng người dùng hôm nay, chỉ giảm độ tin của lưới an toàn; bài e2e vẫn đo trang thật nên chấp nhận được.
  file: `tests/cot-thu-hai-chi-noi-chon.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 1 (đo chỉ dẫn/trạng thái trung gian thay vì đầu ra): «chip giữ góc nhìn đang mở» đo object view của hook, không đo ?view= trên đường dẫn hay dấu của nút «Góc nhìn» (r1)**
  Người dùng thấy gì: Nếu bấm thẻ trạng thái làm mất góc nhìn đang mở trên đường dẫn, bài kiểm tra hiện tại có thể vẫn xanh nên lỗi đó khó bị bắt sớm.
  Căn cứ: Là lỗ hổng của lưới kiểm tra chứ chưa phải lỗi người dùng thấy, và có thể bổ sung phép đo sau mà không đụng sản phẩm.
  file: `tests/cot-thu-hai-chi-noi-chon.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét ma trận nhưng không có bài đếm viết trước): E3/E6/E7/E8 không đếm ca, và chốt «0 ca chạy» của chay.sh được các bài sinh đôi thuần làm thoả (r1)**
  Người dùng thấy gì: Bộ kiểm có thể báo xanh dù một số ca đo thật bị bỏ qua, nên một khổ màn hình rơi mất sẽ không bị phát hiện.
  Căn cứ: Không ảnh hưởng người dùng trực tiếp, nhưng làm yếu độ tin của bộ nghiệm thu; sửa cần thêm bài đếm nên ghi lại để làm riêng.
  file: `_acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (assert «chuỗi có mặt» khi lời hứa là quan hệ): red_first của E8 chỉ grep một lần mỗi thông điệp, không ghim L1/L2 ở từng khổ (r1)**
  Người dùng thấy gì: Phép kiểm chứng rằng hai lỗi cũ từng đỏ ở cả hai khổ màn hình chưa chặt, nên có thể xác nhận nhầm khi chỉ một phần lỗi đỏ.
  Căn cứ: Chỉ là bằng chứng quá khứ của bộ kiểm, không đổi gì với người dùng và không mất dữ liệu; mức nhẹ.
  file: `_acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm tính một mình): kiểm «không số đếm» trong cột không có đối chứng dương cho bộ trích, sinh đôi đi vòng qua bộ trích (r1)**
  Người dùng thấy gì: Nếu sau này cột thứ hai lại hiện số đếm theo một dạng lạ như số trong ngoặc, bài kiểm tra hiện tại có thể không phát hiện.
  Căn cứ: Hôm nay cột không có số nên người dùng không bị ảnh hưởng; đây là rủi ro về sau của lưới kiểm tra, nhẹ.
  file: `tests/e2e/app-shell.spec.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): bài «lights the open shortcut by its query» tự nối URL → litStatus thay cho đường nối của trang (r1)**
  Người dùng thấy gì: Nếu trang thôi truyền trạng thái từ đường dẫn vào bảng, bài kiểm tra này vẫn xanh, nhưng bài chạy trên trình duyệt thật vẫn bắt được.
  Căn cứ: Đã có bài trình duyệt thật che phần này nên rủi ro rất thấp, không đáng tốn công sửa.
  file: `tests/app-shell-status-shortcuts.test.tsx`
  severity: low
  Đề xuất: wont-fix

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
