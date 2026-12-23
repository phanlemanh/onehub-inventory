## Trong hợp đồng

(không có)

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Shape 3 (asserts a string is present when the promise is a relation): the E8 precondition checks only «40 ngày» on the Pending and Hold rows, so it never ties each row to its own reason**
  Người dùng thấy gì: Không có gì thay đổi với người dùng: màn Hôm nay vẫn hiện lý do cho căn Đang giao dịch và Tạm ngừng như thiết kế. Chỉ có bước kiểm tự động trước khi chụp ảnh nghiệm thu chưa đối chiếu từng dòng với đúng lý do của nó, nên nếu hai nhãn bị đảo thì phải nhìn ảnh bằng mắt mới thấy.
  Căn cứ: Nhẹ: lỗi nằm ở độ chặt của bài kiểm, không làm người dùng thấy sai hay mất dữ liệu, và ảnh chụp nghiệm thu vẫn cho người duyệt thấy nếu nhãn bị đảo, nên ghi vào han chế đã biết là đủ.
  file: `tests/e2e-db/nhac-coc-tam-ngung.spec.ts`
  severity: low
  Đề xuất: known-limits

- **The reminder rule's status check and its answered-call check are copied into four places outside the rule module (r1)**
  Người dùng thấy gì: Hôm nay hiện đúng. Nhưng luật chọn căn cần nhắc nằm ở nhiều chỗ, nên sau này đổi số ngày hay trạng thái dễ làm các chỗ lệch nhau.
  Căn cứ: Người dùng hôm nay không thấy gì sai, không mất dữ liệu; rủi ro chỉ xuất hiện khi ai đó sửa luật sau này, và dọn lại lúc ấy vẫn rẻ.
  file: `src/modules/workspace/ui/today-state.ts`
  severity: medium
  Đề xuất: known-limits

- **New business rule (Pending/Hold reminder: 7 and 30 days, clock restarts on an answered call) is not recorded in ontology/ or the entity wiki (r1)**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng. Tài liệu nghiệp vụ chưa ghi luật nhắc mới, nên người đọc sau có thể không biết cuộc gọi có người nghe làm đồng hồ nhắc tính lại.
  Căn cứ: Chỉ ảnh hưởng người bảo trì, không đụng dữ liệu hay màn hình, và bổ sung tài liệu sau lúc nào cũng được với chi phí thấp.
  file: `ontology/entities/OwnerCall.yaml`
  severity: medium
  Đề xuất: known-limits

- **settled() catch swallows an error thrown by the check, so the cell can pass when it should fail (r1 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng không thấy gì khác. Bài kiểm trên trình duyệt có thể báo xanh khi bước kiểm bị lỗi giữa chừng, nên một lỗi thật có thể lọt qua.
  Căn cứ: Chưa có lỗi thật nào bị che, chỉ là kẽ hở của bài kiểm; nếu có lỗi thì lần chạy sau thường lộ ra, và sửa bài kiểm rẻ.
  file: `tests/e2e-db/nhac-coc-tam-ngung.spec.ts`
  severity: low
  Đề xuất: known-limits

- **Shape 2 (hand-written fixture shaped for the reader): the close-price-only StatusChanged event is a made-up `{ to: null }` mark, with no round trip from the writer (r1)**
  Người dùng thấy gì: Chưa thấy lỗi nào với người dùng. Bài kiểm chưa thử đúng cách hệ thống ghi việc đổi giá chốt, nên nếu hai bên lệch nhau thì căn có thể bị tính lại ngày nhắc mà không ai biết.
  Căn cứ: Nếu xảy ra, hậu quả nhẹ: một căn hiện sớm hoặc muộn trong danh sách nhắc, không mất dữ liệu, và Đầu chủ vẫn gọi được bình thường.
  file: `tests/nhac-coc-tam-ngung-luat.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 4 (negative assertion alone): ai-xem-3-o checks for no leak by looping over a list that may be empty, with no positive control for the TeamLead+ListAgent and other-company viewers (r1)**
  Người dùng thấy gì: Chưa thấy ai xem nhầm lời nhắc của người khác. Nhưng bài kiểm chưa chứng minh Trưởng nhóm kiêm ListAgent vẫn thấy việc của chính mình, nên một lỗi làm mất khung nhắc cho họ có thể lọt qua.
  Căn cứ: Không có rò rỉ dữ liệu nào được chỉ ra; nếu khung nhắc biến mất với một nhóm người, họ sẽ báo ngay và sửa dễ.
  file: `tests/db/nhac-coc-tam-ngung.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 4 (negative assertion alone): the e2e checks 'Hold reminder offers PriceLowered' with count = 0 and never checks that the panel offered any outcome (r1 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng. Bài kiểm trên trình duyệt có thể báo xanh dù bảng kết quả chưa hiện nút nào.
  Căn cứ: Phần đúng của bảng kết quả đã được bài kiểm khác khẳng định; kẽ hở này nhẹ và người dùng tự thấy ngay nếu bảng trống.
  file: `tests/e2e-db/nhac-coc-tam-ngung.spec.ts`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
