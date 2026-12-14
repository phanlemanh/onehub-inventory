# Review findings: khoa-nguoi-ban-giao (round 5)

## Trong hợp đồng

- **Handover log line shows 'Người không rõ' for a receiver who has never been actor or subject of an admin event** — `src/modules/identity/admin-log-http.ts:80` · medium · AC: AC-9
  readAdminLog now passes listings_to and contacts_to to app.admin_log_people() to get their names. That function (db/migrations/032_nhat_ky_quan_tri.sql:211-229) only returns a person who appears as `e.actor` or `e.subject_user` in some admin_events row of the company. Migrations 038, 039 and 042 never widen that filter to the new columns. 032 also did not copy any member-invited lines for members who joined before it; it only copied phone reveals. So a receiver who was a member before 032 and has never acted in a logged event (no reveal, no role change) is missing from `names`. handoverSentence then prints ADMIN_LOG_COPY.unknown ('Người không rõ') where the ListingsReceiver or ContactsReceiver should be named, and this line is the audit record of who received the units. The only test (admin-log-khoa.test.ts) passes a hand-built names map and never runs admin_log_people. Fix: in a new migration, add `or e.listings_to = u.id or e.contacts_to = u.id` to the exists clause of app.admin_log_people.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **identity module writes the listings and contacts tables, though modules.yaml keeps identity at depends_on: [] and no decision records it**
  Người dùng thấy gì: Người dùng không thấy khác gì: bàn giao và hoàn tác vẫn chạy đúng. Chỉ là sơ đồ phân quyền giữa các phần mã chưa ghi việc phần thành viên sửa người giữ căn và khách.
  Căn cứ: Không ảnh hưởng người dùng và không mất dữ liệu; chỉ là thiếu ghi chép thiết kế, bổ sung sau rẻ và đã được ghi nhận là hạn chế.
  file: `db/migrations/038_khoa_nguoi_ban_giao.sql`
  severity: medium
  Đề xuất: known-limits

- **Second undo of an already-undone handover answers 200 and the UI says the items were given back**
  Người dùng thấy gì: Khi hai Trưởng nhóm cùng mở một dòng và một người hoàn tác trước, người sau bấm hoàn tác sẽ thấy báo «Đã trả lại» dù không có gì được trả thêm. Dữ liệu không bị đổi sai.
  Căn cứ: Chỉ là câu thông báo gây hiểu nhầm trong tình huống hiếm; dữ liệu đúng và tải lại trang là thấy trạng thái thật, sửa sau cũng rẻ.
  file: `src/app/(app)/settings/handover/handover-dialog.tsx`
  severity: low
  Đề xuất: known-limits

- **Shape 4 (a negative check standing alone): the "no row changed" snapshot in nguoi-khoa-bi-chan-moi-cua can never go red**
  Người dùng thấy gì: Một phép đếm dòng trong bài kiểm chặn người đã khoá không thể báo đỏ, nên có thể bỏ sót nếu một cửa ghi nhầm. Sản phẩm với người dùng không đổi.
  Căn cứ: Không tác động trực tiếp người dùng; các kiểm từng cửa vẫn bắt được lỗi ghi, nên rủi ro bỏ sót thấp.
  file: `tests/db/khoa-ban-giao.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 5 (a matrix claim without a real count): the assert counter of nguoi-khoa-bi-chan-moi-cua equals the formula by construction**
  Người dùng thấy gì: Con số «số kiểm đã chạy» in ra trong báo cáo kiểm luôn khớp công thức nên không phản ánh số kiểm thật. Người dùng không bị ảnh hưởng.
  Căn cứ: Chỉ là con số trang trí trong báo cáo kiểm, việc kiểm thật nằm ở ca khác; sửa tốn công mà không đổi chất lượng sản phẩm.
  file: `tests/db/khoa-ban-giao-scene.ts`
  severity: low
  Đề xuất: wont-fix

- **Shape 4 (a negative check standing alone): khong-quyen-khong-giu-khoa-san probes an advisory-lock key written by hand, with no positive control**
  Người dùng thấy gì: Bài kiểm «người không đủ quyền không làm kẹt thao tác khoá» có thể xanh dù không đo được thật. Người dùng chưa thấy lỗi nào.
  Căn cứ: Đã được ghi nhận là hạn chế; nếu có kẹt thật thì người dùng chỉ phải thử lại, không mất dữ liệu.
  file: `tests/db/khoa-ban-giao.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 4 (a negative check standing alone): nut-theo-vai checks for no Khoá/Mở khoá button on a members page these roles cannot open, with no positive control for the locator**
  Người dùng thấy gì: Nếu tên nút Khoá đổi, bài kiểm kiểm tra vai khác không thấy nút vẫn xanh. Người dùng hiện không bị ảnh hưởng.
  Căn cứ: Các vai này vốn không mở được màn Thành viên và API vẫn chặn, nên không có đường làm lộ chức năng khoá; chỉ là lưới an toàn của bài kiểm yếu.
  file: `tests/e2e-db/khoa-ban-giao.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 5 (a class claim without a pre-written list): axe-sang-toi checks only the pictures it wrote itself, not the list of pictures E15 requires**
  Người dùng thấy gì: Có thể thiếu một ảnh minh chứng màn hình mà bài kiểm vẫn xanh. Người dùng cuối không bị ảnh hưởng.
  Căn cứ: Chỉ ảnh hưởng hồ sơ minh chứng, không ảnh hưởng chức năng; thiếu ảnh có thể chụp bù bất cứ lúc nào.
  file: `tests/e2e-db/khoa-ban-giao.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 2 (a fixture written by hand in the reader's shape): the HTTP half of E8 and E11 reads counts that a fake pool returns**
  Người dùng thấy gì: Bài kiểm lớp API bàn giao dùng số liệu giả, nên có thể sót lỗi chỉ hiện với dữ liệu thật. Hiện chưa thấy lỗi nào với người dùng.
  Căn cứ: Phần ghi dữ liệu thật vẫn có bài kiểm riêng ở tầng cơ sở dữ liệu; rủi ro sót lỗi ánh xạ số liệu thấp và đã được ghi nhận.
  file: `src/modules/identity/handover-http.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 2 (a fixture written by hand in the reader's shape): the DB scene does not use the real writers that evals.yaml promises**
  Người dùng thấy gì: Bài kiểm hoàn tác dùng căn dựng tay nên có thể không phân biệt được hoàn tác trả lại tên cũ đã lưu hay tính lại từ tên hiện tại. Người dùng chưa thấy sai.
  Căn cứ: Đã được ghi nhận là hạn chế; chỉ khác biệt khi tên thành viên bị đổi giữa chừng, hiếm và không mất dữ liệu.
  file: `tests/db/khoa-ban-giao-scene.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 2 (a fixture written by hand in the reader's shape): the e2e lock state is written straight into company_members, not through member_lock**
  Người dùng thấy gì: Các bài kiểm trên màn hình bắt đầu từ trạng thái khoá dựng tay, nên nếu thao tác khoá thật ghi thêm điều gì màn cần thì các ca đó không thấy. Người dùng chưa gặp vấn đề.
  Căn cứ: Ca khoá qua giao diện thật vẫn có và chạy đúng; phần còn lại chỉ là độ phủ của bài kiểm, rủi ro thấp.
  file: `tests/e2e-db/khoa-ban-giao.spec.ts`
  severity: low
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 2/11 lỗi rơi vào file không bộ đo nào phủ (tests/db/khoa-ban-giao-scene.ts) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
