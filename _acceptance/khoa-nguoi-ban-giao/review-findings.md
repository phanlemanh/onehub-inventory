# Review findings: khoa-nguoi-ban-giao (round 2)

## Trong hợp đồng

Không có finding nào map được vào AC.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **identity module writes tables owned by listings and contacts; modules.yaml and decision 0081 do not record this boundary change**
  Người dùng thấy gì: Việc bàn giao căn và khách chạy đúng, nhưng sổ ghi các module chưa nói rõ module người dùng được sửa dữ liệu căn và khách. Người dùng không thấy khác biệt.
  Căn cứ: Chỉ thiếu ghi chép nội bộ, không ảnh hưởng người dùng, và bổ sung ghi chép sau này rất rẻ.
  file: `db/migrations/038_khoa_nguoi_ban_giao.sql`
  severity: medium
  Đề xuất: known-limits

- **GET /api/v1/handovers is gated by listHandovers but its recipients come from a function gated by handOverMember**
  Người dùng thấy gì: Hôm nay Trưởng nhóm thấy đủ danh sách người nhận. Nếu sau này hai quyền tách ra, có thể có người mở được màn nhưng thấy danh sách người nhận trống mà không có báo lỗi.
  Căn cứ: Chưa gây hại nào cho người dùng hiện nay, chỉ là bẫy cho lần đổi quyền sau, ghi lại là đủ.
  file: `src/modules/identity/handover-http.ts`
  severity: low
  Đề xuất: known-limits

- **A missing contacts receiver is refused with 'not-member' instead of a receiver-specific code**
  Người dùng thấy gì: Khi bàn giao qua lời gọi trực tiếp mà thiếu người nhận khách, người dùng thấy câu báo lỗi sai («Người này không còn trong danh sách»). Không có dữ liệu nào bị đổi.
  Căn cứ: Chỉ sai lời báo, không mất hay lộ dữ liệu, người dùng chọn lại người nhận là xong.
  file: `db/migrations/039_va_bao_mat_khoa_ban_giao.sql`
  severity: low
  Đề xuất: known-limits

- **Handing over someone who has nothing left still succeeds, records an empty handover, and hides the real one**
  Người dùng thấy gì: Nếu hai Trưởng nhóm cùng mở hộp bàn giao một người, người thứ hai vẫn nhận «Đã bàn giao» dù không có gì chuyển, và màn hiện một dòng bàn giao rỗng che lần bàn giao thật. Phải hoàn tác dòng rỗng trước mới hoàn tác được lần thật.
  Căn cứ: Không mất dữ liệu và tự gỡ được bằng cách hoàn tác thêm một lần, nhưng gây rối và báo sai nên nên ghi lại để xử lý sau.
  file: `db/migrations/039_va_bao_mat_khoa_ban_giao.sql`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp nhưng thiếu ma trận viết trước): axe-sang-toi chỉ kiểm lại các ảnh chính nó vừa chụp, không đối chiếu danh sách E15**
  Người dùng thấy gì: Bộ kiểm có thể không báo nếu thiếu một ảnh bằng chứng giao diện. Người dùng cuối không bị ảnh hưởng.
  Căn cứ: Chỉ làm bằng chứng nghiệm thu lỏng hơn mong muốn, không chạm người dùng, và lần chụp ảnh sau sẽ lộ ra.
  file: `tests/e2e-db/khoa-ban-giao.spec.ts`
  severity: medium
  Đề xuất: wont-fix

- **Hình dạng 4 (assertion âm tính một mình): nut-theo-vai kiểm 'không thấy nút Khoá/Mở khoá' mà không có đối chứng dương, trên một màn vốn đã bị từ chối**
  Người dùng thấy gì: Bài kiểm việc ẩn nút Khoá theo vai có thể xanh dù tên nút đổi. Người dùng thật vẫn không thấy nút nếu không có quyền.
  Căn cứ: Không gây hại cho người dùng và các vai này vốn bị chặn ở màn, nên rủi ro thấp.
  file: `tests/e2e-db/khoa-ban-giao.spec.ts`
  severity: medium
  Đề xuất: wont-fix

- **Hình dạng 4 (assertion âm tính một mình): khong-quyen-khong-giu-khoa-san thăm khoá tư vấn mà không có đối chứng rằng phép thăm bắt được khoá thật**
  Người dùng thấy gì: Bài kiểm có thể không phát hiện nếu người không đủ quyền vô tình giữ khoá của sàn. Người dùng không thấy khác biệt hôm nay.
  Căn cứ: Chỉ là bài kiểm lỏng, không có lỗi thật nào được chứng minh, sửa sau cũng rẻ.
  file: `tests/db/khoa-ban-giao.db.test.ts`
  severity: medium
  Đề xuất: wont-fix

- **Hình dạng 4 (assertion âm tính một mình): cửa readFeeSchedule trong ma trận nguoi-khoa-bi-chan-moi-cua là seeded:false, nên chiều 'sau khoá 0 dòng' không có đối chứng**
  Người dùng thấy gì: Việc người đã khoá không đọc được bảng phí chưa được bài kiểm chứng minh bằng dữ liệu thật. Có thể có khe hở mà bài kiểm không thấy.
  Căn cứ: Chỉ một cửa phụ chưa được đo chắc, chưa có lỗi thật, ghi lại để bổ sung dữ liệu mẫu khi thuận tiện.
  file: `tests/db/khoa-ban-giao-scene.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp chỉ bằng điểm-case): vai-danh-tinh-chi-doc-cot-can tuyên 'chỉ đọc các cột hàm hẹp dùng, không bao giờ cả dòng' nhưng chỉ thử ba cột bị cấm**
  Người dùng thấy gì: Bài kiểm chỉ chắc rằng ba cột nhạy cảm của căn và khách không bị đọc. Nếu sau này có người mở thêm quyền đọc cột khác thì bài kiểm không báo.
  Căn cứ: Hiện chưa có cột nào bị lộ, rủi ro nằm ở thay đổi tương lai và bổ sung kiểm sau rất rẻ.
  file: `tests/db/khoa-ban-giao.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (thông điệp ghim tự thoả): năm ca phá không chạy ca chính mà chạy lại một bản chép của assert cuối, rồi ghim chính nhãn của bản chép ấy**
  Người dùng thấy gì: Năm ca phá thử có thể vẫn xanh dù bài kiểm chính bị xoá hay nới. Người dùng không thấy khác biệt, nhưng lưới an toàn của đội yếu hơn vẻ ngoài.
  Căn cứ: Không ảnh hưởng người dùng hôm nay, nhưng làm giảm độ tin của bộ kiểm nên nên ghi lại để làm chặt lần sau.
  file: `tests/db/khoa-ban-giao-pha.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 1 (đo luật thay vì đầu ra): cửa activateListing trong ma trận cửa thật chỉ gọi lại app.allowed**
  Người dùng thấy gì: Việc người đã khoá không kích hoạt được căn chỉ được đo qua luật chứ chưa qua đúng cửa kích hoạt. Chưa có lỗi thật nào được thấy.
  Căn cứ: Chỉ là phủ kiểm yếu ở một thao tác, không có hậu quả đã xảy ra, ghi lại rồi bổ sung sau.
  file: `tests/db/khoa-ban-giao-scene.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (số assert = số phần tử, nhưng phép đếm là đồng nhất thức): asserts của nguoi-khoa-bi-chan-moi-cua được cộng vô điều kiện từ cùng nguồn với vế phải**
  Người dùng thấy gì: Một con số đếm trong bài kiểm luôn đúng nên không bắt được sai sót. Người dùng cuối không bị ảnh hưởng.
  Căn cứ: Bài kiểm khác đã giữ phần đầy đủ của ma trận, nên sửa không đáng chi phí.
  file: `tests/db/khoa-ban-giao.db.test.ts`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): bang-quyen leftFixture insert thẳng một dòng member_handovers cho app.handover_list đọc**
  Người dùng thấy gì: Bài kiểm quyền xem danh sách bàn giao dùng dòng dữ liệu viết tay thay vì dòng do chính chức năng tạo ra. Người dùng không bị ảnh hưởng.
  Căn cứ: Chỉ là cách dựng dữ liệu mẫu, đã có ca khác chạy vòng ghi thật nên sửa không đáng.
  file: `tests/db/bang-quyen.db.test.ts`
  severity: low
  Đề xuất: wont-fix

⚠ Cụm ngoài vùng phủ: 3/13 lỗi rơi vào file không bộ đo nào phủ (tests/db/khoa-ban-giao-scene.ts, tests/db/khoa-ban-giao-pha.db.test.ts) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
