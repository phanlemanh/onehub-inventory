# Review findings: nap-tep-khoa-khi-dang-ghi (round 1)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Hoàn tác xong không dùng forgetFile(): tệp vừa gỡ vẫn nằm ở bước một, trái với expected của E3**
  Người dùng thấy gì: Hoàn tác xong, bước một vẫn hiện tên tệp vừa gỡ như thể đang chọn, nhưng bấm «Tiếp» lại được báo là phải chọn tệp trước.
  Căn cứ: Gây bối rối nhưng không mất hay lộ dữ liệu, người dùng tự gỡ được bằng cách chọn lại tệp, và đây là hành vi đã có từ trước đợt này.
  file: `src/modules/imports/ui/import-wizard.tsx`
  severity: medium
  Đề xuất: known-limits

- **data-sends-out bị dùng cho nút không gửi gì ra ngoài sàn, hợp đồng của dấu và design/behaviors.md không được cập nhật**
  Người dùng thấy gì: Người dùng không thấy gì khác. Người làm sản phẩm về sau có thể hiểu nhầm rằng nút ghi và nút hoàn tác gửi thứ gì đó ra ngoài sàn.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu; chỉ là ghi chép nội bộ chưa khớp, sửa sau rẻ.
  file: `src/modules/imports/ui/import-wizard.tsx`
  severity: low
  Đề xuất: known-limits

- **Ghi xong thì màn giật tiêu điểm khỏi hộp tìm kiếm đang mở; chữ đang gõ rơi mất**
  Người dùng thấy gì: Đang chờ ghi mà mở hộp tìm kiếm để gõ, thì đúng lúc ghi xong con trỏ bị kéo ra khỏi ô và các chữ gõ tiếp bị mất.
  Căn cứ: Chỉ xảy ra khi người dùng tìm kiếm đúng lúc đang ghi, không mất dữ liệu đã lưu, bấm lại vào ô là gõ tiếp được; tuy vậy đây là điều mới phát sinh từ đợt này nên người duyệt nên cân nhắc.
  file: `src/modules/imports/ui/import-wizard.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình): ca «nhấn xuống trước, thả sau khi nút hiện» không thể đỏ dù gỡ hết khoá**
  Người dùng thấy gì: Người dùng chưa gặp gì. Nhưng một trong các kiểu bấm muộn không thật sự được kiểm, nên nó không chứng minh được gì về việc chống gỡ nhầm.
  Căn cứ: Đây là lỗ hổng của phép kiểm chứ không phải lỗi đã thấy trên sản phẩm; không mất hay lộ dữ liệu, bổ sung sau được.
  file: `tests/e2e/nap-tep-khoa-khi-dang-ghi.spec.ts`
  severity: high
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình): bấm đúp «Áp» với máy chủ trả lời sau 2.000 ms xanh sẵn vì cú thứ hai rơi vào nút đang tắt**
  Người dùng thấy gì: Người dùng chưa gặp gì. Nhưng một phần các lượt thử bấm đúp vào nút ghi không chứng minh được rằng cú thứ hai bị chặn, nên hỏng về sau có thể không được phát hiện.
  Căn cứ: Chỉ là phép kiểm yếu, chưa có bằng chứng sản phẩm gỡ nhầm; bổ sung sau rẻ so với mở lại đợt này.
  file: `tests/e2e/nap-tep-khoa-khi-dang-ghi.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên lớp, chỉ có điểm-case): cặp «Thử lại» → «Hoàn tác» của ma trận hợp đồng không có ca nào**
  Người dùng thấy gì: Người dùng chưa gặp gì. Việc bấm đúp «Thử lại» có vô tình gỡ cả lô vừa nạp hay không thì chưa được kiểm.
  Căn cứ: Hậu quả nếu có lỗi là gỡ nhầm lô vừa nạp nên đáng ghi lại, nhưng chưa thấy lỗi thật và tình huống ghi hỏng rồi bấm đúp là hiếm.
  file: `tests/nap-tep-khoa-khi-dang-ghi.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, danh sách không trọn): E6 nói «trọn bài nạp tệp và hộp dán đang có xanh» nhưng bỏ ngoài các bài mà chính diff đã sửa**
  Người dùng thấy gì: Người dùng chưa gặp gì. Một số bài kiểm cũ vừa bị sửa không được chạy trong lượt nghiệm thu, nên nếu màn làm khác đi ở đó thì lượt này không phát hiện.
  Căn cứ: Là khoảng trống của việc kiểm chứ không phải lỗi đã thấy; không đụng dữ liệu, chạy bổ sung các bài ấy rẻ.
  file: `_acceptance/nap-tep-khoa-khi-dang-ghi/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp): bai-cu.mjs kết luận «nothing else» nhưng không thấy tệp miễn trừ của bài cũ đã bị nới**
  Người dùng thấy gì: Người dùng không thấy gì khác. Người duyệt cần biết rằng một quy định kiểm cũ đã được nới thêm một ngoại lệ mà báo cáo soát không nhắc tới.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu, nhưng người duyệt nên biết có ngoại lệ này; ghi lại là đủ.
  file: `_acceptance/nap-tep-khoa-khi-dang-ghi/rang/bai-cu.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp): «more than one region is read out» chỉ đếm role=status, bỏ qua aria-live trên nút hoàn tác**
  Người dùng thấy gì: Người dùng trình đọc màn khi hoàn tác có thể nghe cả chữ trên nút lẫn câu giải thích vì sao chưa đổi bước được.
  Căn cứ: Chỉ là nghe thêm một câu ngắn, không cản thao tác, không mất hay lộ dữ liệu.
  file: `tests/nap-tep-khoa-khi-dang-ghi.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên ma trận, chỉ có một điểm): ô chọn Đầu chủ chỉ được thử ở lượt ghi đầu, không phải «mỗi lúc»**
  Người dùng thấy gì: Người dùng chưa gặp gì. Việc ô chọn Đầu chủ có bị khoá ở mọi thời điểm đang ghi hay không mới được kiểm ở một thời điểm.
  Căn cứ: Là khoảng trống của việc kiểm, chưa thấy lỗi thật, chỉ liên quan vai Trưởng nhóm và bổ sung sau rẻ.
  file: `tests/nap-tep-khoa-khi-dang-ghi.test.tsx`
  severity: low
  Đề xuất: known-limits

## Chi tiết từng mục (dòng, nguồn)

### 1. src/modules/imports/ui/import-wizard.tsx:930 — medium — nguồn: conventions
Diff tạo forgetFile() (dòng 334) và dùng cho đường «Xong» -> bước một trong go(). Đường UndoImport.onDone (dòng 930-937) vẫn giữ bản dọn viết tay: chỉ setTable/setMarked/setAbout(null), không xoá picked, book, shape, không tăng asked/reading, không quên gợi ý (hai bản của cùng một luật, trái AGENTS.md). Đọc từ mã: sau hoàn tác, bước một còn vẽ tên tệp với «Đổi tệp» và ReadFromFile cũ, trong khi marked=null nên «Tiếp» báo phải chọn tệp. Hành vi có sẵn ở base, nhưng E3 khẳng định «không còn tệp nào»; tests/nap-tep-khoa-khi-dang-ghi.test.tsx dòng 318 chỉ kiểm không còn chữ «3 dòng». Chưa chạy trên trình duyệt.

### 2. src/modules/imports/ui/import-wizard.tsx:1225 — low — nguồn: conventions
src/components/candidate/second-press.ts (dòng 7-9) định nghĩa data-sends-out cho nút gửi ra người ngoài công ty (SP-3). Diff gắn dấu này quanh «Áp»/«Thử lại» (dòng 1225) và «Hoàn tác» (dòng 1317), là lệnh ghi nội bộ; second-press.ts không đổi. design/behaviors.md dòng 200-202 vẫn chỉ nói luật chờ 0,6 giây cho hộp xác nhận. Nên mở rộng định nghĩa (hoặc đổi tên dấu) và ghi hành vi mới vào behaviors.md.

### 3. src/modules/imports/ui/import-wizard.tsx:269 — medium — nguồn: bugs
useLayoutEffect mới gọi doneWords.current?.focus() vô điều kiện khi step thành 5. Đã chạy lại trên Chromium ở 1440, trong bản sao ngoài kho: giữ lượt ghi, mở tìm kiếm, gõ «LK», thả; activeElement chuyển từ INPUT sang P «Đã thêm 3 dòng», dialog vẫn mở, phím gõ tiếp không vào ô. Trước diff không có lệnh focus ở bước 5 (hồi quy). Effect ở dòng 1113-1117 chỉ focus khi activeElement là null hoặc body. Hướng sửa: chỉ focus khi tiêu điểm ở body/null, hoặc còn ở nút «Đang ghi…» vừa bị gỡ.

### 4. tests/e2e/nap-tep-khoa-khi-dang-ghi.spec.ts:282 — high — nguồn: measurement
Ca dòng 266-283 nhấn trên nút «Đang ghi…» rồi thả trên «Hoàn tác»: hai phần tử DOM khác nhau, trình duyệt không bắn click, nên server.undone luôn bằng 0 dù có hay không own-press.ts và second-press.ts (đã thử trên Chromium của kho, không khoá). Không có đối chứng dương. E10 hứa hai kiểu bấm muộn «vẫn phải đỏ được»; rang/pha.json chỉ có phép phá cho kiểu 300 ms.

### 5. tests/e2e/nap-tep-khoa-khi-dang-ghi.spec.ts:258 — medium — nguồn: measurement
Ở delay = 2000, cú bấm thứ hai (80/157 ms) rơi vào nút đang tắt, nên 6 ca (2 khoảng cách x 3 bề rộng) không nói gì về khoá bấm đúp. Ở delay 0 và 80, bài không ghi cú thứ hai rơi vào nút nào. rang/pha.json không có phép phá E10 cho nhóm «Áp» bấm đúp.

### 6. tests/nap-tep-khoa-khi-dang-ghi.test.tsx:587 — medium — nguồn: measurement
contract.md kê cặp «Thử lại» → «Hoàn tác» cho AC-8 nhưng không bài nào đo. Ca dòng 587-599 dừng khi sang bước năm; trong tests/e2e chỉ ca chụp ảnh E8 dùng «Thử lại» và chờ trước khi bấm «Hoàn tác»; pha.json không có phép phá.

### 7. _acceptance/nap-tep-khoa-khi-dang-ghi/rang/chay.sh:20 — medium — nguồn: measurement
E6 lọc bằng bảy glob ở tầng gốc tests/, chỉ chặn dưới 15 tệp. Thiếu tests/don-mot-kieu/choice.test.tsx và dates.test.tsx (đều render ImportWizard). Mười tệp tests/e2e-db/*.spec.ts cũ được diff thêm lượt chờ 700 ms không được eval nào chạy.

### 8. _acceptance/nap-tep-khoa-khi-dang-ghi/rang/bai-cu.mjs:55 — medium — nguồn: measurement
Bộ lọc chỉ xét đuôi test/spec. Diff sửa tests/mot-khoi-mot-kieu/declared.ts, thêm miễn trừ `locked` cho import-wizard.tsx (`held !== null`); script vẫn in «nothing else» và không nhắc tệp này.

### 9. tests/nap-tep-khoa-khi-dang-ghi.test.tsx:418 — medium — nguồn: measurement
statuses() (dòng 345) chỉ lấy role=status. Ở ca hoàn tác, chữ trên nút nằm trong span aria-live="polite" và đổi cùng lúc với vùng vi-sao-khoa, nên có hai vùng đọc đổi chữ mà phép kiểm vẫn xanh. Nút «Áp» có kiểm riêng (dòng 358), ca hoàn tác không có.

### 10. tests/nap-tep-khoa-khi-dang-ghi.test.tsx:236 — low — nguồn: measurement
Ma trận bốn lúc (dòng 217-222) chạy với vai ListAgent, không có ô chọn; ô chọn Đầu chủ chỉ có một ca riêng ở keep(isBatch(0)). Đang mở lần nạp, lượt giữa, lượt cuối và ghi dở không được đo cho lối đổi này.

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
