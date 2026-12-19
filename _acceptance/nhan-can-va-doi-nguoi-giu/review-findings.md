# Review findings: nhan-can-va-doi-nguoi-giu (round 1)

## Trong hợp đồng

(không có)

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **New unkeptFoot was inserted between CallFooter and its JSDoc, so the CallFooter comment now sits on the wrong function**
  Người dùng thấy gì: Người dùng không thấy khác biệt nào; chỉ là một dòng ghi chú trong mã nằm sai chỗ, làm người đọc mã sau này dễ hiểu nhầm.
  Căn cứ: Không ảnh hưởng gì tới người dùng hay dữ liệu, và sửa lúc nào cũng được nên không đáng mở việc riêng.
  file: `src/modules/listings/ui/listing-record.tsx`
  severity: low
  Đề xuất: wont-fix

- **E10 grading step names a test file that does not exist, so E10 always fails**
  Người dùng thấy gì: Phép đo dòng «Đổi người giữ» trong Lịch sử của căn sẽ báo đỏ giả, nên chưa có bằng chứng tự động rằng dòng lịch sử ấy hiện đúng chữ. Người dùng không bị ảnh hưởng trực tiếp.
  Căn cứ: Sản phẩm không sai, chỉ là một phép đo chạy không được nên thiếu bằng chứng; không mất dữ liệu và người dùng không gặp gì, nhưng người ký cần biết phần này chưa được đo.
  file: `_acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh`
  severity: high
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): phần «quan hệ quyền» của ai-lam-duoc tự tính đối số `mine` thay vì lấy nó từ bên chọn nút thật**
  Người dùng thấy gì: Nếu có lỗi khiến nút «Nhận căn» hiện trên căn đã có người giữ, bài kiểm này vẫn báo xanh; các bài khác có thể bắt được nhưng chưa chắc ở mọi trường hợp.
  Căn cứ: Chỉ là độ tin cậy của phép đo yếu hơn mong muốn, chưa có lỗi thật nào được chứng minh; sửa sau rẻ và không ảnh hưởng người dùng hiện tại.
  file: `tests/db/nhan-can-doi-nguoi-giu.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm tính đứng một mình): «không ai thấy Nhận căn trên Z» qua được vì Z đã có người giữ, không phải vì Z đã đóng**
  Người dùng thấy gì: Trên màn hình, chưa có phép đo riêng cho việc căn đã đóng mà chưa ai giữ thì không mời nhận căn; nếu luật này bị gỡ nhầm, bài trình duyệt không báo.
  Căn cứ: Không có lỗi thật nào được chỉ ra, API vẫn chặn căn đã đóng nên không mất hay lộ dữ liệu; chỉ là một lớp phát hiện sớm còn thiếu.
  file: `tests/e2e-db/nhan-can-doi-nguoi-giu.spec.ts`
  severity: low
  Đề xuất: known-limits

- **Ngoài 6 hình dạng (báo để triage xử): bước E10 của rang/chay.sh trỏ vào tệp kiểm không tồn tại history-copy.test.ts**
  Người dùng thấy gì: Dòng lịch sử «Đổi người giữ» trong Lịch sử của căn chưa có phép đo nào kiểm chữ hiển thị, và bước chấm tương ứng báo đỏ giả.
  Căn cứ: Không có hậu quả trực tiếp cho người dùng, dữ liệu không mất; chỉ thiếu bằng chứng đo, có thể bổ sung sau với chi phí thấp.
  file: `_acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh`
  severity: low
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 2/5 lỗi rơi vào file không bộ đo nào phủ (_acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
