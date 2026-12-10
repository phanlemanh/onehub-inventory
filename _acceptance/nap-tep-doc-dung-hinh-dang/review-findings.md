# Review findings: nap-tep-doc-dung-hinh-dang (round 1)

## Trong hợp đồng

Không có finding nào map được vào AC.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Luật nghiệp vụ mới của Lần nhập có trong mã nhưng không có trong ontology (sheetName nay chứa nhiều trang)**
  Người dùng thấy gì: Tài liệu mô hình nghiệp vụ chưa nói lần nhập có thể mang tên nhiều trang nối nhau. Người dùng không thấy khác biệt, chỉ người bảo trì dễ hiểu sai.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu, chỉ là thiếu ghi chép, bổ sung sau rẻ.
  file: `ontology/entities/ImportRun.yaml`
  severity: medium
  Đề xuất: known-limits

- **Lối B (ô chọn thả xuống) bị loại ở Hỏi-2 vẫn nằm trong mã chạy thật, không có nơi gọi và không có bài kiểm**
  Người dùng thấy gì: Còn sót một kiểu chọn trang đã bị loại, không ai thấy trên màn hình. Không ảnh hưởng việc nạp tệp.
  Căn cứ: Người dùng không gặp gì, dọn dẹp sau là đủ.
  file: `src/modules/imports/ui/read-from-file.tsx`
  severity: low
  Đề xuất: known-limits

- **paths của E2 và E6 thiếu read-from-file.tsx, tệp dựng chính khối được chấm**
  Người dùng thấy gì: Kết quả chấm có thể không bị đánh dấu cũ khi khối Đọc từ tệp được sửa. Người dùng cuối không bị ảnh hưởng.
  Căn cứ: Chỉ làm lưới kiểm kém nhạy, sửa một dòng cấu hình và không động đến sản phẩm.
  file: `_acceptance/nap-tep-doc-dung-hinh-dang/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **E6 đọc ảnh doc-tu-tep-1440-sang.png và doc-tu-tep-1024-toi.png, nhưng hai ảnh này chưa được commit ở HEAD**
  Người dùng thấy gì: Ảnh bằng chứng chưa được lưu vào kho nên lần chấm trên bản đã đẩy có thể thiếu ảnh. Người dùng cuối không thấy.
  Căn cứ: Chỉ cần commit ảnh trước khi chấm, không mất dữ liệu người dùng.
  file: `_acceptance/nap-tep-doc-dung-hinh-dang/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **Merging sheets matches headers without blank columns but joins rows by column position, so values land in the wrong columns**
  Người dùng thấy gì: Khi gộp hai trang mà một trang có cột trống lệch vị trí, giá trị có thể rơi nhầm cột, ví dụ diện tích thành giá, mà không có cảnh báo.
  Căn cứ: Sai dữ liệu âm thầm có thể bị ghi vào tin, người dùng khó nhận ra; nhưng chỉ xảy ra khi người chủ động bấm gộp và tệp có cột trống lệch.
  file: `src/modules/imports/shape.ts`
  severity: high
  Đề xuất: new-contract

- **Newer Excel errors such as #SPILL! and #CALC! now reach the import as cell text instead of empty or error**
  Người dùng thấy gì: Ô lỗi kiểu mới của Excel 365 được coi như chữ thường, có thể sinh câu hỏi hoặc căn chờ xử lý mang tên lỗi.
  Căn cứ: Hiếm gặp, người dùng tự gỡ được bằng cách bỏ căn thừa, và sửa không đắt.
  file: `src/modules/imports/read-file.ts`
  severity: medium
  Đề xuất: new-contract

- **The early row count still refuses the whole file when the first sheet is very large, even though choosing another sheet is now supported**
  Người dùng thấy gì: Nếu trang đầu của tệp rất dài (hơn 50.000 dòng), cả tệp bị từ chối dù trang có căn nằm ở trang sau. Ngưỡng này người dùng không biết.
  Căn cứ: Tệp bị từ chối rõ ràng, không mất dữ liệu, người dùng có thể tách tệp; ca này hiếm.
  file: `src/modules/imports/read-file.ts`
  severity: medium
  Đề xuất: new-contract

- **A .csv with a title row above the header and exactly 5,000 data rows is refused as too long**
  Người dùng thấy gì: Tệp csv có dòng tên tài liệu và đúng 5.000 dòng dữ liệu bị báo quá dài, dù xlsx cùng cỡ vẫn nhận.
  Căn cứ: Chỉ xảy ra đúng ở một số dòng biên, người dùng chỉ cần bớt một dòng rồi thử lại.
  file: `src/modules/imports/read-file.ts`
  severity: low
  Đề xuất: wont-fix

- **Changing the sheet or header row twice quickly can leave the preview built from the previous choice**
  Người dùng thấy gì: Nếu bấm đổi trang hay dòng tiêu đề hai lần liền rất nhanh, bản xem trước có thể tạm hiện theo lựa chọn cũ.
  Căn cứ: Máy chủ thường báo lệch số, người dùng tải lại hoặc bấm lại là hết, không mất dữ liệu.
  file: `src/modules/imports/ui/import-wizard.tsx`
  severity: low
  Đề xuất: known-limits

- **Shape 3/4 – asserts a word is present while the promise is a relation (the current step); the assertion cannot fail**
  Người dùng thấy gì: Một bài kiểm không phát hiện được nếu bước Tiếp không chuyển sang Ghép cột. Người dùng chưa gặp lỗi nào.
  Căn cứ: Chỉ làm lưới kiểm lỏng, sản phẩm vẫn chạy đúng, tăng độ chặt sau rẻ.
  file: `tests/nhap-tep-hinh-dang-man.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Shape 4 – negative assertion with no positive control: «choices reset to empty» checked when no choice was ever made**
  Người dùng thấy gì: Bài kiểm chưa chứng minh được việc đổi trang xoá lựa chọn ghép cột cũ. Chưa thấy lỗi thật trên màn.
  Căn cứ: Chỉ làm lưới kiểm kém, người dùng không bị ảnh hưởng, bổ sung bài kiểm rẻ.
  file: `tests/nhap-tep-hinh-dang-man.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Shape 3 – «the badge moves» asserted as presence at the new index, not as a relation (exactly one header row)**
  Người dùng thấy gì: Bài kiểm có thể bỏ sót trường hợp hai dòng cùng mang huy hiệu Dòng tiêu đề.
  Căn cứ: Chỉ làm lưới kiểm lỏng, sản phẩm chưa sai, sửa rẻ.
  file: `tests/nhap-tep-hinh-dang-man.test.tsx`
  severity: low
  Đề xuất: known-limits

- **Shape 5 – claims a class («every other row has a button») but checks only single rows**
  Người dùng thấy gì: Bài kiểm chưa xác nhận mọi dòng khác đều có nút Lấy làm tiêu đề. Chưa thấy dòng nào thiếu nút.
  Căn cứ: Chỉ làm lưới kiểm lỏng, người dùng chưa gặp lỗi, thêm kiểm rẻ.
  file: `tests/nhap-tep-hinh-dang-man.test.tsx`
  severity: low
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 3/13 lỗi rơi vào file không bộ đo nào phủ (ontology/entities/ImportRun.yaml, _acceptance/nap-tep-doc-dung-hinh-dang/evals.yaml) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
