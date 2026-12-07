# Review findings: lich-su-muc-thue-phi (round 6)

## Trong hợp đồng

Không có finding nào map được vào AC.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **New entity FeeScheduleVersion has no owning module in architecture/modules.yaml**
  Người dùng thấy gì: Sổ kiến trúc nội bộ chưa ghi mô-đun nào là chủ của khái niệm lịch sử mức thuế phí. Người dùng không thấy gì khác, chỉ là tài liệu thiếu một dòng.
  Căn cứ: Không ảnh hưởng người dùng và không mất dữ liệu; chỉ là thiếu một dòng ghi chép nội bộ, bổ sung sau rất rẻ.
  file: `architecture/modules.yaml`
  severity: medium
  Đề xuất: known-limits

- **The rule for 'old schedule' sits in the app layer and compares schedules differently from the module**
  Người dùng thấy gì: Hai nơi trong hệ thống so sánh mức thuế phí theo hai cách hơi khác nhau. Hiện hành vi người dùng thấy vẫn đúng như đã duyệt, nhưng sau này sửa một nơi mà quên nơi kia có thể làm dấu «mức cũ» lệch.
  Căn cứ: Hiện chưa gây sai gì cho người dùng, chỉ là rủi ro bảo trì về sau; có thể dọn gọn sau mà không mất dữ liệu.
  file: `src/app/(app)/inventory-fees.ts`
  severity: low
  Đề xuất: known-limits

- **The ontology's code.tests for FeeScheduleVersion points to a file that does not test its rules**
  Người dùng thấy gì: Tài liệu mô hình nghiệp vụ trỏ sai tới bài kiểm tra của khái niệm này. Người dùng không bị ảnh hưởng, chỉ người đọc tài liệu có thể tìm nhầm chỗ.
  Căn cứ: Chỉ là liên kết tài liệu sai, không đụng dữ liệu hay màn hình của người dùng; sửa lúc nào cũng được.
  file: `ontology/entities/FeeScheduleVersion.yaml`
  severity: low
  Đề xuất: known-limits

- **Comparing version start and priceSetAt at millisecond precision can put a price under a schedule saved just after it**
  Người dùng thấy gì: Nếu một lần đổi giá và một lần lưu mức mới xảy ra gần như cùng một phần nghìn giây, Về tay của tin đó có thể tính theo mức mới thay vì mức đang áp lúc đặt giá. Trường hợp này cực hiếm.
  Căn cứ: Gần như không bao giờ xảy ra trong thực tế, hậu quả chỉ là một con số Về tay lệch của một tin, và người dùng đặt lại giá là sửa được; sửa thì tốn công hơn nhiều so với hậu quả.
  file: `src/modules/company-config/fee-schedule.ts`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 5 (khai quét LỚP nhưng chỉ có điểm-case): ma trận AC-2 khai 12 assert nhưng 'luu-6-lan' chỉ có khoảng 9, ba ô nội dung mức cũ không có**
  Người dùng thấy gì: Bài kiểm tra việc lưu mức nhiều lần chưa soi kỹ nội dung các mức cũ ở ba lần lưu. Nếu có lỗi làm đổi nhầm nội dung mức cũ mà số mức vẫn đúng thì bài kiểm tra chưa bắt được.
  Căn cứ: Đây là chỗ bài kiểm tra còn mỏng chứ chưa thấy lỗi thật, và nếu có lỗi thì các lần lưu khác trong cùng bài đã soi nội dung mức cũ; bổ sung kiểm tra sau không ảnh hưởng người dùng.
  file: `tests/db/lich-su-muc-thue-phi.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (khai quét LỚP nhưng chỉ có điểm-case): ma trận AC-6 khai mỗi ô so số dòng và chữ dòng đầu, nhưng ô C và ô D mỗi ô thiếu một nửa**
  Người dùng thấy gì: Bài kiểm tra khung «Các mức đã áp» chưa kiểm hết cả số dòng lẫn chữ «Đang áp» ở sàn có 12 mức và sàn chưa đổi lần nào. Một lỗi hiển thị ở danh sách bị cắt bớt có thể lọt qua.
  Căn cứ: Chỉ là bài kiểm tra chưa phủ hết, màn hình hiện hành chưa thấy sai; nếu có sai thì chỉ là hiển thị, người dùng tải lại không mất dữ liệu.
  file: `src/modules/company-config/ui/fee-versions-part.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (khai quét LỚP nhưng chỉ có điểm-case): ca cách ly 32 'muc-thue-phi' không phủ ma trận 2 sàn × 4 lối = 8 ô đã khai**
  Người dùng thấy gì: Bài kiểm tra cách ly dữ liệu mới thử theo một chiều, sàn B nhìn sang sàn A, chưa thử chiều ngược lại. Chưa thấy dữ liệu của sàn nào lộ sang sàn khác.
  Căn cứ: Chiều đã đo là chiều rủi ro chính và quy tắc cách ly áp như nhau hai chiều; thiếu bài kiểm tra ngược chiều là khoảng trống kiểm thử, nên ghi lại và bổ sung sau.
  file: `db/tests/cach-ly.sql`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 1 (đo chỉ dẫn hay mã nguồn thay vì đầu ra): 'ghep-framed-list' grep văn bản nguồn thay vì kiểm khung đã dựng**
  Người dùng thấy gì: Bài kiểm tra việc khung «Các mức đã áp» dùng đúng khối giao diện chung đang kiểm bằng cách đọc chữ trong mã chứ không kiểm khung hiển thị thật. Người dùng không thấy khác biệt nào.
  Căn cứ: Khung hiển thị thật đã được các bài kiểm tra khác dựng và soi, nên rủi ro người dùng gặp lỗi rất thấp; làm lại cách kiểm tra này không đáng công.
  file: `src/modules/company-config/ui/fee-versions-part.test.tsx`
  severity: low
  Đề xuất: wont-fix

⚠ Cụm ngoài vùng phủ: 2/8 lỗi rơi vào file không bộ đo nào phủ (architecture/modules.yaml, tests/db/lich-su-muc-thue-phi.db.test.ts) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
