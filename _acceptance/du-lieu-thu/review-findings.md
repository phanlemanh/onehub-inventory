# Review findings: du-lieu-thu (round 6)

## Trong hợp đồng

(không có)

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **A rerun re-adds a trial label the owner retired, undoing his change and reporting it as new**
  Người dùng thấy gì: Nếu chủ kho gỡ một nhãn riêng trên bản thử rồi chạy lại lệnh nạp, nhãn đó sẽ hiện lại và được báo là mới thêm, trái với lời hướng dẫn «lệnh không xoá gì, chạy lại không thêm dòng nào».
  Căn cứ: Hậu quả nhẹ và chỉ xảy ra trên sàn mẫu của bản thử: không mất dữ liệu thật, chủ kho gỡ lại nhãn là xong; nhưng nó trái lời hứa của hướng dẫn nên nên ghi rõ là hạn chế đã biết.
  file: `tests/db/du-lieu-thu.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 4 (negative-only assertion): the per-step re-run cases never confirm that the step actually wrote anything**
  Người dùng thấy gì: Phép kiểm cho từng bước của hướng dẫn có thể vẫn xanh dù một bước không ghi được gì, nên người dùng có thể tin nhầm rằng bước đó đã được kiểm tra thật.
  Căn cứ: Không ảnh hưởng người dùng trực tiếp, chỉ làm lưới kiểm yếu hơn ở một số bước; sửa không đắt nhưng không chặn việc giao, và có phép kiểm khác bao phần lớn.
  file: `tests/db/du-lieu-thu-buoc.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 2 (hand-written fixture shaped to the reader): the §8 import step builds import_runs by hand with an empty `learned`, instead of running the import's own writer**
  Người dùng thấy gì: Phép kiểm sau bước nạp tệp và bước gửi link dùng dữ liệu dựng tay, nên có thể bỏ sót trường hợp lần nạp tệp thật học thêm nhãn hay đơn vị chờ rồi lệnh nạp mẫu chạy lại gây trùng.
  Căn cứ: Rủi ro chỉ nằm ở độ phủ của phép kiểm trên bản thử, không làm mất hay lộ dữ liệu; chủ kho thử lại được, và dựng lại cho sát thật là việc có thể làm sau.
  file: `tests/db/du-lieu-thu-buoc.db.test.ts`
  severity: medium
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
