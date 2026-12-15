# Review findings — du-lieu-thu, round 7

## Trong hợp đồng

(không có)

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **E14 declares no `paths`, so the CI `gate` job goes red once this record is signed, and the record loses its staleness filter**
  Người dùng thấy gì: Sau khi chủ kho ký duyệt hồ sơ này, bước kiểm của hệ thống sẽ báo đỏ vì một phép đo thiếu khai báo vùng, và hồ sơ phải được duyệt và chấm lại một lần nữa. Người dùng cuối không thấy gì, nhưng việc gộp bị chậm.
  Căn cứ: Hậu quả nhẹ với người dùng (không mất dữ liệu, không lộ gì), chỉ làm chậm việc gộp; người ký tự thấy khi bước kiểm đỏ và sửa một dòng khai báo là xong, nhưng phải duyệt lại nên tốt hơn là sửa trước khi ký.
  file: `_acceptance/du-lieu-thu/evals.yaml`
  severity: high
  Đề xuất: new-contract

- **E14 is recorded as evidence for AC-7, but `make e2e` never loads the code AC-7 is about (sampleKeepers in tests/db/can-mau.ts)**
  Người dùng thấy gì: Thẻ duyệt nói bộ kiểm giao diện đầy đủ chạy trên bộ mẫu đã tách người giữ hàng, nhưng thực ra nó chạy trên dữ liệu khác. Người ký có thể tin rằng phần tách này được kiểm qua giao diện trong khi không phải vậy.
  Căn cứ: Chỉ là lời mô tả sai trong bằng chứng, không ảnh hưởng dữ liệu hay người dùng; phần tách vẫn được một phép đo khác kiểm thật, và sửa câu chữ rất rẻ.
  file: `_acceptance/du-lieu-thu/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 1 (phép đo không đọc tới thứ nó hứa đo): E14 nói bộ trình duyệt «qua trên bộ mẫu dev đã tách người giữ hàng», nhưng lệnh của E14 không hề nạp bộ mẫu ấy**
  Người dùng thấy gì: Một phép đo ghi là kiểm phần tách người giữ hàng nhưng thật ra không đọc tới phần ấy, nên nếu phần đó hỏng thì phép đo này vẫn xanh. Người đọc thẻ duyệt có thể tưởng độ phủ rộng hơn thực tế.
  Căn cứ: Mức nhẹ vì một phép đo khác vẫn bắt được lỗi này; không mất hay lộ dữ liệu, chỉ là câu chữ gây hiểu lầm và sửa rẻ.
  file: `_acceptance/du-lieu-thu/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **A rerun re-adds a trial label the owner retired, undoing his change and reporting it as new (r6)**
  Người dùng thấy gì: Nếu chủ kho gỡ một nhãn riêng trên bản thử rồi chạy lại lệnh nạp, nhãn đó sẽ hiện lại và được báo là mới thêm, trái với lời hướng dẫn «lệnh không xoá gì, chạy lại không thêm dòng nào».
  Căn cứ: Hậu quả nhẹ và chỉ xảy ra trên sàn mẫu của bản thử: không mất dữ liệu thật, chủ kho gỡ lại nhãn là xong; nhưng nó trái lời hứa của hướng dẫn nên nên ghi rõ là hạn chế đã biết.
  file: `tests/db/du-lieu-thu.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 4 (negative-only assertion): the per-step re-run cases never confirm that the step actually wrote anything (r6)**
  Người dùng thấy gì: Phép kiểm cho từng bước của hướng dẫn có thể vẫn xanh dù một bước không ghi được gì, nên người dùng có thể tin nhầm rằng bước đó đã được kiểm tra thật.
  Căn cứ: Không ảnh hưởng người dùng trực tiếp, chỉ làm lưới kiểm yếu hơn ở một số bước; sửa không đắt nhưng không chặn việc giao, và có phép kiểm khác bao phần lớn.
  file: `tests/db/du-lieu-thu-buoc.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 2 (hand-written fixture shaped to the reader): the §8 import step builds import_runs by hand with an empty `learned`, instead of running the import's own writer (r6)**
  Người dùng thấy gì: Phép kiểm sau bước nạp tệp và bước gửi link dùng dữ liệu dựng tay, nên có thể bỏ sót trường hợp lần nạp tệp thật học thêm nhãn hay đơn vị chờ rồi lệnh nạp mẫu chạy lại gây trùng.
  Căn cứ: Rủi ro chỉ nằm ở độ phủ của phép kiểm trên bản thử, không làm mất hay lộ dữ liệu; chủ kho thử lại được, và dựng lại cho sát thật là việc có thể làm sau.
  file: `tests/db/du-lieu-thu-buoc.db.test.ts`
  severity: medium
  Đề xuất: known-limits

## Chưa adversarial-verify (refuter chết)

(không có)

⚠ Cụm ngoài vùng phủ: 3/3 lỗi rơi vào file không bộ đo nào phủ (_acceptance/du-lieu-thu/evals.yaml) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
