# Review findings: khoa-nguoi-ban-giao (round 6)

## Trong hợp đồng

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **identity module writes the listings and contacts tables, which other modules own, and no decision records it**
  Người dùng thấy gì: Khi bàn giao, phần Thành viên sửa người giữ căn và người phụ trách khách, nhưng sơ đồ phân quyền giữa các phần mã chưa ghi điều đó. Người dùng không thấy khác biệt nào.
  Căn cứ: Chỉ là chỗ tài liệu thiết kế chưa ghi, không làm sai hay lộ dữ liệu của ai, và đã được chủ kho chọn ghi nhận ở Cổng Bằng chứng 2.
  file: `db/migrations/038_khoa_nguoi_ban_giao.sql`
  severity: medium
  Đề xuất: known-limits

- **Handover copy and the admin log use different words for Listing and Contact, hard-coded and not the labels.yaml labels**
  Người dùng thấy gì: Trên màn Bàn giao và trong Nhật ký quản trị, cùng một loại việc có chỗ gọi là «khách», chỗ gọi là «Liên hệ», nên người đọc nhật ký có thể thấy hai tên cho một thứ.
  Căn cứ: Chỉ lệch chữ, không mất hay lộ dữ liệu, mọi con số vẫn đúng; sửa sau rẻ nhưng không ảnh hưởng việc làm.
  file: `src/app/(app)/settings/handover/copy.ts`
  severity: medium
  Đề xuất: known-limits

- **A stale second undo returns ok with zeros, so the screen shows a success toast although nothing was given back**
  Người dùng thấy gì: Nếu hai Trưởng nhóm cùng hoàn tác một lần bàn giao, người đến sau vẫn thấy thông báo «Đã trả lại» dù không có gì được trả thêm.
  Căn cứ: Dữ liệu không bị sai hay mất, chỉ là câu báo hơi thừa; người dùng tải lại trang là thấy đúng tình trạng.
  file: `db/migrations/039_va_bao_mat_khoa_ban_giao.sql`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (assert âm tính đứng một mình): ảnh chụp «không dòng nào đổi» của nguoi-khoa-bi-chan-moi-cua không bao giờ đỏ được**
  Người dùng thấy gì: Bài kiểm tự động cho việc người đã khoá không sửa được gì có thể báo xanh dù có lỗi, nên một lỗi cho người đã khoá làm đổi dữ liệu có thể lọt qua.
  Căn cứ: Người dùng chưa gặp lỗi nào, đây là lưới an toàn yếu; các lớp chặn khác vẫn đang đóng nên rủi ro thấp, sửa bài kiểm sau không đắt.
  file: `tests/db/khoa-ban-giao.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (thông điệp ghim rỗng): ca phá tự viết lại assert và ghim thông điệp của chính nó, không chạy ca thật; ở bien-khoa và hoan-tac-chi-dong-chua-doi ca thật đỏ với thông điệp khác**
  Người dùng thấy gì: Bài thử phá để chứng minh bài kiểm bắt được lỗi chưa thật sự bắt đúng chỗ đã hứa, nên độ tin cậy của bài kiểm khoá và hoàn tác thấp hơn vẻ ngoài.
  Căn cứ: Không ảnh hưởng trực tiếp người dùng; bài kiểm vẫn đỏ khi làm hỏng, chỉ thông điệp báo khác, sửa sau không gấp.
  file: `tests/db/khoa-ban-giao-pha.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (assert âm tính đứng một mình): nut-theo-vai kiểm «không thấy Khoá/Mở khoá» trên một trang đã bị từ chối, không có đối chứng dương**
  Người dùng thấy gì: Bài kiểm trình duyệt về việc ba vai không thấy nút Khoá có thể xanh chỉ vì trang đã bị chặn, nên không chứng minh được nút bị ẩn theo vai.
  Căn cứ: Quyền vẫn bị chặn ở máy chủ nên người dùng không làm sai được; chỉ là bằng chứng kiểm yếu, sửa sau rẻ.
  file: `tests/e2e-db/khoa-ban-giao.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp nhưng không có ma trận viết trước): axe-sang-toi tự đối chiếu ảnh với danh sách nó vừa ghi**
  Người dùng thấy gì: Bộ ảnh minh chứng giao diện có thể thiếu một vài ảnh mà bài kiểm vẫn báo xanh.
  Căn cứ: Chỉ ảnh hưởng hồ sơ nghiệm thu, không ảnh hưởng người dùng, và đã được ghi nhận ở Cổng Bằng chứng 2.
  file: `tests/e2e-db/khoa-ban-giao.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): căn và khách của kịch bản được insert tay, không đi qua cửa ghi thật như evals.yaml đòi**
  Người dùng thấy gì: Bài kiểm bàn giao dùng căn và khách dựng tay nên có thể sót lỗi chỉ hiện với căn, khách do sản phẩm thật tạo ra.
  Căn cứ: Rủi ro sót lỗi nhỏ và đã được chủ kho chấp nhận ghi vết; các cột kiểm đúng theo thứ phần bàn giao dùng.
  file: `tests/db/khoa-ban-giao-scene.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): nửa HTTP của E8/E11 chạy trên pool giả trả hàng tự chép theo cột của handover.ts**
  Người dùng thấy gì: Bài kiểm đường gọi bàn giao dùng cơ sở dữ liệu giả, nên nếu cột hay số liệu thật đổi, bài kiểm vẫn xanh.
  Căn cứ: Không ảnh hưởng người dùng hiện tại; phần cơ sở dữ liệu thật vẫn có bài kiểm riêng nên rủi ro thấp.
  file: `src/modules/identity/handover-http.test.ts`
  severity: low
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 2/9 lỗi rơi vào file không bộ đo nào phủ (tests/db/khoa-ban-giao-pha.db.test.ts, tests/db/khoa-ban-giao-scene.ts) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
