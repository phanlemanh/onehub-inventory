# Review findings: khoa-nguoi-ban-giao (round 4)

## Trong hợp đồng

(không có)

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **New handover walk in the button guard drops the file's no-write guard (gacGhi/ghiProblem)**
  Người dùng thấy gì: Bài kiểm tự động duyệt qua hai hộp Bàn giao và Hoàn tác không tự báo nếu lỡ bấm nút xác nhận. Người dùng không bị ảnh hưởng, chỉ là lưới an toàn của đội làm sản phẩm kém chặt hơn một chút.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu thật vì chỉ liên quan đến bài kiểm nội bộ, và có thể bổ sung sau mà không cần sửa sản phẩm.
  file: `tests/e2e-db/may-giu-nut.spec.ts`
  severity: low
  Đề xuất: known-limits

- **evals.yaml E9 and E16 still name «Bàn giao» as the dialog submit after round 4 renamed it «Xác nhận bàn giao»**
  Người dùng thấy gì: Tài liệu kiểm thử còn gọi nút xác nhận là «Bàn giao» trong khi nút trên màn hình là «Xác nhận bàn giao». Người dùng không thấy khác, chỉ người chấm có thể bị bối rối khi đối chiếu.
  Căn cứ: Người dùng cuối không bị ảnh hưởng và không mất dữ liệu. Chữ lệch này chỉ gây nhầm lẫn khi chấm và sửa rất rẻ.
  file: `_acceptance/khoa-nguoi-ban-giao/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **E6 and E9 now run tests/e2e-db/may-giu-nut.spec.ts, but their `paths` do not list that file**
  Người dùng thấy gì: Nếu bài kiểm nút được sửa sau này, hệ thống có thể không tự đánh dấu hai phép đo liên quan là cần chạy lại. Người dùng không thấy gì ở sản phẩm.
  Căn cứ: Không ảnh hưởng người dùng. Rủi ro chỉ là bỏ sót một lần chạy lại về sau, và đội phát hiện được khi chạy toàn bộ bài kiểm.
  file: `_acceptance/khoa-nguoi-ban-giao/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **Assertion âm-tính-một-mình (hình dạng 4): E6 dựa vào 'nut CompanyAdmin' để đo hộp Khoá theo luật AC-7, nhưng ca này không có đối chứng dương nào cho thấy hộp Khoá đã được đi qua**
  Người dùng thấy gì: Bài kiểm về chữ nút trong hộp Khoá có thể báo xanh dù thật ra chưa mở hộp đó. Nếu sau này nút gửi của hộp Khoá bị đặt trùng chữ với nút mở thì có thể không ai biết.
  Căn cứ: Hậu quả chỉ là một lỗi chữ nút có thể lọt qua, người dùng tự thấy và báo lại được, không mất dữ liệu. Việc bổ sung phép đối chứng có thể làm riêng sau.
  file: `_acceptance/khoa-nguoi-ban-giao/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **The identity module now writes the listings and contacts tables, but the dependency is not declared in modules.yaml and no decision page records it (r3)**
  Người dùng thấy gì: Người dùng không thấy gì khác: khoá và bàn giao vẫn chạy đúng. Chỉ là sơ đồ ghi chép ai được phép sửa dữ liệu của ai chưa cập nhật, nên người sửa code sau này dễ bị bất ngờ.
  Căn cứ: Không ảnh hưởng người dùng và không mất dữ liệu; chỉ là thiếu ghi chép, bổ sung sau rẻ và không rủi ro.
  file: `db/migrations/038_khoa_nguoi_ban_giao.sql`
  severity: medium
  Đề xuất: known-limits

- **Handover and undo dialogs say «Đóng hộp để thấy dòng mới» after a stale refusal, but closing them never reloads the list (r3 · tệp đã đổi)**
  Người dùng thấy gì: Khi hai người cùng thao tác một dòng, người đến sau thấy câu bảo đóng hộp để thấy dòng mới, nhưng đóng xong dòng vẫn như cũ và bị từ chối lại. Họ phải tải lại cả trang mới thoát.
  Căn cứ: Không mất hay lộ dữ liệu, chỉ gây khó chịu hiếm gặp; người dùng tự thoát bằng cách tải lại trang.
  file: `src/app/(app)/settings/handover/handover-dialog.tsx`
  severity: medium
  Đề xuất: known-limits

- **Lock dialog and unlock button show «Đóng hộp để thấy dòng mới» for a stale row but never reload the members list (r3 · tệp đã đổi)**
  Người dùng thấy gì: Nếu người khác vừa khoá hoặc mở khoá cùng thành viên, quản trị sàn thấy câu báo dòng đã đổi nhưng dòng trên màn vẫn cũ và nút vẫn lỗi cho đến khi tải lại trang.
  Căn cứ: Dữ liệu không bị hỏng, tình huống hiếm (hai quản trị cùng lúc) và tải lại trang là xong.
  file: `src/app/(app)/settings/members/member-dialogs.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2 — Fixture viết tay đúng khuôn bên đọc: cảnh dựng của bài DB chèn tay căn và dòng phụ thay vì rút từ bên ghi thật (r3)**
  Người dùng thấy gì: Người dùng không thấy ảnh hưởng ngay; chỉ là bài kiểm bàn giao và hoàn tác chạy trên dữ liệu dựng tay nên có thể bỏ sót lỗi chỉ xuất hiện với dữ liệu sản phẩm thật tạo ra.
  Căn cứ: Không tác động trực tiếp người dùng; rủi ro là bỏ sót lỗi sau này, và dựng lại cảnh kiểm khá tốn công.
  file: `tests/db/khoa-ban-giao-scene.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 — Tuyên quét lớp nhưng không có ma trận viết trước: 'axe-sang-toi' kiểm 'thiếu ảnh' trên chính danh sách nó vừa ghi (r3 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng; bài kiểm có thể không báo nếu thiếu một ảnh minh chứng màn hình cần có.
  Căn cứ: Chỉ là bằng chứng nghiệm thu có thể thiếu mà không ai biết; không mất dữ liệu và bổ sung ảnh sau rất rẻ.
  file: `tests/e2e-db/khoa-ban-giao.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 — Assertion âm tính một mình: 'khong-quyen-khong-giu-khoa-san' không có đối chứng dương cho đầu dò khoá tư vấn (r3)**
  Người dùng thấy gì: Người dùng không thấy gì; chỉ là một bài kiểm có thể luôn xanh dù người không đủ quyền có làm kẹt thao tác khoá của sàn hay không.
  Căn cứ: Không có hậu quả trực tiếp với người dùng; thêm đối chứng sau rẻ, rủi ro chỉ là bỏ sót lỗi hiếm.
  file: `tests/db/khoa-ban-giao.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 — Assertion âm tính một mình: 'nut-theo-vai' kiểm vắng nút Khoá/Mở khoá mà không có đối chứng dương trong cùng ca (r3 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng; bài kiểm có thể vẫn xanh nếu nhãn nút đổi và nút biến mất nhầm với Quản trị sàn.
  Căn cứ: Hậu quả rất nhẹ vì phần dương của nút đã được kiểm ở chỗ khác; sửa tốn công hơn lợi ích.
  file: `tests/e2e-db/khoa-ban-giao.spec.ts`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 4 — Assertion âm tính một mình: chặn update/delete trên admin_events dùng rejects.toThrow() không ghim thông điệp (r3)**
  Người dùng thấy gì: Người dùng không thấy gì; bài kiểm chặn sửa xoá nhật ký quản trị có thể xanh vì một lý do khác ngoài việc bị từ chối quyền.
  Căn cứ: Không gây mất dữ liệu hiện tại; thắt chặt bài kiểm sau rẻ nhưng chưa cấp bách.
  file: `tests/db/khoa-ban-giao.db.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 2 — Fixture viết tay đúng khuôn bên đọc: leftFixture chèn tay một lần bàn giao 0 căn 0 khách mà bên ghi thật từ chối (r3)**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng; bài kiểm bảng quyền dùng một lần bàn giao rỗng mà sản phẩm thật không tạo ra.
  Căn cứ: Không tác động người dùng và không che lỗi nào đã biết; sửa tốn công hơn hậu quả.
  file: `tests/db/bang-quyen.db.test.ts`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 1 — Đo chỉ dẫn thay vì đầu ra: 'cửa' của activateListing trong danh sách cửa chỉ gọi lại app.allowed (r3)**
  Người dùng thấy gì: Người dùng không thấy gì ngay; chưa được kiểm chắc rằng người đã bị khoá không thể đưa căn lên trạng thái đang bán qua đường thật của nó.
  Căn cứ: Rủi ro là bỏ sót một đường lọt cho người đã khoá, nhưng luật quyền đã được đo ở các chiều khác; thêm phép đo sau không đắt.
  file: `tests/db/khoa-ban-giao-scene.ts`
  severity: low
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 4/4 lỗi rơi vào file không bộ đo nào phủ (tests/e2e-db/may-giu-nut.spec.ts, _acceptance/khoa-nguoi-ban-giao/evals.yaml, _acceptance/khoa-nguoi-ban-giao/rang/chay.sh) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
