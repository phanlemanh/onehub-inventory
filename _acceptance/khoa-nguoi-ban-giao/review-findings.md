# Review findings: khoa-nguoi-ban-giao (round 3)

## Trong hợp đồng

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **The identity module now writes the listings and contacts tables, but the dependency is not declared in modules.yaml and no decision page records it**
  Người dùng thấy gì: Người dùng không thấy gì khác: khoá và bàn giao vẫn chạy đúng. Chỉ là sơ đồ ghi chép ai được phép sửa dữ liệu của ai chưa cập nhật, nên người sửa code sau này dễ bị bất ngờ.
  Căn cứ: Không ảnh hưởng người dùng và không mất dữ liệu; chỉ là thiếu ghi chép, bổ sung sau rẻ và không rủi ro.
  file: `db/migrations/038_khoa_nguoi_ban_giao.sql`
  severity: medium
  Đề xuất: known-limits

- **Handover and undo dialogs say «Đóng hộp để thấy dòng mới» after a stale refusal, but closing them never reloads the list**
  Người dùng thấy gì: Khi hai người cùng thao tác một dòng, người đến sau thấy câu bảo đóng hộp để thấy dòng mới, nhưng đóng xong dòng vẫn như cũ và bị từ chối lại. Họ phải tải lại cả trang mới thoát.
  Căn cứ: Không mất hay lộ dữ liệu, chỉ gây khó chịu hiếm gặp; người dùng tự thoát bằng cách tải lại trang.
  file: `src/app/(app)/settings/handover/handover-dialog.tsx`
  severity: medium
  Đề xuất: known-limits

- **Lock dialog and unlock button show «Đóng hộp để thấy dòng mới» for a stale row but never reload the members list**
  Người dùng thấy gì: Nếu người khác vừa khoá hoặc mở khoá cùng thành viên, quản trị sàn thấy câu báo dòng đã đổi nhưng dòng trên màn vẫn cũ và nút vẫn lỗi cho đến khi tải lại trang.
  Căn cứ: Dữ liệu không bị hỏng, tình huống hiếm (hai quản trị cùng lúc) và tải lại trang là xong.
  file: `src/app/(app)/settings/members/member-dialogs.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2 — Fixture viết tay đúng khuôn bên đọc: cảnh dựng của bài DB chèn tay căn và dòng phụ thay vì rút từ bên ghi thật**
  Người dùng thấy gì: Người dùng không thấy ảnh hưởng ngay; chỉ là bài kiểm bàn giao và hoàn tác chạy trên dữ liệu dựng tay nên có thể bỏ sót lỗi chỉ xuất hiện với dữ liệu sản phẩm thật tạo ra.
  Căn cứ: Không tác động trực tiếp người dùng; rủi ro là bỏ sót lỗi sau này, và dựng lại cảnh kiểm khá tốn công.
  file: `tests/db/khoa-ban-giao-scene.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 — Tuyên quét lớp nhưng không có ma trận viết trước: 'axe-sang-toi' kiểm 'thiếu ảnh' trên chính danh sách nó vừa ghi**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng; bài kiểm có thể không báo nếu thiếu một ảnh minh chứng màn hình cần có.
  Căn cứ: Chỉ là bằng chứng nghiệm thu có thể thiếu mà không ai biết; không mất dữ liệu và bổ sung ảnh sau rất rẻ.
  file: `tests/e2e-db/khoa-ban-giao.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 — Assertion âm tính một mình: 'khong-quyen-khong-giu-khoa-san' không có đối chứng dương cho đầu dò khoá tư vấn**
  Người dùng thấy gì: Người dùng không thấy gì; chỉ là một bài kiểm có thể luôn xanh dù người không đủ quyền có làm kẹt thao tác khoá của sàn hay không.
  Căn cứ: Không có hậu quả trực tiếp với người dùng; thêm đối chứng sau rẻ, rủi ro chỉ là bỏ sót lỗi hiếm.
  file: `tests/db/khoa-ban-giao.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 — Assertion âm tính một mình: 'nut-theo-vai' kiểm vắng nút Khoá/Mở khoá mà không có đối chứng dương trong cùng ca**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng; bài kiểm có thể vẫn xanh nếu nhãn nút đổi và nút biến mất nhầm với Quản trị sàn.
  Căn cứ: Hậu quả rất nhẹ vì phần dương của nút đã được kiểm ở chỗ khác; sửa tốn công hơn lợi ích.
  file: `tests/e2e-db/khoa-ban-giao.spec.ts`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 4 — Assertion âm tính một mình: chặn update/delete trên admin_events dùng rejects.toThrow() không ghim thông điệp**
  Người dùng thấy gì: Người dùng không thấy gì; bài kiểm chặn sửa xoá nhật ký quản trị có thể xanh vì một lý do khác ngoài việc bị từ chối quyền.
  Căn cứ: Không gây mất dữ liệu hiện tại; thắt chặt bài kiểm sau rẻ nhưng chưa cấp bách.
  file: `tests/db/khoa-ban-giao.db.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 2 — Fixture viết tay đúng khuôn bên đọc: leftFixture chèn tay một lần bàn giao 0 căn 0 khách mà bên ghi thật từ chối**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng; bài kiểm bảng quyền dùng một lần bàn giao rỗng mà sản phẩm thật không tạo ra.
  Căn cứ: Không tác động người dùng và không che lỗi nào đã biết; sửa tốn công hơn hậu quả.
  file: `tests/db/bang-quyen.db.test.ts`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 1 — Đo chỉ dẫn thay vì đầu ra: 'cửa' của activateListing trong danh sách cửa chỉ gọi lại app.allowed**
  Người dùng thấy gì: Người dùng không thấy gì ngay; chưa được kiểm chắc rằng người đã bị khoá không thể đưa căn lên trạng thái đang bán qua đường thật của nó.
  Căn cứ: Rủi ro là bỏ sót một đường lọt cho người đã khoá, nhưng luật quyền đã được đo ở các chiều khác; thêm phép đo sau không đắt.
  file: `tests/db/khoa-ban-giao-scene.ts`
  severity: low
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 2/10 lỗi rơi vào file không bộ đo nào phủ (tests/db/khoa-ban-giao-scene.ts) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
