# Review findings: danh-muc-du-an-vnre (round 2)

## Trong hợp đồng

- **The linked-project list still cuts the words that tell two catalog projects of one name apart when those words are longer than the name minus 8 characters** — `src/modules/company-config/ui/link-project.tsx:52` · medium · AC: AC-4
  The round 2 fix splits the cell so the name is cut and the telling words stay whole. linkedCell() only splits when `p.name.length >= p.hint.length + NAME_KEPT_CH`. Otherwise it returns the whole string `name · hint` as one text with `tell: null`. The column's reading length is 32 characters (LINKED_READING_CH), and TypedCell cuts from the end, so the telling words are what gets lost.  Example: two catalog projects named «Vinhomes Smart City» (19 characters) in the same ward. projectTells() drops the shared ward and leaves the builder names, «Công ty Cổ phần Đầu tư Một» and «Công ty Cổ phần Đầu tư Hai» (26 characters each). The whole text is 48 characters, over 32, and 19 >= 26 + 8 is false, so the cell does not split. Both rows then read about «Vinhomes Smart City · Công ty Cổ…» and look the same. This happens whenever the grid has no spare width: spreadSpareCh gives spare room to the company's own name column first, so 1024 px or long own names trigger it.  This is the same defect that made E16 red in round 1. The E16 expectation now says the telling words are never cut. The unit and e2e cases miss it because their hints are short («[MAU] Chủ Bốn», 13 characters) beside either a short name that fits in 32 characters or a 39-character name that splits. A short name with a long builder name, the usual shape of a Vietnamese company name, is not tested. The code comment says such a cell «reads whole on hover», but the list itself does not tell the two projects apart.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **E11 now measures the import's project comparison, but its `paths` leave out `src/modules/imports/**`**
  Người dùng thấy gì: Hôm nay người dùng chưa gặp gì. Nhưng nếu sau này phần nạp tệp bị sửa, lời hỏi lại về căn thuộc dự án kia sau khi gỡ nối có thể hỏng mà lần nghiệm thu vẫn báo đạt.
  Căn cứ: Không làm sai hay lộ dữ liệu hiện tại, chỉ làm yếu lớp canh cho lần sửa sau và bổ sung sau rất rẻ.
  file: `_acceptance/danh-muc-du-an-vnre/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **The new `apart` rule in standingIn has no test, though a test title claims it**
  Người dùng thấy gì: Người dùng chưa gặp lỗi nào. Nếu sau này luật này bị làm hỏng, việc hoàn tác một lần nạp tệp sau khi gỡ nối có thể sai mà không bài kiểm nào báo.
  Căn cứ: Chỉ là thiếu lớp canh cho một tình huống hẹp, không làm sai dữ liệu hiện tại và thêm sau được với chi phí thấp.
  file: `tests/db/danh-muc-du-an-vnre-import.ts`
  severity: medium
  Đề xuất: known-limits

- **imports reads `unlinked_at` straight from company-config's table and restates the «taken back» rule in SQL**
  Người dùng thấy gì: Người dùng không thấy khác biệt gì hôm nay. Nếu sau này cách ghi việc gỡ nối thay đổi, phần nạp tệp có thể hiểu lệch dự án nào đã được gỡ.
  Căn cứ: Đây là nợ về cách tổ chức bên trong, không làm mất hay lộ dữ liệu, dọn sau được khi có việc chạm lại phần này.
  file: `src/modules/imports/store.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình): bài «never says where the catalog's of that name stand» không đi qua luật nó nêu tên**
  Người dùng thấy gì: Người dùng chưa gặp lỗi nào. Nếu sau này luật này hỏng, việc hoàn tác một lần nạp tệp sau khi gỡ nối có thể sai mà bài kiểm vẫn báo đạt.
  Căn cứ: Chỉ yếu ở lớp canh cho một tình huống hẹp, không làm sai dữ liệu hiện tại và bổ sung sau rất rẻ.
  file: `tests/db/danh-muc-du-an-vnre-import.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên cả lớp, chỉ có điểm-case): «chữ phân biệt không bao giờ bị cắt» bỏ trống nhánh tên ngắn đi với chữ phân biệt dài**
  Người dùng thấy gì: Trường hợp tên dự án ngắn mà tên chủ đầu tư dài chưa được kiểm, nên việc hai dự án trùng tên trông giống nhau trong danh sách có thể lọt qua mà không ai biết.
  Căn cứ: Bản thân việc thiếu ca kiểm không làm người dùng mất dữ liệu, và ca còn thiếu thêm được rẻ cùng lúc xử lý lỗi cắt chữ.
  file: `src/modules/company-config/ui/link-project.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **company-config đọc thẳng bảng mới của module catalog (catalog_project_sources) thay vì qua cửa công khai (r1 · tệp đã đổi)**
  Người dùng thấy gì: Hôm nay người dùng không thấy khác gì. Về sau, nếu cách lưu dự án danh mục đổi, danh sách dự án ở màn của sàn có thể hỏng mà không được báo trước.
  Căn cứ: Đây là nợ về tổ chức bên trong, không làm lộ hay mất dữ liệu; nên ghi lại và dọn khi đụng tới phần danh mục.
  file: `src/modules/company-config/projects.ts`
  severity: medium
  Đề xuất: known-limits

- **Hàm truy vấn cơ sở dữ liệu được xuất qua index.ts, cửa dành cho kiểu và luật thuần (r1)**
  Người dùng thấy gì: Người dùng không gặp khác biệt nào; chỉ là một lối đọc dữ liệu được đặt không đúng chỗ theo quy ước của kho.
  Căn cứ: Lệch có chủ ý để phục vụ bài kiểm, không ảnh hưởng người dùng hay dữ liệu, chi phí chỉnh lại lớn hơn lợi ích.
  file: `src/modules/catalog/index.ts`
  severity: low
  Đề xuất: wont-fix

- **A waiting unit in the company's own project of the same name takes the catalog's building off its complex in the tree (r1 · tệp đã đổi)**
  Người dùng thấy gì: Khi sàn có dự án tự tạo trùng tên dự án danh mục và một căn chờ khớp ở cùng toà, cả toà đó, gồm căn của danh mục, có thể rơi ra khỏi phân khu trong cây vị trí.
  Căn cứ: Người dùng nhìn thấy ngay và tải lại không hết, dù không mất hay lộ dữ liệu; nên làm thành một việc sửa riêng.
  file: `src/app/(app)/inventory-view.ts`
  severity: medium
  Đề xuất: new-contract

- **Hình dạng 4 (âm tính không có đối chứng đúng đường): E13 dựng bản khách mà bỏ tham số `catalog` sản phẩm luôn truyền (r1 · tệp đã đổi)**
  Người dùng thấy gì: Chưa thấy thông tin nội bộ nào lọt ra khách, nhưng bài kiểm không thử đúng đường của căn thuộc danh mục, nên nếu sau này lọt ở đường đó thì sẽ không được báo.
  Căn cứ: Liên quan việc giữ thông tin nội bộ khỏi khách nên người duyệt cần biết, dù hiện chưa có dấu hiệu lộ và việc bổ sung phép thử không đắt.
  file: `tests/db/danh-muc-du-an-vnre.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 1 (đo chỉ dẫn thay vì đầu ra): E14 soi chữ của kiểu TypeScript, không đọc câu trả lời của Cài đặt (r1)**
  Người dùng thấy gì: Hiện người dùng không gặp gì; nếu sau này màn Cài đặt lại tải cả danh sách dự án danh mục và chậm đi, bài kiểm có thể không phát hiện.
  Căn cứ: Hậu quả nhẹ, chỉ là chậm, không mất hay lộ dữ liệu, và bổ sung phép đo sau này không đắt.
  file: `_acceptance/danh-muc-du-an-vnre/rang/bai-cu.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, thiếu ô ma trận): bộ kiểm cách ly không có ca cho cột nối và cột «đến qua dự án nào» như E12 hứa (r1 · tệp đã đổi)**
  Người dùng thấy gì: Chưa thấy sàn nào chạm được dữ liệu của sàn khác, nhưng bộ kiểm cách ly chưa thử phần nối dự án mới, nên một sơ hở sau này ở đó có thể không bị phát hiện.
  Căn cứ: Liên quan cách ly giữa các sàn nên người duyệt nên cân nhắc đảo đề xuất; hiện chưa có dấu hiệu lộ và việc bổ sung ca kiểm không đắt.
  file: `db/tests/cach-ly.sql`
  severity: medium
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
