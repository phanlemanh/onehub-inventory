# Review findings — lien-he-tren-luoi (round 7)

## Trong hợp đồng

- **Tuyên quét LỚP nhưng chỉ có điểm-case (hình 5): E7 hứa ma trận 5 người × 7 lệnh × 2 dòng, tests/db «ai làm được gì» chỉ có một ca** — `tests/db/lien-he.db.test.ts:165` · high · AC: AC-7
  evals.yaml E7 hứa: «tests/db «ai làm được gì»: ma trận viết trước 5 người (P, Q, K, T, S) × 7 lệnh × 2 dòng (của P, của K) — mỗi ô một assert khớp ô Hỏi-6 (mã trả, số dòng đổi)». chay.sh E7 chạy `VDB tests/db/lien-he.db.test.ts -t "ai làm được gì"`, nhưng tệp chỉ có đúng một `it` khớp: «the company admin is turned away before any query», với một GET của CA. Không có bảng viết trước, không đếm assert bằng số ô (70), không kiểm số dòng đổi.
- **Tuyên quét LỚP nhưng chỉ có điểm-case (hình 5): E2 hứa ma trận app.contact_phones 6 người và từ chối 42501 cho bốn vai, tests/db «hiện số» chỉ đo LA và X** — `tests/db/lien-he.db.test.ts:265` · medium · AC: AC-2
  evals.yaml E2 hứa: «select phones, select phone_key trên contacts bị từ chối 42501 cho cả bốn vai; app.contact_phones(L) trả số cho P, Trưởng nhóm, Đầu chủ giữ căn…, null hoặc 42501 cho Q, Đầu khách, Quản trị sàn — ma trận 6 người × 1 liên hệ viết trước». Ca «hiện số: reveal marks once…» chỉ gọi reveal của LA (200) và X (403). Không có bảng 6 ô viết trước, không có phép select phones hay phone_key nào trong tệp này, và E2 không chạy cach-ly.sql.
- **Tuyên quét LỚP nhưng chỉ có điểm-case (hình 5): E8 hứa «sàn khác» bảy lệnh và «vai công khai» trên contact_phone_reveals và app.contact_phones, bộ lọc không gặp bài nào đo** — `tests/db/lien-he.db.test.ts:171` · medium · AC: AC-8
  E8 hứa: B select contact_phone_reveals của A 0 dòng, app.contact_phones(mã của A) null, «bảy lệnh API với mã của A trả 404», và «vai công khai: has_table_privilege… trên contact_phone_reveals và has_function_privilege trên app.contact_phones đều false (ô viết trước)». Lệnh E8 chạy `-t "sàn khác|vai công khai"` trên cach-ly.db.test.ts và lien-he.db.test.ts. Trong lien-he.db.test.ts chỉ có một ca «sàn khác», với một GET và một PATCH. Cả hai tệp không có ca «vai công khai» nào (ca ấy chỉ có ở so-chu-nha.db.test.ts, mà E8 không chạy), nên phần ma trận vai công khai cho bảng và hàm mới không được đo.
- **Tuyên quét LỚP nhưng chỉ có điểm-case (hình 5) và đo theo đếm thay vì theo tập: tests/db «danh sách»** — `tests/db/lien-he.db.test.ts:141` · medium · AC: AC-1
  E1 hứa: «sàn 12 liên hệ (một gỡ, một gộp): GET dưới vai API trả đúng 10 mã, đúng tập mã đã viết trước (so tập, không đếm)». Bài chỉ thêm 2 liên hệ, rồi `expect(list.contacts.length).toBeGreaterThanOrEqual(2)` và tìm một tên. Không có liên hệ đã gỡ hay đã gộp trong ca, không có tập mã viết trước. Vì thế chiều đỏ E1 «liệt kê cả liên hệ đã gỡ» không làm ca này đỏ khi chạy riêng với `-t "danh sách"`.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Merge skips the contact input check: combined notes over 1000 characters make the merge fail with no reason, and combined numbers can go over five**
  Người dùng thấy gì: Khi gộp hai liên hệ có ghi chú dài, việc gộp bị từ chối mà không nói lý do. Liên hệ sau gộp cũng có thể giữ nhiều hơn năm số, khiến các lần sửa sau bị từ chối.
  Căn cứ: Chỉ gặp khi hai liên hệ đều có ghi chú rất dài hoặc nhiều số, không mất dữ liệu, và người dùng tự khắc phục được bằng cách rút gọn ghi chú hoặc bớt số trước khi gộp; luật gộp cần được chủ kho quyết nên làm trong một việc riêng.
  file: `src/modules/contacts/contacts-http.ts`
  severity: medium
  Đề xuất: new-contract

- **The lookup rate limit can be bypassed through POST and PATCH /api/v1/contacts, which answer the id and the name of whoever holds a full number**
  Người dùng thấy gì: Một người dùng có quyền thêm hoặc sửa liên hệ có thể thử hàng loạt số điện thoại qua đường thêm hoặc sửa để biết số nào đã có trong sổ và của ai, mà không bị giới hạn như ô tra số.
  Căn cứ: Lộ tên chủ số cho người đã đăng nhập cùng sàn và có quyền sửa, không ra ngoài sàn; nhưng nó vô hiệu hoá giới hạn mà chủ kho đã đặt nên đáng làm thành một việc riêng sớm.
  file: `src/modules/contacts/contacts-http.ts`
  severity: medium
  Đề xuất: new-contract

- **A remove the server refused still shows the «Đã xoá …» toast**
  Người dùng thấy gì: Khi việc xoá liên hệ bị máy chủ từ chối hoặc gặp lỗi mạng, màn vẫn báo «Đã xoá» dù liên hệ còn nguyên trong danh sách. Người dùng có thể tưởng đã xoá xong.
  Căn cứ: Thông báo sai gây hiểu lầm nhưng không mất hay lộ dữ liệu, chỉ xảy ra khi có lỗi hiếm, và tải lại danh sách cho thấy liên hệ vẫn còn.
  file: `src/modules/contacts/ui/contacts-grid.tsx`
  severity: high
  Đề xuất: known-limits

- **A failed number lookup reads as «no contact has this number»**
  Người dùng thấy gì: Khi tra số bị lỗi mạng hoặc quá số lần cho phép, màn lại báo như thể không có liên hệ nào giữ số đó. Người dùng có thể tưởng số chưa có trong sổ và thêm trùng.
  Căn cứ: Chỉ sai khi tra lỗi hoặc bị giới hạn, việc thêm số trùng vẫn bị máy chủ chặn, không mất dữ liệu và thử lại sau là được.
  file: `src/modules/contacts/ui/contacts-door.ts`
  severity: medium
  Đề xuất: known-limits

- **Merging two contacts with long notes always fails on the database check; the merged contact can also go over 5 numbers**
  Người dùng thấy gì: Hai liên hệ có ghi chú dài cộng lại không thể gộp, và màn chỉ báo lỗi chung. Liên hệ sau gộp cũng có thể vượt năm số.
  Căn cứ: Hiếm gặp, không mất dữ liệu, người dùng rút gọn ghi chú rồi gộp lại được; luật gộp cần chủ kho quyết nên đi cùng việc xử lý lần gộp đầu.
  file: `src/modules/contacts/contacts-http.ts`
  severity: medium
  Đề xuất: new-contract

- **Assertion âm-tính-một-mình (hình 4): «never in the address or storage» chạy trong môi trường node nên luôn xanh**
  Người dùng thấy gì: Bài kiểm tra nói số đầy đủ không vào địa chỉ hay bộ nhớ trình duyệt thực ra không kiểm được gì, nên nếu sau này số bị lộ ở đó thì bài vẫn xanh.
  Căn cứ: Là lỗ hổng của bài kiểm tra chứ không phải lỗi người dùng đang gặp, và các bài khác vẫn đo đường gửi số; bổ sung sau khá rẻ.
  file: `src/modules/contacts/ui/contacts-door.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Assertion âm-tính-một-mình (hình 4): ca «danh sách» của contacts-http không thể bắt được số đủ**
  Người dùng thấy gì: Bài kiểm tra danh sách không có dòng nào mang số đầy đủ, nên nếu danh sách lỡ trả số đầy đủ thì bài vẫn xanh.
  Căn cứ: Là chỗ hở của bài kiểm tra, không phải lỗi người dùng đang gặp; thêm một dòng mẫu có số là sửa được nhẹ nhàng.
  file: `src/modules/contacts/contacts-http.test.ts`
  severity: low
  Đề xuất: known-limits

- **Assertion âm-tính-một-mình (hình 4): «a contact that still owns units is refused instead» chỉ kiểm không có hộp, lại kiểm đồng bộ ngay sau cú bấm**
  Người dùng thấy gì: Bài kiểm tra việc từ chối xoá liên hệ còn là chủ nhà có thể xanh dù câu giải thích không hiện, nên một lỗi ở đó có thể lọt qua.
  Căn cứ: Chỉ ảnh hưởng độ tin cậy của bài kiểm tra, người dùng chưa gặp lỗi nào, sửa sau rẻ.
  file: `tests/contacts-screen-ui.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Assertion âm-tính-một-mình (hình 4): «someone else's record shows why the number is hidden, and no edit» chỉ kiểm thiếu nút Hiện số**
  Người dùng thấy gì: Bài kiểm tra hồ sơ của người khác không xác nhận câu giải thích vì sao số bị ẩn, nên câu đó mất đi mà bài vẫn xanh.
  Căn cứ: Là lỗ hổng của bài kiểm tra, không làm lộ dữ liệu, thêm kiểm tra sau là rẻ.
  file: `tests/contacts-screen-ui.test.tsx`
  severity: low
  Đề xuất: known-limits

- **Assertion âm-tính-một-mình (hình 4): e2e-db «ai làm được gì» kiểm không có mục menu cho Q và K mà không chờ menu mở**
  Người dùng thấy gì: Bài kiểm tra trình duyệt về quyền xoá và gộp có thể xanh vì menu chưa kịp mở, nên một lỗi cấp thừa quyền có thể lọt qua bài này.
  Căn cứ: Quyền còn được kiểm ở các lớp khác, chỉ là bài này kém chắc, sửa cách chờ là rẻ.
  file: `tests/e2e-db/lien-he.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Tuyên quét LỚP nhưng chỉ có điểm-case (hình 5): E3 trỏ tới contact-input.test.ts không tồn tại**
  Người dùng thấy gì: Lệnh kiểm tra phần thêm liên hệ trỏ tới một tệp bài kiểm tra không có, nên bảng ca kiểm tên, loại và số mà kế hoạch hứa không được chạy.
  Căn cứ: Chỉ làm bộ kiểm tra thiếu một phần, người dùng không thấy lỗi, và các ca chính vẫn được kiểm ở chỗ khác.
  file: `_acceptance/lien-he-tren-luoi/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **Tuyên quét LỚP nhưng chỉ có điểm-case (hình 5): lien-he-mo-hinh chỉ ghim scope của 2 trong 5 thao tác và không đọc design/**
  Người dùng thấy gì: Bài kiểm tra mô hình chỉ ghim quyền của hai trong năm thao tác liên hệ, nên đổi nhầm quyền ba thao tác còn lại có thể không bị bài này bắt.
  Căn cứ: Bảng quyền còn được kiểm ở bài khác, rủi ro thấp, thêm ghim sau là rẻ.
  file: `tests/lien-he-mo-hinh.test.ts`
  severity: low
  Đề xuất: known-limits

- **Assert «chuỗi có mặt» trong khi lời hứa là QUAN HỆ (hình 3): ô xem trước khi gộp ở e2e «gộp»**
  Người dùng thấy gì: Bài kiểm tra hộp xem trước khi gộp chỉ thấy tên và chữ «Người bán», chưa chứng minh nó nêu đúng số, căn và câu «không hoàn tác».
  Căn cứ: Chỉ là bài kiểm tra chưa chặt, không có lỗi người dùng thấy, sửa sau rẻ.
  file: `tests/e2e/lien-he.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Tuyên quét LỚP nhưng chỉ có điểm-case (hình 5): «every third contact is someone else's» chỉ kiểm rows[0] và rows[1]**
  Người dùng thấy gì: Bài kiểm tra dữ liệu mẫu chỉ xem hai dòng đầu dù tên bài nói về mọi liên hệ thứ ba.
  Căn cứ: Rủi ro rất thấp và chỉ ảnh hưởng dữ liệu mẫu của bài kiểm tra, sửa không đáng công.
  file: `tests/contacts-screen.test.ts`
  severity: low
  Đề xuất: wont-fix

## Chưa adversarial-verify (refuter chết)

⚠ Cụm ngoài vùng phủ: 2/18 lỗi rơi vào file không bộ đo nào phủ (_acceptance/lien-he-tren-luoi/rang/chay.sh, tests/contacts-screen.test.ts) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
