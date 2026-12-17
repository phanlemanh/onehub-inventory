# Review findings: thap-tang-danh-muc-bang-hang (round 2)

## Trong hợp đồng

Không có finding nào map được vào AC.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Migration 047 drops a column without the required `-- bo-sau:` line, so `make deploy` stops at the migration step on staging and production**
  Người dùng thấy gì: Lần triển khai đầu sau khi gộp sẽ dừng ở bước cập nhật cơ sở dữ liệu, nên không bản mới nào lên được staging hay bản thật, kể cả danh mục thấp tầng.
  Căn cứ: Hậu quả nặng vì chặn mọi lần triển khai, nhưng không mất dữ liệu và sửa rất rẻ (thêm một dòng ghi chú) nên cần việc riêng làm ngay trước khi gộp.
  file: `db/migrations/047_can_cho_khop_khoa_du_an_don.sql`
  severity: high
  Đề xuất: new-contract

- **Closing the «Gán dự án» dialog while a turn is in flight drops that turn's error, including a 403**
  Người dùng thấy gì: Nếu người dùng đóng hộp «Gán dự án» đúng lúc đang gửi mà lần gửi hỏng, họ không thấy báo lỗi nào dù chưa căn nào được gán.
  Căn cứ: Hiếm gặp, không mất dữ liệu và người dùng tự thấy căn chưa có dự án để gán lại, nên ghi hạn chế đã biết là đủ.
  file: `src/modules/company-config/ui/assign-project.tsx`
  severity: medium
  Đề xuất: known-limits

- **Typing the exact code of a low-rise catalog unit by hand offers only neighbouring units, from any project, as "is this the unit"**
  Người dùng thấy gì: Khi gõ đúng mã căn thấp tầng mà chưa chọn dự án, màn chỉ gợi ý các căn lân cận của nhiều dự án và không nói căn đúng cần chọn dự án trước, nên có thể gắn nhầm căn.
  Căn cứ: Có thể gắn nhầm dự án mà khó nhận ra, nhưng người dùng phải tự chọn gợi ý và sửa được về sau; cách sửa cần quyết định giao diện riêng.
  file: `src/modules/company-config/store.ts`
  severity: medium
  Đề xuất: new-contract

- **Closing the «Gán dự án» dialog while a request is in flight swallows that request's failure, including a 403**
  Người dùng thấy gì: Đóng hộp «Gán dự án» khi đang gửi mà gửi hỏng thì không có báo lỗi, và nếu người dùng vừa mất quyền thì nút gán vẫn hiện trên màn.
  Căn cứ: Hiếm, không mất dữ liệu, máy chủ vẫn từ chối thật nên không lộ quyền; tải lại màn là hết, nên ghi hạn chế đã biết.
  file: `src/modules/company-config/ui/assign-project.tsx`
  severity: medium
  Đề xuất: known-limits

- **One company's error ends the match pass for all later companies, and the log then says the pass did not run and matched 0**
  Người dùng thấy gì: Nếu một sàn gặp lỗi lúc máy tự khớp sau khi nạp danh mục, các sàn sau đó không được khớp và báo cáo ghi sai là khớp 0.
  Căn cứ: Chỉ xảy ra khi có lỗi hạ tầng, căn chờ vẫn nằm đó và được khớp ở lần nạp hay lần gán sau, nên không mất dữ liệu.
  file: `db/scripts/nap-danh-muc.ts`
  severity: medium
  Đề xuất: known-limits

- **Adding a unit to a row whose complex changed in the file breaks the foreign key, rolls back the whole load and stops the deploy**
  Người dùng thấy gì: Nếu người vận hành sửa tệp danh mục để chuyển một dãy sang khu phức hợp khác và thêm căn mới cùng lúc, lần nạp báo lỗi khó hiểu và chặn triển khai cho đến khi hoàn lại tệp.
  Căn cứ: Không mất dữ liệu vì cả lần nạp được hoàn lại, người vận hành tự gỡ bằng cách hoàn tệp, và tình huống này hiếm.
  file: `db/scripts/nap-danh-muc.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 — Tuyên quét LỚP nhưng chỉ có điểm-case: bài canh cột của lớp riêng không đọc được dạng `alter table` nhiều dòng mà kho đang dùng**
  Người dùng thấy gì: Bài kiểm canh cột của lớp riêng có thể bỏ sót một cột thêm sai nếu migration viết nhiều dòng, nên một lỗi như vậy có thể lọt qua mà bài kiểm vẫn xanh.
  Căn cứ: Không ảnh hưởng người dùng hiện tại, chỉ làm yếu lưới an toàn về sau; các migration hiện có đã đúng nên ghi lại là đủ.
  file: `tests/lop-rieng-ontology.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2 — Đồ giả viết tay đúng khuôn bên đọc: ca «chạy hai lần → thêm 0 căn, khớp 0» đo chính lệnh nạp giả**
  Người dùng thấy gì: Một bài kiểm của bước triển khai dùng lệnh nạp giả nên không bắt được nếu lệnh nạp thật đổi cách in hay nhân đôi dòng ở lần hai.
  Căn cứ: Việc không nhân đôi khi nạp lại đã được kiểm bằng cơ sở dữ liệu thật ở bài khác, nên rủi ro thấp và sửa thêm không đáng chi phí.
  file: `tools/deploy/deploy.test.ts`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 4 — Assertion âm tính một mình: «sàn B không đọc được dự án của sàn A» không có đối chứng dương trong ca**
  Người dùng thấy gì: Một bài kiểm cách ly giữa hai sàn chỉ kiểm bên không thấy mà không kiểm bên có quyền thật sự thấy, nên có thể xanh dù cửa đọc trả rỗng.
  Căn cứ: Cách ly đã được kiểm có đối chứng ở bộ kiểm cơ sở dữ liệu khác, người dùng không bị ảnh hưởng, nên chấp nhận và ghi vết.
  file: `tests/db/danh-muc-thap-tang.db.test.ts`
  severity: low
  Đề xuất: wont-fix

⚠ Cụm ngoài vùng phủ: 2/9 lỗi rơi vào file không bộ đo nào phủ (tests/lop-rieng-ontology.test.ts, tools/deploy/deploy.test.ts) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
