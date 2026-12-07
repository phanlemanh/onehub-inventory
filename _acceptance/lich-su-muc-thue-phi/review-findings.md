## Trong hợp đồng

- **Assertion âm-tính-một-mức (hình dạng 4): ô «nhap-lai» của lua-ghi-10-o không ghi gì nên chắc chắn xanh, và lời ghim phá thử pha-thu-bo-ep-old không bao giờ xuất hiện** — `tests/db/lich-su-muc-thue-phi.db.test.ts:825` · high · AC: AC-3
  `keeps("nhap-lai", priced, ...)` chỉ assert `stamp(id)` không đổi. Nhưng chính ô ấy lại assert `r.preview.createCount === 0` và `r.id === null`, tức cửa nhập không mở lần nhập nào và không chạm dòng listings (chú thích cũng ghi: «the import door writes nothing on the listing»). Không có lệnh UPDATE thì trigger không chạy, nên assert `toBe(before)` đúng với mọi trigger, kể cả trigger bị hỏng. Ô này không có đối chứng dương nào cho thấy lối ghi thật sự chạm dòng. Hệ quả: evals.yaml (dòng 23 và 55) ghim rằng pha-thu-bo-ep-old phải đỏ với «lua-ghi-10-o: nhap-lai», mà ô này không thể đỏ. Khi bỏ ép OLD, chỉ ca `gui-kem-cot` (dòng 950) đỏ, với thông điệp «lua-ghi-10-o: gui-kem-cot». Ma trận 10 lối vì vậy chỉ thật sự đo 9 lối, và chiều đỏ đã khai cho E3 là sai.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **New entity FeeScheduleVersion has no owning module in architecture/modules.yaml**
  Người dùng thấy gì: Một khái niệm mới của tính năng chưa được ghi là thuộc về nhóm mã nào trong sơ đồ kiến trúc. Người dùng không thấy khác biệt; chỉ người bảo trì gặp một cảnh báo nhỏ.
  Căn cứ: Không ảnh hưởng gì đến người dùng hay dữ liệu, chỉ là cảnh báo tài liệu kiến trúc, sửa sau rất rẻ.
  file: `architecture/modules.yaml`
  severity: medium
  Đề xuất: known-limits

- **The «mức cũ» rule and the choice of which version a price uses are in src/app, and they compare schedules differently from company-config**
  Người dùng thấy gì: Quy tắc hiện nhãn «mức cũ» nằm ở hai chỗ so sánh hơi khác nhau. Hiện tại nhãn vẫn hiện đúng, nhưng nếu sau này đổi cách so sánh mà chỉ sửa một chỗ thì nhãn có thể lệch.
  Căn cứ: Hôm nay người dùng không thấy sai gì; rủi ro chỉ xảy ra khi có người sửa sau này, và tự lộ ra khi kiểm.
  file: `src/app/(app)/inventory-fees.ts`
  severity: medium
  Đề xuất: known-limits

- **The ontology's code.tests for FeeScheduleVersion points to a file that does not test its rules**
  Người dùng thấy gì: Tài liệu mô hình nghiệp vụ trỏ nhầm sang một tệp kiểm thử khác. Người dùng không bị ảnh hưởng.
  Căn cứ: Chỉ là một con trỏ ghi chú sai trong tài liệu, không đụng đến dữ liệu hay màn hình nào của người dùng.
  file: `ontology/entities/FeeScheduleVersion.yaml`
  severity: low
  Đề xuất: wont-fix

- **readFeeItems is a production export of fee-store.ts that only tests use**
  Người dùng thấy gì: Có một hàm đọc chỉ phục vụ kiểm thử nhưng nằm trong mã chạy thật. Người dùng không thấy gì.
  Căn cứ: Không có hậu quả với người dùng; chỉ là mã thừa nhỏ.
  file: `src/modules/company-config/fee-store.ts`
  severity: low
  Đề xuất: wont-fix

- **Version start and priceSetAt are compared at millisecond precision, so a price set within the same millisecond just before a save can fall under the new schedule**
  Người dùng thấy gì: Nếu một giá được đặt đúng trong cùng một phần nghìn giây ngay trước khi quản trị đổi mức, Về tay của giá đó có thể tính theo mức mới thay vì mức cũ.
  Căn cứ: Gần như không thể xảy ra ngoài đời, chỉ lệch một căn đơn lẻ và người dùng đặt lại giá là sửa được; sửa đòi hỏi đổi cách đọc thời gian ở nhiều chỗ.
  file: `src/modules/company-config/fee-schedule.ts`
  severity: low
  Đề xuất: wont-fix

- **Tuyên quét LỚP nhưng chỉ có điểm-case (hình dạng 5): luu-6-lan khai 6 lần Lưu × (số mức · nội dung từng mức cũ) = 12 assert nhưng thiếu 3 ô nội dung và không đếm ô**
  Người dùng thấy gì: Bài kiểm thử chưa soi hết nội dung các mức cũ ở một vài lần Lưu, nên một lỗi ghi đè mức cũ rất hiếm có thể lọt qua mà không bị bắt.
  Căn cứ: Chỉ là độ chặt của bài kiểm thử, hành vi đúng hợp đồng đã được kiểm ở các lần Lưu chính; bổ sung sau rẻ.
  file: `tests/db/lich-su-muc-thue-phi.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Assertion không ghim được thông điệp (hình dạng 4): chiều đỏ của E5-db ghim «dong-ve-tay-tren-db: Y mức cũ», chuỗi mà spec không thể in ra**
  Người dùng thấy gì: Một lời ghi chú trong bộ chấm về thông báo lỗi mong đợi không khớp với thông báo thật. Người dùng sản phẩm không bị ảnh hưởng.
  Căn cứ: Chỉ ảnh hưởng cách bộ chấm đối chiếu lỗi thử phá, không đụng đến tính năng người dùng; sửa rẻ.
  file: `_acceptance/lich-su-muc-thue-phi/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **Tuyên quét LỚP nhưng chỉ có điểm-case (hình dạng 5): AC-8 khai 2 sàn × 4 lối = 8 ô nhưng ca SQL thiếu lối API đọc và lối A chèn mang company_id của B, không đếm ô**
  Người dùng thấy gì: Bài kiểm tra cách ly giữa các sàn chưa thử một chiều (sàn A chèn dữ liệu mang mã sàn B) và chưa đếm đủ ô đã khai. Việc cách ly vẫn được kiểm theo chiều chính.
  Căn cứ: Cách ly vẫn được bảo vệ ở tầng cơ sở dữ liệu và kiểm theo chiều chính; thiếu chỉ là một chiều đối xứng của bài kiểm, thêm sau rẻ.
  file: `db/tests/cach-ly.sql`
  severity: low
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 4/9 lỗi rơi vào file không bộ đo nào phủ (architecture/modules.yaml, tests/db/lich-su-muc-thue-phi.db.test.ts, _acceptance/lich-su-muc-thue-phi/evals.yaml) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
