# Review findings: nap-tep-doc-dung-hinh-dang (round 4)

## Trong hợp đồng

- **Merge button and sheet buttons count rows from the machine's header row, not the header row the person chose** — `src/modules/imports/ui/read-from-file.tsx:833` · low · AC: AC-3
  info = sheetsInfo(book, ROW_LIMIT) works out rowCount from headerRowOf(...), the machine's header row. After the person presses 'Lấy làm tiêu đề' on another row, shape.headerRow is different, but mergedRows = [shape.sheet, ...same].reduce(... info[i].rowCount) still uses the machine's count for the chosen sheet. So the label 'Gộp N trang · X dòng' shows the wrong X, and so does the chosen sheet's own button (C.sheetButton(name, s.rowCount)). The limit check canMerge = mergedRows <= ROW_LIMIT runs on that wrong number too. A merge can be offered and then refused by readShape as too-many-rows, or the reverse. sameHeaderOf already uses shape.headerRow for the chosen sheet, so the offer and its count disagree.
- **The early row count still refuses the whole workbook when only its first sheet is huge, against NT-A's rule that an over-limit sheet is just shown disabled** — `src/modules/imports/read-file.ts:331` · low · AC: AC-1
  readBook still runs `if (countValueRows(bytes, EARLY_ROW_LIMIT)?.over) return too-many-rows` before reading anything. countValueRows only counts the first sheet that has a value (its doc comment still calls that 'the data sheet'). After NT-A the data sheet is the one with the most rows within the limit (defaultShape), and an over-limit sheet is shown disabled while the others can still be chosen (test (4), 6,000 + 40 rows). A workbook whose first sheet is a lookup or log sheet of more than 50,000 rows is refused as a whole, even when a later sheet is a valid unit list. The person never sees the 'Đọc từ tệp' block. Before this change the first sheet was always the one read, so the refusal was right then. Now it contradicts the new rule.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **A late preview answer for the previous sheet or header row can replace the preview of the one just chosen**
  Người dùng thấy gì: Nếu người dùng bấm đổi trang hoặc đổi dòng tiêu đề hai lần liên tiếp rất nhanh, màn có thể hiện cột của trang trước đè lên dòng của trang sau. Máy chủ chặn được khi số dòng khác nhau, nhưng không phải lúc nào cũng chặn.
  Căn cứ: Hiếm gặp, chỉ khi bấm dồn dập lúc mạng chậm, và người dùng tự gỡ được bằng cách bấm lại trang cần chọn; bản xem trước vẫn cho họ thấy sai trước khi áp.
  file: `src/modules/imports/ui/import-wizard.tsx`
  severity: medium
  Đề xuất: known-limits

- **Assertion âm tính một mình (hình dạng 4): đối chứng dương của ca (16b) không chạm tới luật bỏ cột trống ở cuối mà nó tuyên đo**
  Người dùng thấy gì: Một bài kiểm tra chưa thật sự thử trường hợp trang có cột trống ở cuối dòng tiêu đề. Người dùng chưa thấy lỗi gì, nhưng nếu sau này luật ấy hỏng thì chưa có bài nào báo đỏ.
  Căn cứ: Không ảnh hưởng người dùng hiện tại và không mất dữ liệu; chỉ làm giảm độ tin cậy của phép kiểm về sau, sửa sau rẻ.
  file: `tests/nhap-tep-hinh-dang.test.ts`
  severity: low
  Đề xuất: known-limits

- **Assertion âm-tính-một-mình (hình dạng 4): E7 xanh vì không đo tệp nào, không có đối chứng dương (r3 · tệp đã đổi)**
  Người dùng thấy gì: Một phép kiểm về việc màn Nạp tệp có đi đúng khuôn của các màn nhiều bước có thể báo xanh dù thực tế nó không xét màn nào. Nếu sau này màn này đi lệch khuôn, phép kiểm đó sẽ không báo.
  Căn cứ: Màn Nạp tệp vẫn đọc và hiển thị đúng như các tiêu chí đã chấm, người dùng không mất dữ liệu hay thấy lỗi; chỉ là một lớp canh giữ thêm về kiểu dáng đang yếu, có thể ghi nhận và bổ sung sau với chi phí thấp.
  file: `_acceptance/nap-tep-doc-dung-hinh-dang/khuon-cham.json`
  severity: high
  Đề xuất: known-limits

- **A failing design check (E7) was turned green by exempting the new file from the multi-step template, without the owner's acceptance the earlier exemptions had (r2)**
  Người dùng thấy gì: Người dùng không thấy khác biệt nào trên màn Nạp tệp. Chỉ là một khối trên màn được miễn khỏi khuôn thiết kế chung mà chủ kho chưa tự nói đồng ý, nên về sau các màn có thể lệch nhau về cách trình bày.
  Căn cứ: Hậu quả nhẹ, không mất dữ liệu và người dùng không gặp lỗi; chỉ cần ghi lại để chủ kho xác nhận hoặc đảo khi tiện, sửa sau vẫn rẻ.
  file: `design/patterns/luong-nhieu-buoc.md`
  severity: medium
  Đề xuất: known-limits

- **E9's red control never runs the server with the rule off, so it cannot fail (r2)**
  Người dùng thấy gì: Phép thử bảo vệ việc giữ nguyên ô lỗi công thức chưa chắc bắt được lỗi nếu sau này ô lỗi ở cột ghi chú bị đưa nhầm thành chữ trong tin. Hiện tại người dùng vẫn thấy ô lỗi được giữ đúng.
  Căn cứ: Chỉ làm giảm độ tin cậy của phép thử chứ chưa có dữ liệu sai hay mất; nếu hỏng sau này thì người dùng thấy chữ lỗi trong tin và tự sửa được, còn bổ sung phép thử sau không đắt.
  file: `tests/db/nhap-excel.db.test.ts`
  severity: low
  Đề xuất: known-limits

- **Shape 3 (asserts a string is present when the promise is a relation): E8 checks the stored sheet name only by echoing a literal and cannot go red (r2)**
  Người dùng thấy gì: Phép thử xác nhận lần nhập ghi đúng tên trang người đã chọn thực ra chỉ kiểm lại chữ do chính nó gửi đi. Nếu sau này tên trang ghi sai thì phép thử có thể không báo, còn hiện nay chưa thấy lỗi nào ở người dùng.
  Căn cứ: Mã ghi tên trang đã có từ trước và chưa thấy sai, nên người dùng chưa mất gì; nếu có sai thì chỉ là nhãn tên trang trong lịch sử nhập, xem lại và sửa được, và viết lại phép thử cho đúng không tốn nhiều.
  file: `tests/db/nhap-excel.db.test.ts`
  severity: high
  Đề xuất: known-limits

- **Luật nghiệp vụ mới của Lần nhập có trong mã nhưng không có trong ontology (sheetName nay chứa nhiều trang) (r1)**
  Người dùng thấy gì: Tài liệu mô hình nghiệp vụ chưa nói lần nhập có thể mang tên nhiều trang nối nhau. Người dùng không thấy khác biệt, chỉ người bảo trì dễ hiểu sai.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu, chỉ là thiếu ghi chép, bổ sung sau rẻ.
  file: `ontology/entities/ImportRun.yaml`
  severity: medium
  Đề xuất: known-limits

- **Lối B (ô chọn thả xuống) bị loại ở Hỏi-2 vẫn nằm trong mã chạy thật, không có nơi gọi và không có bài kiểm (r1)**
  Người dùng thấy gì: Còn sót một kiểu chọn trang đã bị loại, không ai thấy trên màn hình. Không ảnh hưởng việc nạp tệp.
  Căn cứ: Người dùng không gặp gì, dọn dẹp sau là đủ.
  file: `src/modules/imports/ui/read-from-file.tsx`
  severity: low
  Đề xuất: known-limits

- **paths của E2 và E6 thiếu read-from-file.tsx, tệp dựng chính khối được chấm (r1)**
  Người dùng thấy gì: Kết quả chấm có thể không bị đánh dấu cũ khi khối Đọc từ tệp được sửa. Người dùng cuối không bị ảnh hưởng.
  Căn cứ: Chỉ làm lưới kiểm kém nhạy, sửa một dòng cấu hình và không động đến sản phẩm.
  file: `_acceptance/nap-tep-doc-dung-hinh-dang/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **E6 đọc ảnh doc-tu-tep-1440-sang.png và doc-tu-tep-1024-toi.png, nhưng hai ảnh này chưa được commit ở HEAD (r1)**
  Người dùng thấy gì: Ảnh bằng chứng chưa được lưu vào kho nên lần chấm trên bản đã đẩy có thể thiếu ảnh. Người dùng cuối không thấy.
  Căn cứ: Chỉ cần commit ảnh trước khi chấm, không mất dữ liệu người dùng.
  file: `_acceptance/nap-tep-doc-dung-hinh-dang/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **Merging sheets matches headers without blank columns but joins rows by column position, so values land in the wrong columns (r1 · tệp đã đổi)**
  Người dùng thấy gì: Khi gộp hai trang mà một trang có cột trống lệch vị trí, giá trị có thể rơi nhầm cột, ví dụ diện tích thành giá, mà không có cảnh báo.
  Căn cứ: Sai dữ liệu âm thầm có thể bị ghi vào tin, người dùng khó nhận ra; nhưng chỉ xảy ra khi người chủ động bấm gộp và tệp có cột trống lệch.
  file: `src/modules/imports/shape.ts`
  severity: high
  Đề xuất: new-contract

- **Newer Excel errors such as #SPILL! and #CALC! now reach the import as cell text instead of empty or error (r1)**
  Người dùng thấy gì: Ô lỗi kiểu mới của Excel 365 được coi như chữ thường, có thể sinh câu hỏi hoặc căn chờ xử lý mang tên lỗi.
  Căn cứ: Hiếm gặp, người dùng tự gỡ được bằng cách bỏ căn thừa, và sửa không đắt.
  file: `src/modules/imports/read-file.ts`
  severity: medium
  Đề xuất: new-contract

- **The early row count still refuses the whole file when the first sheet is very large, even though choosing another sheet is now supported (r1)**
  Người dùng thấy gì: Nếu trang đầu của tệp rất dài (hơn 50.000 dòng), cả tệp bị từ chối dù trang có căn nằm ở trang sau. Ngưỡng này người dùng không biết.
  Căn cứ: Tệp bị từ chối rõ ràng, không mất dữ liệu, người dùng có thể tách tệp; ca này hiếm.
  file: `src/modules/imports/read-file.ts`
  severity: medium
  Đề xuất: new-contract

- **A .csv with a title row above the header and exactly 5,000 data rows is refused as too long (r1)**
  Người dùng thấy gì: Tệp csv có dòng tên tài liệu và đúng 5.000 dòng dữ liệu bị báo quá dài, dù xlsx cùng cỡ vẫn nhận.
  Căn cứ: Chỉ xảy ra đúng ở một số dòng biên, người dùng chỉ cần bớt một dòng rồi thử lại.
  file: `src/modules/imports/read-file.ts`
  severity: low
  Đề xuất: wont-fix

- **Changing the sheet or header row twice quickly can leave the preview built from the previous choice (r1)**
  Người dùng thấy gì: Nếu bấm đổi trang hay dòng tiêu đề hai lần liền rất nhanh, bản xem trước có thể tạm hiện theo lựa chọn cũ.
  Căn cứ: Máy chủ thường báo lệch số, người dùng tải lại hoặc bấm lại là hết, không mất dữ liệu.
  file: `src/modules/imports/ui/import-wizard.tsx`
  severity: low
  Đề xuất: known-limits

- **Shape 3/4 – asserts a word is present while the promise is a relation (the current step); the assertion cannot fail (r1)**
  Người dùng thấy gì: Một bài kiểm không phát hiện được nếu bước Tiếp không chuyển sang Ghép cột. Người dùng chưa gặp lỗi nào.
  Căn cứ: Chỉ làm lưới kiểm lỏng, sản phẩm vẫn chạy đúng, tăng độ chặt sau rẻ.
  file: `tests/nhap-tep-hinh-dang-man.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Shape 4 – negative assertion with no positive control: «choices reset to empty» checked when no choice was ever made (r1)**
  Người dùng thấy gì: Bài kiểm chưa chứng minh được việc đổi trang xoá lựa chọn ghép cột cũ. Chưa thấy lỗi thật trên màn.
  Căn cứ: Chỉ làm lưới kiểm kém, người dùng không bị ảnh hưởng, bổ sung bài kiểm rẻ.
  file: `tests/nhap-tep-hinh-dang-man.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Shape 3 – «the badge moves» asserted as presence at the new index, not as a relation (exactly one header row) (r1)**
  Người dùng thấy gì: Bài kiểm có thể bỏ sót trường hợp hai dòng cùng mang huy hiệu Dòng tiêu đề.
  Căn cứ: Chỉ làm lưới kiểm lỏng, sản phẩm chưa sai, sửa rẻ.
  file: `tests/nhap-tep-hinh-dang-man.test.tsx`
  severity: low
  Đề xuất: known-limits

- **Shape 5 – claims a class («every other row has a button») but checks only single rows (r1)**
  Người dùng thấy gì: Bài kiểm chưa xác nhận mọi dòng khác đều có nút Lấy làm tiêu đề. Chưa thấy dòng nào thiếu nút.
  Căn cứ: Chỉ làm lưới kiểm lỏng, người dùng chưa gặp lỗi, thêm kiểm rẻ.
  file: `tests/nhap-tep-hinh-dang-man.test.tsx`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
