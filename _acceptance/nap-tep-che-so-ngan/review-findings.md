# Review findings: nap-tep-che-so-ngan — round 1

## Trong hợp đồng

- **digitsOf không dùng bảng chữ số Unicode sẵn có của redact.ts, nên một số máy gõ bằng chữ số khác không giữ cột giá lại (trái AC-5 và D6)** — `src/modules/imports/short-numbers.ts:31` · medium · AC: AC-5
  redact.ts đã có một chỗ duy nhất đổi mọi chữ số Unicode sang 0-9 (NUMERIC, asAsciiDigits, unicode-numerals.ts), lập ra sau lỗi S4-r5. digitsOf viết lại bằng NFKC rồi chỉ đếm [0-9], nên không thấy chữ số Ả Rập, và đọc sai các số khoanh tròn đậm. Đã chạy thử valuesToSend với cột [22000000, 25000000, 28000000, «٣٨٢٥٠٠١٢»]: digitsOf trả chuỗi rỗng, heldCells rỗng, ba giá vẫn đi nguyên. «LH ٣٨٢٥٠٠١٢» cũng vậy. Cùng số ấy gõ «３８２５００１２» thì cả cột bị giữ. Ô số máy tự nó vẫn ra «[chữ]», và tên cột vẫn che đúng vì đã qua redactText. Phần sai là điều kiện của cột: AC-5 nói cột giá lẫn một số máy «viết kiểu nào» thì mọi ô kiểu ấy đều bị che, và mục «Còn hở» không kê ngoại lệ này. Bài E5 cũng không có ca nào loại này. Nên dùng chung hàm đổi chữ số của redact.ts.
- **digitsOf không đếm chữ số Unicode ngoài ASCII/NFKC, nên một số máy gõ bằng chữ số hệ khác không giữ cột giá lại (AC-5)** — `src/modules/imports/short-numbers.ts:31` · low · AC: AC-5
  digitsOf chỉ chuẩn hoá NFKC rồi đếm [0-9] cùng O/I/l. Chữ số thập phân của hệ chữ khác (ví dụ Ả Rập «٣٨٢٥٠٠١٢», Ba Tư «۳۸۲۵۰۰۱۲») không được NFKC đổi về ASCII, nên digitsOf trả về chuỗi rỗng và heldCells coi ô ấy không phải số dài. Trong khi đó redact.ts cùng module đọc các chữ số này là chữ số thật (hàm đổi chữ số dùng DECIMAL và numeralValue), nên hai luật đếm lệch nhau.  Đã chạy lại trên HEAD bằng valuesToSend: cột ["38250000","22000000","25000000","٣٨٢٥٠٠١٢"] gửi ["38250000","22000000","25000000","[chữ]"]. Cùng cột ấy với số toàn khổ «３８２５００１２» thì gửi ["[chữ]"], đúng ý AC-5: một số máy lẫn trong cột, viết kiểu nào, kể cả ô đã che, thì mọi số dài không đơn vị của cột bị che.  Tác động hẹp: chính ô chữ số lạ vẫn bị che và tên cột không bị ảnh hưởng (redactText đã đổi chữ số trước); chỉ mất tác dụng giữ các số tròn nghìn còn lại của cột. Bài E1 chỉ thử «٣٨٢٥٠٠١٢» đứng riêng, bảng MIXED của E5 không có ca này, và mục «Còn hở» của hợp đồng không kê. Hướng sửa: dùng chung cách đọc chữ số của redact.ts trong digitsOf và thêm một ca vào E5.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **paths của E3 và E6 thiếu tệp mẫu mà chính phép đo đọc; E9 thiếu tệp bài đo**
  Người dùng thấy gì: Người dùng không thấy gì khác hôm nay. Về sau, nếu tệp mẫu hay bài đo đổi, một số bằng chứng nghiệm thu cũ có thể vẫn được coi là còn đúng dù chưa được đo lại.
  Căn cứ: Không mất hay lộ dữ liệu; chỉ là rủi ro cho độ mới của bằng chứng, bổ sung sau rẻ.
  file: `_acceptance/nap-tep-che-so-ngan/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **Luật ai-send-allow-list không trỏ tới short-numbers.ts, nơi luật sáu dạng thật sự nằm**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng. Người bảo trì tra mô tả nghiệp vụ sẽ không được chỉ tới đúng chỗ giữ luật che số.
  Căn cứ: Không đổi thứ gì được gửi đi, không lộ dữ liệu; trang ghi chú đã chỉ đúng chỗ và bổ sung sau rất rẻ.
  file: `ontology/entities/ImportRun.yaml`
  severity: low
  Đề xuất: known-limits

- **Bộ đọc tệp mẫu và keyOf chép lại từ tests/support/siet-bai.ts**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng. Người bảo trì sau này phải sửa hai nơi khi đổi tệp mẫu, và bản chép có thể lặng lẽ bỏ qua một tệp mẫu không đọc được.
  Căn cứ: Chỉ nằm trong phần kiểm thử, không đụng dữ liệu người dùng; gộp lại sau rẻ.
  file: `tests/support/so-ngan.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm tính một mình): bài «E6 · khong-tieu-de» xanh dù bỏ hẳn luật dòng tiêu đề**
  Người dùng thấy gì: Hôm nay người dùng không thấy gì khác. Nếu sau này việc không hỏi Claude với tệp thiếu dòng tiêu đề bị hỏng, bài đo này sẽ không báo.
  Căn cứ: Hành vi này không đổi ở hàng này và theo chính mô tả còn được bài đã ký khác canh, nên rủi ro thấp và thêm ca đo sau rẻ.
  file: `tests/nap-tep-che-so-ngan.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 1 (đo chỉ dẫn thay vì đầu ra): E9 khai AC-1, layer backend-effect, nhưng chỉ tìm chữ trong mô tả ontology**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng. Câu mô tả luật che số có thể sai ngưỡng mà phép kiểm không phát hiện, khiến người đọc hiểu nhầm luật.
  Căn cứ: Việc che số thật vẫn được đo ở bài khác, nên không lộ dữ liệu; đây chỉ là độ chặt của phép kiểm tài liệu.
  file: `_acceptance/nap-tep-che-so-ngan/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): E1 hứa «mọi ví dụ của bảng Dạng được đi» nhưng vòng lặp bỏ dòng D6**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng. Nếu sau này thêm ví dụ giá tròn nghìn vào hợp đồng thì phép đo không tự kiểm ví dụ mới.
  Căn cứ: Bốn ví dụ hiện có đều đã được đo ở bài khác, nên chỉ là rủi ro bảo trì nhỏ.
  file: `tests/nap-tep-che-so-ngan.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): E7 hứa «mọi ca của các bài nap-tep-ai-*» nhưng chỉ rút chuỗi viết liền**
  Người dùng thấy gì: Phép so «luật mới không gửi nhiều hơn luật cũ» bỏ qua các ví dụ được ghép từ nhiều phần. Một trường hợp che lỏng đi ở đúng những ví dụ ấy sẽ không bị phép so này phát hiện.
  Căn cứ: Chưa thấy trường hợp lộ dữ liệu nào, chỉ là phép đo phủ chưa hết như đã hứa; người ký nên biết và mở rộng sau nếu muốn chắc hơn.
  file: `tests/support/so-ngan.ts`
  severity: low
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 2/9 lỗi rơi vào file không bộ đo nào phủ (_acceptance/nap-tep-che-so-ngan/evals.yaml) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
