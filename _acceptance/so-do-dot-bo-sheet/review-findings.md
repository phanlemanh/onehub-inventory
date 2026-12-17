# Review findings: so-do-dot-bo-sheet (round 1)

## Trong hợp đồng

(không có finding nào map được vào AC)

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Mẫu số «thành viên» đếm cả người đã bị khoá, khác cách các phần khác trong kho định nghĩa thành viên**
  Người dùng thấy gì: Người đã nghỉ việc và bị khoá vẫn được tính là thành viên của sàn, nên tỉ lệ người có việc từ 3 ngày trở lên hiện thấp hơn thực tế ở sàn nào từng khoá người.
  Căn cứ: Con số sai lệch lặng lẽ nhưng chỉ là số đọc để tham khảo, ngưỡng của đợt chưa ký, không mất dữ liệu; sửa rẻ nhưng cần mở rộng hợp đồng và thêm ca kiểm.
  file: `tools/so-do/so-do.mjs`
  severity: medium
  Đề xuất: new-contract

- **JSON=0 vẫn in ra JSON**
  Người dùng thấy gì: Gõ JSON=0 hoặc JSON=false vẫn ra dạng JSON thay vì dạng chữ, dễ gây bối rối nhưng số liệu vẫn đúng.
  Căn cứ: Hậu quả nhẹ, chỉ là cách trình bày; người dùng tự khắc phục bằng cách bỏ cờ này đi.
  file: `tools/so-do/so-do.mjs`
  severity: low
  Đề xuất: known-limits

- **Người đã bị khoá (đã nghỉ) vẫn được đếm vào mẫu số «thành viên» của tỉ lệ người có việc**
  Người dùng thấy gì: Người đã nghỉ và bị khoá vẫn nằm trong số thành viên, kéo tỉ lệ người có việc xuống thấp mà không có cảnh báo nào.
  Căn cứ: Số sai lặng lẽ ở các sàn đã khoá người nhưng không mất dữ liệu và ngưỡng đợt chưa ký; sửa rẻ nên đáng làm thành việc riêng.
  file: `tools/so-do/so-do.mjs`
  severity: medium
  Đề xuất: new-contract

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc, không round-trip): hai dòng ghi thật rơi cùng một ngày nên đáp án AC-1 không phụ thuộc riêng dòng nào**
  Người dùng thấy gì: Bài kiểm chưa chứng minh được rằng việc trên căn và cuộc gọi chủ nhà ghi thật đều được lệnh tính riêng, nên nếu một nguồn bị bỏ sót thì có thể không ai phát hiện.
  Căn cứ: Không ảnh hưởng người dùng hiện tại vì số đang đúng; chỉ là lưới kiểm thử lỏng, có thể siết sau với chi phí thấp.
  file: `tests/db/so-do-dot-bo-sheet.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (khẳng định âm một mình, không có đối chứng dương): 'khối A không đổi' trong AC-2 không nhạy với trường hợp người thuộc cả A và B**
  Người dùng thấy gì: Bài kiểm chưa chắc bắt được lỗi nếu việc của một người thuộc hai sàn bị tính lẫn sang sàn kia, nên số một sàn có thể lệch mà không ai hay.
  Căn cứ: Hiện chưa có bằng chứng số bị lẫn, chỉ là kiểm thử chưa đủ nhạy; hậu quả nếu có là số sai chứ không lộ dữ liệu, và có thể siết kiểm thử sau.
  file: `tests/db/so-do-dot-bo-sheet.db.test.ts`
  severity: medium
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
