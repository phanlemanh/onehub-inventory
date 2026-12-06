# Review findings: lich-su-muc-thue-phi (round 5)

Không có finder nào chết; review đầy đủ.

## Trong hợp đồng

- **Shape 5 (claims the whole class but has only point cases): the AC-8 matrix '2 companies × 4 paths = 8 cells' is missing the 'API read' path and counts no cells** — `db/tests/cach-ly.sql:299` · medium · AC: AC-8
  evals.yaml (line 15 and E8) writes down in advance 'AC-8: 2 sàn × 4 lối (API đọc, truy vấn thẳng, chèn mang company_id khác, đọc price_set_at) = 8 ô' and expects 'ca mới duyệt 8 ô'. Case 32 in cach-ly.sql has only direct queries under quy_hang_app. No cell reads through the fee-schedule API with company B's session; apiWorld in tests/db/lich-su-muc-thue-phi.db.test.ts never calls cookie(..., w.B). The SQL case also has no cell counter and prints no '8 ô'. Only 'ok muc-thue-phi' is raised, so the count of asserts is not tied to the count of matrix elements.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **FeeScheduleVersion là entity mới nhưng không module nào sở hữu trong architecture/modules.yaml**
  Người dùng thấy gì: Danh mục nội bộ chưa ghi mô-đun nào là chủ của khái niệm lịch sử mức. Người dùng không thấy gì khác đi, chỉ có một cảnh báo cho người làm kỹ thuật.
  Căn cứ: Hậu quả nhẹ, không mất dữ liệu, không ảnh hưởng người dùng, và sửa sau rất rẻ.
  file: `architecture/modules.yaml`
  severity: medium
  Đề xuất: known-limits

- **Kiểu FeeScheduleVersion viết tay che kiểu sinh từ ontology, hai kiểu cùng tên nhưng khác shape**
  Người dùng thấy gì: Hai khai báo cùng tên cho một khái niệm có thể làm người sửa mã sau này hiểu nhầm. Người dùng cuối không thấy ảnh hưởng.
  Căn cứ: Chỉ là rủi ro bảo trì, chạy đúng hôm nay, và dọn lại sau không tốn nhiều.
  file: `src/modules/company-config/fee-schedule.ts`
  severity: medium
  Đề xuất: known-limits

- **Luật «mức cũ» và «từ trước» của mức thuế phí nằm ở src/app và bị chép ở hai nơi**
  Người dùng thấy gì: Quy tắc hiện nhãn «mức cũ» và «từ trước» đang viết ở hai chỗ. Hôm nay hai chỗ khớp nhau, nhưng sau này sửa một nơi mà quên nơi kia thì hai màn có thể hiện khác nhau.
  Căn cứ: Hiện chưa gây sai lệch cho người dùng và tự lộ ra khi sửa luật; gom lại sau không mất dữ liệu.
  file: `src/app/(app)/inventory-fees.ts`
  severity: medium
  Đề xuất: known-limits

- **ontology FeeScheduleVersion trỏ code.tests tới tệp không kiểm luật của nó**
  Người dùng thấy gì: Tài liệu mô hình nghiệp vụ chỉ nhầm sang một tệp kiểm khác. Người dùng không bị ảnh hưởng.
  Căn cứ: Lỗi ghi chú thuần tuý, không đụng dữ liệu hay màn hình, sửa một dòng bất cứ lúc nào.
  file: `ontology/entities/FeeScheduleVersion.yaml`
  severity: low
  Đề xuất: known-limits

- **Tệp test DB mới dài 952 dòng, vượt trần 800 dòng**
  Người dùng thấy gì: Một tệp kiểm tra dài quá quy ước nên khó đọc hơn. Người dùng không thấy khác biệt.
  Căn cứ: Chỉ ảnh hưởng người bảo trì, tách tệp có rủi ro làm hỏng bộ kiểm đang xanh nên không đáng làm riêng.
  file: `tests/db/lich-su-muc-thue-phi.db.test.ts`
  severity: low
  Đề xuất: wont-fix

- **The undo of «Ghi chủ nhà» discards the removal result, so a failed undo looks like it worked**
  Người dùng thấy gì: Khi bấm «Hoàn tác» lúc mất mạng hoặc hết phiên, người dùng không nhận được thông báo lỗi và tưởng đã gỡ chủ nhà, trong khi liên kết vẫn còn.
  Căn cứ: Gây hiểu nhầm nhưng không mất dữ liệu, người dùng gỡ lại bằng thao tác thường; sửa nhỏ và thuộc về việc khác.
  file: `src/modules/contacts/ui/owner-part.tsx`
  severity: medium
  Đề xuất: new-contract

- **The owner list reads a 401 (expired session) as a generic read failure, so «Thử lại» can never succeed**
  Người dùng thấy gì: Khi phiên đăng nhập hết, phần chủ nhà báo «chưa đọc được» và nút «Thử lại» cứ thất bại mà không nói cần đăng nhập lại.
  Căn cứ: Người dùng tự thoát bằng cách tải lại hoặc đăng nhập lại, không mất dữ liệu; sửa rẻ nhưng thuộc việc khác.
  file: `src/modules/contacts/ui/owner-door.tsx`
  severity: low
  Đề xuất: new-contract

- **Shape 4 (negative assertion alone): the red pair pha-thu-bo-ep-old is pinned to the nhap-lai cell, which writes nothing to the listing**
  Người dùng thấy gì: Một bài thử phá có thể bắt lỗi nhưng không đúng thông điệp đã hứa. Với người dùng, giá đặt lúc nào vẫn được kiểm bằng ô khác.
  Căn cứ: Chỉ làm bài kiểm yếu đi ở một hướng và có ô khác bắt được lỗi thật; không đe doạ dữ liệu người dùng.
  file: `tests/db/lich-su-muc-thue-phi.db.test.ts`
  severity: high
  Đề xuất: known-limits

- **Shape 4 (red message not pinned to a reachable message): the red direction of E5-db expects «dong-ve-tay-tren-db: Y mức cũ», a string the code can never print**
  Người dùng thấy gì: Bài thử phá của dòng Về tay không in đúng câu đã hứa khi bị phá. Người dùng không thấy khác biệt.
  Căn cứ: Chỉ là độ chính xác của bài kiểm nội bộ; hành vi hiện cho người dùng không bị ảnh hưởng.
  file: `tests/e2e-db/lich-su-muc-thue-phi.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 4 (red message not pinned to a reachable message): pha-thu-sua-muc is pinned to «luu-6-lan: muc-cu-giu-nguyen», but the first assertion to fail comes earlier**
  Người dùng thấy gì: Khi cố ý sửa mức cũ tại chỗ, bài kiểm vẫn báo lỗi nhưng bằng câu khác với câu đã khai. Người dùng không bị ảnh hưởng.
  Căn cứ: Lỗi vẫn bị bắt, chỉ sai lời báo; nhẹ và sửa sau rẻ.
  file: `tests/db/lich-su-muc-thue-phi.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 4 (no pinned message): 14 of the 15 red-direction messages in so-chu-nha's evals.yaml do not exist in any test**
  Người dùng thấy gì: Phần lớn bài thử phá của tính năng chủ nhà không có câu báo lỗi cố định, nên một bài kiểm đỏ vì lý do khác vẫn bị tính là đúng.
  Căn cứ: Ảnh hưởng độ tin cậy của bài kiểm chứ không phải người dùng trực tiếp, và thuộc về tính năng khác nên xử lý ở việc riêng.
  file: `_acceptance/so-chu-nha/evals.yaml`
  severity: high
  Đề xuất: new-contract

- **Shape 2 (fixture written by hand to the reader's shape, no round trip through the real writer): the database test of so-chu-nha runs its own copy of the owner commands, not owners-http.ts**
  Người dùng thấy gì: Bài kiểm cơ sở dữ liệu của tính năng chủ nhà chạy bản sao câu lệnh chứ không chạy mã thật, nên nếu mã thật hỏng thì bài kiểm vẫn xanh.
  Căn cứ: Có thể để lọt lỗi ghi chủ nhà ra thực tế, nhưng ở tính năng khác và cần việc riêng để dựng lại bài kiểm.
  file: `tests/db/so-chu-nha.db.test.ts`
  severity: high
  Đề xuất: new-contract

- **Shape 1 (measures the instruction instead of the output) + shape 4: ghep-framed-list greps the source for an import string and negative regexes, not the rendered frame**
  Người dùng thấy gì: Bài kiểm khung «Các mức đã áp» chỉ đọc mã nguồn chứ không nhìn màn hình, nên một khung tự vẽ có thể lọt qua. Hiện màn hình vẫn dựng đúng.
  Căn cứ: Chưa có sai lệch thấy được; rủi ro chỉ là sau này ai đó vẽ khung riêng mà không bị bắt, sửa sau rẻ.
  file: `src/modules/company-config/ui/fee-versions-part.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Shape 3 (asserts a string is present while the promise is a relation): 'only the last three digits are shown' is measured as 'contains 012 and does not contain the full number'**
  Người dùng thấy gì: Bài kiểm số điện thoại chủ nhà có thể bỏ sót trường hợp màn hình để lộ nhiều hơn ba số cuối.
  Căn cứ: Nếu lộ số điện thoại thì nhạy cảm, nhưng đây chỉ là bài kiểm chưa chặt chứ chưa thấy lộ thật, và thuộc tính năng khác.
  file: `tests/e2e-db/so-chu-nha.spec.ts`
  severity: low
  Đề xuất: new-contract

⚠ Cụm ngoài vùng phủ: 9/15 lỗi rơi vào file không bộ đo nào phủ (architecture/modules.yaml, tests/db/lich-su-muc-thue-phi.db.test.ts, src/modules/contacts/ui/owner-part.tsx, src/modules/contacts/ui/owner-door.tsx, _acceptance/so-chu-nha/evals.yaml, tests/db/so-chu-nha.db.test.ts, tests/e2e-db/so-chu-nha.spec.ts) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
