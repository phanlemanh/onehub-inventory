# Review findings: lich-su-muc-thue-phi (round 8)

## Trong hợp đồng

- **Shape 5 (tuyên ma trận nhưng chỉ có điểm-case): ca cach-ly muc-thue-phi không duyệt ma trận 2 sàn × 4 lối = 8 ô** — `db/tests/cach-ly.sql:1529` · medium · AC: AC-8
  evals.yaml dòng 15 khai: «AC-8: 2 sàn × 4 lối (API đọc, truy vấn thẳng, chèn mang company_id khác, đọc price_set_at) = 8 ô». E8 expected nói «ca mới duyệt 8 ô». Ca 32 chỉ kiểm một chiều B→A: B thấy 1 mức, B thấy 0 mức của A, B chèn mức mang company_id của A bị chặn bởi row-level security, B đếm 0 dòng tin của A. Chiều A→B không có: A không thử chèn mức mang company_id của B và không thử đọc price_set_at của tin B (B cũng không có tin nào). Lối «API đọc» không có ở cả hai sàn: ca SQL không đi qua API, còn các ca API trong tests/db/lich-su-muc-thue-phi.db.test.ts (E2, E9-db) chỉ chạy trong sàn A, không có ô đọc chéo sàn qua GET /api/v1/company/fee-schedule. Ca cũng không đếm ô hay in «8 ô». Các phần tử còn lại là kiểm đối chứng của A (đọc 3 mức, thêm 1, thấy price_set_at), không phải ô của ma trận.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **New entity FeeScheduleVersion has no owning module in architecture/modules.yaml**
  Người dùng thấy gì: Một bảng ghi chú nội bộ về việc mô-đun nào sở hữu lịch sử mức thuế phí còn thiếu. Người dùng không thấy khác biệt nào khi dùng sản phẩm.
  Căn cứ: Chỉ là sổ sách nội bộ, không ảnh hưởng số liệu hay màn hình của người dùng, và bổ sung sau rất rẻ.
  file: `architecture/modules.yaml`
  severity: medium
  Đề xuất: known-limits

- **The «mức cũ» (old schedule) rule lives in src/app instead of the module that owns the entity**
  Người dùng thấy gì: Nhãn «mức cũ» hiện đúng như đã duyệt. Quy tắc quyết định nhãn nằm ở chỗ chưa gọn, nên sau này sửa quy tắc có thể phải sửa nhiều nơi.
  Căn cứ: Không gây sai số liệu hôm nay, chỉ làm việc bảo trì về sau khó hơn một chút.
  file: `src/app/(app)/inventory-fees.ts`
  severity: medium
  Đề xuất: known-limits

- **FeeScheduleVersion ontology points `code.tests` at a file that does not test it**
  Người dùng thấy gì: Tài liệu mô hình nghiệp vụ trỏ nhầm tới tệp kiểm thử của mục khác. Người dùng không bị ảnh hưởng.
  Căn cứ: Chỉ làm người đọc tài liệu tìm nhầm chỗ, không đụng tới dữ liệu hay màn hình, và sửa một dòng là xong.
  file: `ontology/entities/FeeScheduleVersion.yaml`
  severity: low
  Đề xuất: known-limits

- **Hand-written FeeScheduleVersion type shadows the generated domain type of the same name**
  Người dùng thấy gì: Hai kiểu dữ liệu trùng tên có thể làm lập trình viên nhập nhầm sau này. Người dùng hiện không thấy lỗi nào.
  Căn cứ: Rủi ro chỉ ở lúc viết code về sau, không làm sai số liệu hiện tại, và đổi tên sau này không đắt.
  file: `src/modules/company-config/fee-schedule.ts`
  severity: low
  Đề xuất: known-limits

- **readFeeItems is new production code used only by a test**
  Người dùng thấy gì: Có một hàm thừa chỉ dùng trong kiểm thử. Người dùng không thấy gì.
  Căn cứ: Chỉ là mã dư, vô hại với người dùng, công sửa không đáng kể so với lợi ích.
  file: `src/modules/company-config/fee-store.ts`
  severity: low
  Đề xuất: wont-fix

- **Shape 5 (tuyên ma trận nhưng chỉ có điểm-case): luu-6-lan chỉ so nội dung mức cũ ở 3 trong 6 lần Lưu**
  Người dùng thấy gì: Bài kiểm thử chưa soi kỹ nội dung các mức cũ ở vài lần Lưu. Nếu có lỗi sửa đè mức cũ ở đúng các lần đó thì bài kiểm thử có thể không bắt được.
  Căn cứ: Hành vi theo hợp đồng đã được kiểm ở các lần chính, lỗ hổng chỉ nằm ở độ chặt của kiểm thử, và bổ sung sau không đắt.
  file: `tests/db/lich-su-muc-thue-phi.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 5 (tuyên ma trận nhưng chỉ có điểm-case): cac-muc-12-o không so số dòng và chữ dòng đầu ở ô C và ô D**
  Người dùng thấy gì: Bài kiểm thử khung «Các mức đã áp» chưa soi hết từng ô vai và sàn. Một lỗi sắp xếp chỉ lộ khi có hơn 10 mức có thể lọt qua.
  Căn cứ: Màn hình đúng theo hợp đồng ở các ca chính, lỗi nếu có chỉ là thứ tự hiển thị, người dùng tải lại không mất dữ liệu.
  file: `src/modules/company-config/ui/fee-versions-part.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Shape 4 (assertion âm-tính-một-mình): chu-tu-bang-nhan quét «không có nhãn viết tay» mà không có đối chứng dương**
  Người dùng thấy gì: Bài canh chữ hiển thị có thể bỏ sót một nhãn viết tay theo dạng chữ khác. Khi đó người dùng có thể thấy chữ không đồng bộ với bảng nhãn chung.
  Căn cứ: Hậu quả chỉ là lệch chữ trên giao diện, không mất dữ liệu, dễ sửa khi phát hiện.
  file: `src/modules/company-config/ui/fee-versions-part.test.tsx`
  severity: low
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 2/9 lỗi rơi vào file không bộ đo nào phủ (architecture/modules.yaml, tests/db/lich-su-muc-thue-phi.db.test.ts) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
