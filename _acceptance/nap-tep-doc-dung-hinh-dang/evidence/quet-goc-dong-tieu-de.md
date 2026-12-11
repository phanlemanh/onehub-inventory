# Quét gốc: mọi chỗ đọc dòng tiêu đề, khoá cột hay số dòng (lượt 5, theo G-1112-26)

Gốc chung của ba lỗi cùng họ (lượt 3: khoá cột bỏ ô trống; lượt 4: số dòng đếm theo dòng tiêu đề máy tìm; lượt 4: bản
xem trước về muộn đè trang mới) là mỗi chỗ tự suy «dòng tiêu đề / cột / bảng đang xem» theo cách riêng. Bảng dưới liệt
MỌI chỗ trong `src/modules/imports/**` và màn Nạp tệp đọc một trong ba thứ ấy, ở commit của lượt 5, kèm nguồn nó lấy.

Luật một nguồn sau lượt 5: **trang đang chọn** luôn đọc từ dòng tiêu đề trong `Shape` (người chọn, hoặc máy chọn khi
người chưa bấm); **trang khác** (để liệt nút và để gộp) đọc từ dòng tiêu đề máy tìm, vì người không chọn được dòng
tiêu đề của trang không đang chọn; **bản xem trước** chỉ nhận câu trả lời của lần hỏi mới nhất.

Cách quét: `grep -rn "headerRowOf\|sheetsInfo\|\.headerRow\|rowCount\|headerKey\|headersAt\|dataRows\|defaultShape\|sameHeaderOf\|tableOfShape\|readShape\|readTable\|countValueRows\|ROW_LIMIT" src/` rồi đọc từng chỗ thuộc nạp tệp.

| Chỗ | Đọc gì | Nguồn sau lượt 5 | Đúng chưa |
| --- | --- | --- | --- |
| `shape.ts` `headerRowOf` | dòng tiêu đề máy tìm | luật tìm tiêu đề (AC-4) | đúng — chỉ là luật máy, không biết người chọn |
| `shape.ts` `headersAt` | tên cột của một dòng | dòng được truyền vào | đúng — không tự chọn dòng |
| `shape.ts` `dataRows` | dòng dữ liệu dưới một dòng tiêu đề | dòng được truyền vào | đúng |
| `shape.ts` `sheetsInfo` | dòng tiêu đề và số dòng mỗi trang | trang đang chọn: `Shape.headerRow`; trang khác: máy tìm | **SỬA ở lượt 5** — trước đây mọi trang đếm từ dòng máy tìm (lỗi t2 của lượt 4); ca (13b) của E1 và một kiểm của E2 đỏ trên mã cũ |
| `shape.ts` `defaultShape` | trang và dòng tiêu đề khi vừa mở tệp | máy tìm | đúng — lúc ấy người chưa chọn gì |
| `shape.ts` `headerKey` | khoá so tiêu đề để gộp | tên cột theo vị trí, bỏ ô trống ở cuối | sửa ở lượt 4 (3abd9899); đối chứng dương chạm luật bỏ ô trống ở cuối THÊM ở lượt 5 (lỗi t4), đỏ khi bỏ luật ấy |
| `shape.ts` `sameHeaderOf` | trang nào cùng tiêu đề | trang đang chọn: `Shape.headerRow`; trang khác: máy tìm | đúng — cùng nguồn với `tableOfShape` khi gộp |
| `shape.ts` `tableOfShape` | bảng của lựa chọn | trang đang chọn: `Shape.headerRow`; trang gộp: máy tìm | đúng — cùng nguồn với `sameHeaderOf` |
| `read-file.ts` `readShape` | kiểm trần 5.000 dòng, tên trang | bảng của `tableOfShape` | đúng |
| `read-file.ts` `readShape` khi không có `Shape` | quá dài hay rỗng | máy tìm (`defaultShape` từng trang) | đúng — không có lựa chọn của người |
| `read-file.ts` `readTable` | bảng khi vừa mở tệp | `defaultShape` | đúng |
| `read-file.ts` `countValueRows` (chặn sớm 50.000 dòng) | số dòng có chữ của trang đầu có chữ | đếm thô trước khi đọc | KHÔNG đổi ở NT-A — lỗi t3, G đồng ý ghi cho chủ kho quyết ở Cổng Bằng chứng |
| `read-from-file.tsx` `info`, nút trang, ô chọn trang | số dòng mỗi trang | `sheetsInfo(book, ROW_LIMIT, shape)` | **SỬA ở lượt 5** (cùng nhát với `sheetsInfo`) |
| `read-from-file.tsx` `mergedRows`, `canMerge`, nút «Gộp N trang · M dòng» | tổng dòng khi gộp | trang đang chọn: `Shape.headerRow`; trang gộp: máy tìm | **SỬA ở lượt 5** — nay bằng đúng số dòng `tableOfShape` sẽ đọc |
| `read-from-file.tsx` `pick` | dòng tiêu đề khi bấm một trang | trang khác: máy tìm; bấm lại trang đang chọn: giữ dòng người chọn | đúng |
| `read-from-file.tsx` huy hiệu «Dòng tiêu đề», dòng mờ phía trên | dòng tiêu đề | `Shape.headerRow` | đúng |
| `import-wizard.tsx` `refresh` → `marked` | bản xem trước của bảng đang xem | câu trả lời của lần hỏi MỚI NHẤT | **SỬA ở lượt 5** — trước đây câu trả lời về muộn của trang cũ đè trang mới, và «Áp» gửi dòng trang mới với số đếm trang cũ (lỗi t1 của lượt 4, xếp vào AC-1 theo G-1112-26); ca «two sheet presses» của E2 đỏ trên mã cũ |
| `import-wizard.tsx` `applyShape`, `onFile` | bảng đang xem | `readShape` / `readTable`; mọi câu trả lời đang chờ bị bỏ | **SỬA ở lượt 5** (cùng nhát) |
| `import-wizard.tsx` `openImport` `expected` | số đếm gửi máy chủ để chặn lệch | `marked` của lần hỏi mới nhất | đúng sau nhát sửa trên |
| `import-wizard.tsx` dòng «tên tệp · N dòng» | số dòng | `table.rows.length` | đúng |
| `imports-http.ts`, `mark.ts`, `table.ts` (máy chủ) | tiêu đề và dòng | bảng trình duyệt gửi lên | đúng — máy chủ không tự tìm lại dòng tiêu đề |

Chiều đỏ của ba nhát sửa lượt 5: `evidence/do-truoc-khi-sua.txt`, mục «Lượt 5».
