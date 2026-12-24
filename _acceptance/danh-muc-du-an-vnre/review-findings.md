# Review findings: danh-muc-du-an-vnre (round 1)

## Trong hợp đồng

- **After a link is taken back, an import still treats the company's project and the catalog project of the same name as one, so rows land on the other project's unit without a question** — `src/modules/imports/file-context.ts:783` · medium · AC: AC-7
  otherProject falls back to comparing names when one side has no catalog key. A company project whose link was taken back has no leadsTo (leadsAmong returns undefined when `unlinked`), so against the catalog project of the same name the function returns false, meaning 'same project'. I confirmed this by running it: catalog {subdivisionKey, name N} against own {pendingSubdivisionId, name N} gives false.  The person has explicitly said these are two different projects. The rest of this change honours that: decided() and leadsAmong keep the unlinked project as itself, and add-listing.ts inProject says «One whose link was taken back leads to itself, so an equal name is another project».  Effect: the person takes back the link of own project N while the catalog also has a project N, then imports a file and chooses one of the two. A code that resolves to a unit in the other project does not get the `other-project` question in table.ts standsElsewhere. The row is written straight onto that unit: a listing on the catalog's unit when the own project was chosen, or on the own project's waiting unit when the catalog's was chosen. standingIn in imports/store.ts uses the same name comparison, so it also records that unit as standing in the project the row said.  The context needs to carry that the own project was unlinked, so that equal names do not count as the same project in that case.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **company-config đọc thẳng bảng mới của module catalog (catalog_project_sources) thay vì qua cửa công khai**
  Người dùng thấy gì: Hôm nay người dùng không thấy khác gì. Về sau, nếu cách lưu dự án danh mục đổi, danh sách dự án ở màn của sàn có thể hỏng mà không được báo trước.
  Căn cứ: Đây là nợ về tổ chức bên trong, không làm lộ hay mất dữ liệu; nên ghi lại và dọn khi đụng tới phần danh mục.
  file: `src/modules/company-config/projects.ts`
  severity: medium
  Đề xuất: known-limits

- **Hàm truy vấn cơ sở dữ liệu được xuất qua index.ts, cửa dành cho kiểu và luật thuần**
  Người dùng thấy gì: Người dùng không gặp khác biệt nào; chỉ là một lối đọc dữ liệu được đặt không đúng chỗ theo quy ước của kho.
  Căn cứ: Lệch có chủ ý để phục vụ bài kiểm, không ảnh hưởng người dùng hay dữ liệu, chi phí chỉnh lại lớn hơn lợi ích.
  file: `src/modules/catalog/index.ts`
  severity: low
  Đề xuất: wont-fix

- **A waiting unit in the company's own project of the same name takes the catalog's building off its complex in the tree**
  Người dùng thấy gì: Khi sàn có dự án tự tạo trùng tên dự án danh mục và một căn chờ khớp ở cùng toà, cả toà đó, gồm căn của danh mục, có thể rơi ra khỏi phân khu trong cây vị trí.
  Căn cứ: Người dùng nhìn thấy ngay và tải lại không hết, dù không mất hay lộ dữ liệu; nên làm thành một việc sửa riêng.
  file: `src/app/(app)/inventory-view.ts`
  severity: medium
  Đề xuất: new-contract

- **Hình dạng 4 (âm tính không có đối chứng đúng đường): E13 dựng bản khách mà bỏ tham số `catalog` sản phẩm luôn truyền**
  Người dùng thấy gì: Chưa thấy thông tin nội bộ nào lọt ra khách, nhưng bài kiểm không thử đúng đường của căn thuộc danh mục, nên nếu sau này lọt ở đường đó thì sẽ không được báo.
  Căn cứ: Liên quan việc giữ thông tin nội bộ khỏi khách nên người duyệt cần biết, dù hiện chưa có dấu hiệu lộ và việc bổ sung phép thử không đắt.
  file: `tests/db/danh-muc-du-an-vnre.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 1 (đo chỉ dẫn thay vì đầu ra): E14 soi chữ của kiểu TypeScript, không đọc câu trả lời của Cài đặt**
  Người dùng thấy gì: Hiện người dùng không gặp gì; nếu sau này màn Cài đặt lại tải cả danh sách dự án danh mục và chậm đi, bài kiểm có thể không phát hiện.
  Căn cứ: Hậu quả nhẹ, chỉ là chậm, không mất hay lộ dữ liệu, và bổ sung phép đo sau này không đắt.
  file: `_acceptance/danh-muc-du-an-vnre/rang/bai-cu.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, thiếu ô ma trận): bộ kiểm cách ly không có ca cho cột nối và cột «đến qua dự án nào» như E12 hứa**
  Người dùng thấy gì: Chưa thấy sàn nào chạm được dữ liệu của sàn khác, nhưng bộ kiểm cách ly chưa thử phần nối dự án mới, nên một sơ hở sau này ở đó có thể không bị phát hiện.
  Căn cứ: Liên quan cách ly giữa các sàn nên người duyệt nên cân nhắc đảo đề xuất; hiện chưa có dấu hiệu lộ và việc bổ sung ca kiểm không đắt.
  file: `db/tests/cach-ly.sql`
  severity: medium
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
