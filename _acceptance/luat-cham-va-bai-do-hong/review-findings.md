# Review findings: luat-cham-va-bai-do-hong (round 5)

## Trong hợp đồng

(không có)

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Admin log API hides server errors: the catch returns 500 and logs nothing**
  Người dùng thấy gì: Khi nút «Xem thêm» của nhật ký quản trị bị lỗi trên máy chủ, người dùng chỉ thấy báo lỗi chung và đội vận hành không có dấu vết để tìm nguyên nhân.
  Căn cứ: Người dùng không mất dữ liệu và có thể tải lại, nhưng lỗi thật ở môi trường chạy sẽ khó dò; sửa rẻ nên đáng làm trong một việc riêng.
  file: `src/modules/identity/admin-log-http.ts`
  severity: medium
  Đề xuất: new-contract

- **Permission table API hides the error too, including a missing label that actionTitle throws on**
  Người dùng thấy gì: Nếu bảng quyền gặp lỗi, ví dụ thiếu tên hiển thị cho một thao tác, người dùng chỉ thấy lỗi chung và nguyên nhân bị mất.
  Căn cứ: Không làm mất dữ liệu và người dùng thử lại được, nhưng lỗi cố tình báo ra lại bị nuốt; sửa rẻ nên gộp chung việc ghi lỗi riêng.
  file: `src/modules/identity/permission-page-http.ts`
  severity: medium
  Đề xuất: new-contract

- **The admin log page swallows a read error with no log**
  Người dùng thấy gì: Khi trang nhật ký quản trị không đọc được, người dùng thấy trạng thái lỗi nhưng đội vận hành không biết vì sao.
  Căn cứ: Người dùng thấy lỗi rõ và tải lại được, không lộ hay mất dữ liệu; chỉ làm khó chẩn đoán nên gộp vào việc ghi lỗi chung.
  file: `src/app/(app)/settings/admin-log/page.tsx`
  severity: medium
  Đề xuất: new-contract

- **Copied old reveal lines record the person's CURRENT roles under 'roles at the time', and an empty set for anyone who has left**
  Người dùng thấy gì: Các dòng cũ về việc xem số điện thoại có thể hiện vai trò hiện tại của người xem thay vì vai trò lúc họ xem, và người đã nghỉ thì không hiện vai trò.
  Căn cứ: Chỉ sai phần vai trò ghi chú trên dòng cũ, không mất hay lộ dữ liệu; migration đã chạy nên sửa đắt, ghi thành hạn chế đã biết là hợp lý.
  file: `db/migrations/032_nhat_ky_quan_tri.sql`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP nhưng chỉ điểm-case): «bốn khổ» đếm theo danh sách tự liệt kê, không theo bảng trạng thái, nên thiếu ST-admin-log-no-results và trạng thái tải lần đầu**
  Người dùng thấy gì: Hai trạng thái của trang nhật ký (không có kết quả và đang tải lần đầu) chưa được kiểm ở mọi cỡ màn hình, nên lỗi tràn ngang ở đó có thể lọt qua.
  Căn cứ: Chỉ là chỗ hở của phép kiểm, không ảnh hưởng dữ liệu; nếu lỗi bố cục xảy ra người dùng vẫn dùng được, nên ghi lại thay vì mở việc.
  file: `tests/e2e/bang-quyen-va-nhat-ky.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): lời hứa «hai dòng cùng lúc ở mép trang không lặp không mất» chỉ được đo trên CSDL giả tự cài lại phép so con trỏ**
  Người dùng thấy gì: Nếu hai dòng nhật ký cùng thời điểm rơi đúng mép trang, có thể bị lặp hoặc mất khi bấm «Xem thêm» mà bài kiểm vẫn xanh.
  Căn cứ: Hiếm gặp nhưng nếu xảy ra người xem nhật ký có thể bỏ sót một dòng; sửa cần dựng ca thật trên CSDL nên ghi hạn chế trước.
  file: `tests/admin-log.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm-tính một mình): phép kiểm «trang quyền không có nút» không có ca phá đối chứng dương, trái với lời đầu tệp**
  Người dùng thấy gì: Bài kiểm xác nhận trang quyền không có nút bấm chưa được chứng minh là bắt được một nút thật, nên có thể bỏ lọt trong trường hợp lạ.
  Căn cứ: Ảnh hưởng nhỏ, chỉ là độ tin cậy của bài kiểm, không tác động người dùng; chi phí thêm ca phá vượt lợi ích nên chấp nhận.
  file: `tests/bang-quyen-va-nhat-ky.test.tsx`
  severity: low
  Đề xuất: wont-fix

- **Break case reports the wrong reason when the half-upgraded database cannot be built (r4)**
  Người dùng thấy gì: When the test setup itself breaks, the report blames the wrong part, so the person reading it may look in the wrong place first. The check still fails, so nothing passes by mistake.
  Căn cứ: The harm is light: the result is still a clear failure, only the explanation misleads, and a re-run or a look at the exit code shows the real cause.
  file: `_acceptance/migration-vai-chu-khong-sieu-cap/rang/kiem.mjs`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 3: chỉ kiểm chuỗi 'DB_LANE=' có mặt, trong khi bài hứa mỗi lệnh dùng dãy của chính nó (r4)**
  Người dùng thấy gì: A database test command can still quietly fall back to another person's lane when the lane is not set, so one person's run could hit another's test database. It only affects test runs, not company data.
  Căn cứ: The impact is limited to test environments and nothing is lost, but the same incident shape could return unnoticed; the contract already assigns this to a follow-up row.
  file: `tests/db-helpers-lane.test.ts`
  severity: medium
  Đề xuất: new-contract

- **Hình dạng 4: kiểm âm một mình, không có đối chứng dương, ở chỗ (v) của E5: biến canh của môi trường thật 'không ra đĩa' (r4)**
  Người dùng thấy gì: One safety check, that the machine's real settings are never written to disk during the self-test, could stay green even if that guarantee broke. A leak of real settings into saved files might go unnoticed.
  Căn cứ: The main break case still follows the real path, and this extra leg is a second net; the risk is a missed leak in a test tool, fixable later at low cost.
  file: `_acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3/1: coi 'có tệp khoang.txt' là 'phép đã neo', thay vì đo mã của phép thôi đọc tham chiếu sống (r4)**
  Người dùng thấy gì: A check could be counted as pinned to a fixed commit range just because a marker file exists, even if it still reads a moving reference. Today's flagged spots are harmless, but a future live one would pass unnoticed.
  Căn cứ: Nothing is wrong today and no user data is involved; the weakness only matters if a later change adds a live reference, and the existing scan would still list it.
  file: `_acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs`
  severity: medium
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 3/7 lỗi rơi vào file không bộ đo nào phủ (src/modules/identity/admin-log-http.ts, src/modules/identity/permission-page-http.ts, src/app/(app)/settings/admin-log/page.tsx) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
