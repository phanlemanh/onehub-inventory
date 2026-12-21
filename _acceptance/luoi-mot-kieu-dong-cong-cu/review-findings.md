# Review findings: luoi-mot-kieu-dong-cong-cu (round 2)

## Trong hợp đồng

- **Hình dạng 5 — tuyên quét LỚP «chữ Cột tới nút qua bất kỳ khoá nào» nhưng mục miễn là một đường mang chữ không ai kiểm** — `tests/luoi-mot-kieu.test.tsx:162` · medium · AC: AC-8
  Bản sửa lượt 1 (decision d-…-20, commit 0ffe79f6 «the sweep reads the word, not the key») tuyên rằng checkOneColumnButton bắt mọi đường để chữ «Cột» quay lại thành một nút riêng. Nhưng WORD_ALLOWED (dòng 162-172) miễn theo DÒNG ĐỊNH NGHĨA chứ không theo CHỖ ĐỌC: dòng `columnsMenu: "Cột",` trong src/components/candidate/grid-copy.ts:170 chính là GRID_I18N.labels.columnsMenu, mang đúng chữ «Cột». Một tệp lưới viết `<Button>{GRID_I18N.labels.columnsMenu}</Button>` sẽ lọt cả ba lớp kiểm: WORD_STRING (dòng 159) không thấy chuỗi literal, OWN_WORD chỉ bắt `>Cột<`, aria-label/title literal và `\bsheet\.columns\b` (không khớp `labels.columnsMenu`), còn DataGridColumnVisibility/columns-toggle thì không dùng. Bảng bài phá (dòng 224-236 và bài «break: the word added to the grid's copy…») chỉ có điểm-case với chuỗi literal nằm trong cùng tệp hoặc thêm khoá mới vào grid-copy; không có case đọc khoá đã được miễn từ tệp khác. Vì vậy lời hứa «một khoá khác tên mang chữ Cột tới nút thì đỏ» chưa được đo trọn: chính khoá được miễn là đường lọt còn lại, đúng loại lỗi mà lượt 1 trả về.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Shape 3 (checks that a count changed when the promise is a relation): unticking a column checks only the column count, not that the header of that column left (r1 · tệp đã đổi)**
  Người dùng thấy gì: Khi bỏ tích một cột trong «Hiển thị», bài thử chỉ đếm số cột còn lại chứ không kiểm đúng cột đã chọn có biến mất. Nếu có lỗi ẩn nhầm cột thì bài thử có thể không bắt được.
  Căn cứ: Hậu quả nhẹ: lỗi ẩn nhầm cột rất ít khả năng xảy ra, người dùng thấy ngay và tự tích lại được, không mất dữ liệu.
  file: `tests/e2e-db/luoi-mot-kieu.spec.ts`
  severity: low
  Đề xuất: known-limits

- **Shape 4 (negative assertion alone, with no positive control): the «still has a grouping button» branch of oldButtons is never shown to fire (r1 · tệp đã đổi)**
  Người dùng thấy gì: Bài thử chưa chứng minh được rằng nó sẽ báo khi nút «Nhóm theo …» riêng quay lại trên dòng công cụ. Nếu nút ấy lỡ xuất hiện lại, bài thử có thể im lặng.
  Căn cứ: Hậu quả nhẹ: nếu có lỗi chỉ là một nút thừa hiện trên dòng công cụ, người dùng thấy ngay, không mất dữ liệu; thêm đối chứng sau rẻ nhưng chưa cấp bách.
  file: `tests/e2e-db/luoi-mot-kieu.spec.ts`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
