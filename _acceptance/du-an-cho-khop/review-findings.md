# Review findings: du-an-cho-khop (round 1)

## Trong hợp đồng

- **Hình dạng 4 (âm tính một mình): phép so «match after a load» của E9 không thể đỏ** — `tests/db/du-an-cho-khop.db.test.ts:625` · medium · AC: AC-7
  E9 hứa: căn ở dự án tự tạo X vẫn chờ khớp sau khi «chạy lượt khớp sau nạp». Bài gọi `await matchAfterCatalogLoad(w.pool, w.db.owner)`, bỏ giá trị trả về ({companies, matched, skipped}), rồi `stays("match after a load")` chỉ so `unit_key` là null. Nhưng matchAfterCatalogLoad (db/scripts/nap-danh-muc.ts, câu select `due`) chỉ lấy căn có `p.subdivision_key is not null`. Căn LK07-07 lúc này chỉ mang `pending_subdivision_id`, và thế giới của bài không có căn chờ nào khác. `due` vì thế rỗng và lượt khớp không chạy cho sàn nào. Phép so vẫn xanh dù bộ lọc `of_company` hay điều kiện `pending_subdivision_id is null` bị gỡ. Bài không có đối chứng dương, ví dụ một căn mang dự án danh mục phải được chính lượt này khớp. Thêm nữa, mã thấp tầng không có dự án thì không bao giờ khớp (luật NT-G ghi ở matchPendingUnits). Chứng minh đỏ E9-khop-nham chỉ đỏ ở «match button», không phải ở «match after a load».
- **Hình dạng 5 (tuyên quét lớp, chỉ bắt vài điểm-case): mot-luat-ten.py không thấy cách viết tự nhiên của phép so tên thứ hai** — `_acceptance/du-an-cho-khop/rang/mot-luat-ten.py:15` · medium · AC: AC-7
  E10 hứa quét nguồn để «không nơi nào khác so tên dự án», với chiều đỏ «second project name rule at <tệp>:<dòng>». Biểu thức NAME chỉ nhận `subdivisionName`, `projectName`, `project(s).name`, `subdivision(s).name`. SECOND chỉ bắt khi tên ấy nằm trong lời gọi fold/lower... hoặc đứng trước like. Đã thử trên bản chép src/ có thêm một tệp trong modules/listings chứa bốn phép so: `fold(p.name) === fold(typed)`, `p.name.toLowerCase() === typed.toLowerCase()`, SQL `from catalog_nodes n ... lower(n.name) = lower($1)`, và `x.subdivisionName.trim() === y.trim()`. Kết quả: exit 0, in «602 files, one rule, one door». Chỉ khi thêm `fold(x.projectName)` nó mới đỏ. `p.name` lại là cách chính projects.ts đang viết, nên luật thứ hai chép theo mã sẵn có sẽ lọt. Không có ma trận dạng viết nào kiểm bộ quét này, và pha-do.py không có ca E10.
- **Hình dạng 5 (tuyên lớp, thiếu phần tử): E11 hứa so md5 bảng danh mục, không bài nào so** — `_acceptance/du-an-cho-khop/evals.yaml:121` · medium · AC: AC-8
  `expected` của E11 ghi «md5 các bảng danh mục trước và sau bằng nhau», là phép đo của vế AC-8 «danh mục dùng chung không đổi dòng nào». chay.sh E11 chạy cach-ly.sh, hai nhóm AC-8 của du-an-cho-khop.db.test.ts và du-an-cho-hoi-quyen-mot-lan.db.test.ts. Tìm `md5` trong các tệp ấy và trong db/tests/cach-ly.sql: không có kết quả nào. Bài «AC-8 · two companies» (dòng 305) cũng không đọc catalog_nodes, catalog_units hay catalog_aliases trước và sau. E11 xanh mà vế này chưa được đo. Mẫu so md5 đã có sẵn ở tests/db/bo-truong-theo-loai-hinh.db.test.ts:112.
- **Hình dạng 5 (tuyên lớp, chỉ có điểm-case): E5 và E10 hứa kết quả trên căn mà bài không tạo hoặc không đo** — `tests/db/du-an-cho-khop.db.test.ts:144` · medium · AC: AC-3
  E5 hứa hai người «lưu bốn cách viết của một tên → một dự án, bốn căn cùng liên kết», và tên trùng danh mục thì «căn mang khoá danh mục». Bài «four spellings…» (dòng 144) và bài «a name the catalog has…» chỉ gọi thẳng `resolveProject` rồi so mã trả về. Chúng không tạo căn nào và không đọc `company_pending_units`, nên liên kết của căn không được đo trong nhóm AC-3. E10 hứa hai căn đang mang dự án tự tạo «gán lại theo lô thì mang dự án danh mục» sau khi danh mục có tên ấy. Bài AC-7 (dòng 277) dừng ở chỗ hai căn vẫn giữ dự án cũ, không có lời gọi gán nào sau khi nạp.
- **Hình dạng 5 (tuyên lớp «bài cũ xanh», danh sách thiếu tệp): E12 bỏ ngoài các bài nạp tệp nhap-excel và bài dán** — `_acceptance/du-an-cho-khop/rang/chay.sh:82` · medium · AC: AC-9
  E12 hứa bài cũ của «thêm căn, gán và khớp căn (NT-G), nạp tệp, dán từ Sheet xanh». OLD_UNIT chỉ lấy `tests/nhap-tep*`, `tests/nap-tep*`, `tests/them-can*` và layer-screen. Cả họ `tests/nhap-excel-*.test.ts*` không khớp mẫu nào. OLD_DB cũng không có tests/db/nhap-excel.db.test.ts, là bài chạy các cửa /api/v1/imports trên Postgres thật. Bài dán src/modules/listings/ui/listing-paste.test.ts và tests/e2e/dan-tu-excel.spec.ts cũng vắng; phần dán chỉ được chạm qua them-can-tren-luoi. tests/db/ten-du-an-can-cho.db.test.ts, bài đọc tên dự án của căn chờ ngay trước hàng này, cũng không có. `need` chỉ kiểm tệp đã liệt kê, không báo phần tử thiếu, nên E12 xanh không chứng minh cả lớp.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **POST /api/v1/listings ghi dự án cho căn chờ khớp mà không hỏi quyền assignPendingUnitProject**
  Người dùng thấy gì: Khi thêm căn mới, cửa thêm căn chưa hỏi riêng quyền gán dự án. Hôm nay chưa ai lách được, nhưng nếu sau này thu quyền gán thì người thêm căn vẫn gán được dự án.
  Căn cứ: Chưa có người dùng nào bị ảnh hưởng vì các vai thêm căn đều đã có quyền gán; chỉ thành vấn đề khi đổi bảng quyền sau này, lúc đó sửa nhỏ và rẻ.
  file: `src/modules/listings/add-listing.ts`
  severity: medium
  Đề xuất: known-limits

- **Module listings đọc thẳng bảng company_pending_subdivisions và catalog_nodes của module khác**
  Người dùng thấy gì: Cách đọc tên dự án của căn chờ nằm rải ở ba chỗ, nên khi nối dự án sàn với danh mục về sau phải sửa cả ba. Người dùng hiện tại không thấy khác gì.
  Căn cứ: Không ảnh hưởng gì tới người dùng hôm nay, chỉ làm việc nối với danh mục sau này tốn công hơn; ghi lại để hàng nối danh mục xử lý.
  file: `src/modules/listings/add-listing.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên lớp, thiếu ma trận): phần lớn chiều đỏ ghim trong evals.yaml không có ca phá**
  Người dùng thấy gì: Nhiều phép kiểm của tính năng chưa được chứng minh là biết báo đỏ khi có lỗi thật. Người dùng không thấy ngay, nhưng độ tin cậy của bộ kiểm thấp hơn ghi trong hồ sơ.
  Căn cứ: Không làm mất dữ liệu hay hỏng màn nào của người dùng; chỉ là khoảng trống trong bằng chứng kiểm, bổ sung dần được.
  file: `_acceptance/du-an-cho-khop/rang/pha-do.py`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay không rút từ bên ghi): hộp gán được thử với mã trạng thái máy chủ không bao giờ trả**
  Người dùng thấy gì: Một bài kiểm hộp gán dùng mã lỗi giả khác mã thật. Hôm nay màn xử lý đúng, nhưng nếu sau này màn phân biệt các mã lỗi thì bài kiểm sẽ không bắt được sai.
  Căn cứ: Người dùng không bị ảnh hưởng hôm nay và sửa bài kiểm rất rẻ khi cần.
  file: `tests/du-an-cho-khop-gan.test.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (không ghim thông điệp): lý do lưu hỏng ở E7 chỉ cần có một chữ cái**
  Người dùng thấy gì: Khi lưu dự án bị lỗi, bài kiểm chỉ xác nhận có một dòng chữ báo lỗi chứ không kiểm đúng câu. Nếu hiện nhầm câu thì bài kiểm vẫn xanh.
  Căn cứ: Người dùng vẫn thấy có báo lỗi và không mất chữ đã gõ; chỉ có rủi ro hiện sai câu, thử lại được.
  file: `tests/e2e-db/du-an-cho-khop.spec.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 1 (đo chữ trong mã nguồn thay vì đầu ra): «cùng một khối với ô Mã căn» được so bằng cách đọc tệp .tsx**
  Người dùng thấy gì: Việc ô Dự án giống ô Mã căn chỉ được kiểm bằng cách so tên thành phần dùng, không so hình thật. Nếu hai ô lệch nhau về hình dòng hay phím thì bài kiểm có thể không bắt được.
  Căn cứ: Chưa có bằng chứng ô hiển thị sai, và sai lệch giao diện nếu có thì thấy ngay bằng mắt và sửa rẻ.
  file: `tests/du-an-cho-khop-o.test.tsx`
  severity: low
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 4/11 lỗi rơi vào file không bộ đo nào phủ (_acceptance/du-an-cho-khop/rang/mot-luat-ten.py, _acceptance/du-an-cho-khop/evals.yaml, _acceptance/du-an-cho-khop/rang/pha-do.py, _acceptance/du-an-cho-khop/rang/chay.sh) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
