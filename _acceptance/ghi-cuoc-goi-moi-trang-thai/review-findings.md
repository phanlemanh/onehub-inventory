# Review findings: ghi-cuoc-goi-moi-trang-thai (round 1)

## Trong hợp đồng

Không có finding nào map được vào AC.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **The listings public door comment still says 'the six outcomes'**
  Người dùng thấy gì: Người dùng không thấy gì khác đi. Chỉ người đọc mã có thể hiểu nhầm là còn sáu kết quả cuộc gọi trong khi nay có mười bốn.
  Căn cứ: Không ảnh hưởng người dùng, không mất dữ liệu, sửa lúc nào cũng được và chi phí gần bằng không nên chỉ cần ghi nhận.
  file: `src/modules/listings/index.ts`
  severity: low
  Đề xuất: wont-fix

- **callOptions takes a transaction parameter it never uses**
  Người dùng thấy gì: Người dùng vẫn thấy đúng danh sách kết quả cho từng trạng thái căn. Việc này không đổi gì trên màn hình.
  Căn cứ: Hậu quả bằng không với người dùng và không có nguy cơ mất dữ liệu; chỉ làm mã khó đọc hơn một chút nên không đáng mở thêm việc.
  file: `src/modules/listings/ui/record-parts/call-mode-rules.ts`
  severity: low
  Đề xuất: wont-fix

- **A test fix for another feature (khoa-ban-giao) rides in the DT-2 change**
  Người dùng thấy gì: Người dùng không thấy khác biệt. Sổ ghi các bài kiểm cũ bị đổi của đợt này thiếu một mục, nên người rà soát sau có thể không biết bài này được sửa.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu, chỉ làm hồ sơ của đợt giao thiếu một dòng; ghi lại là đủ, tách ra thì tốn công mà không đổi hành vi sản phẩm.
  file: `tests/e2e-db/khoa-ban-giao.spec.ts`
  severity: low
  Đề xuất: known-limits

- **Two-way measure passes a break pair whose target patterns match no cell**
  Người dùng thấy gì: Sản phẩm chạy như cũ. Về sau, nếu đổi tên một bài kiểm, phép đo có thể báo đạt dù một cặp phá thử không còn làm đỏ ô nào.
  Căn cứ: Không chạm người dùng và hiện chưa sai; rủi ro chỉ là bộ kiểm có thể kém tin cậy dần về sau, ghi lại để người sửa bài kiểm sau lưu ý.
  file: `_acceptance/ghi-cuoc-goi-moi-trang-thai/rang/hai-chieu.mjs`
  severity: low
  Đề xuất: known-limits

- **Pinned-sentence check for browser cells reads the whole test's errors, not the cell's own**
  Người dùng thấy gì: Người dùng không thấy khác biệt. Phép đo có thể coi một ô đỏ vì lý do khác là đỏ đúng lý do, nên bằng chứng bộ kiểm bắt đúng lỗi yếu hơn lời hứa.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu; chỉ làm bằng chứng của bộ kiểm lỏng hơn một phần ở các ô trình duyệt, nên ghi là hạn chế đã biết.
  file: `_acceptance/ghi-cuoc-goi-moi-trang-thai/rang/hai-chieu.mjs`
  severity: low
  Đề xuất: known-limits

- **Assertion âm-tính-một-mình / không ghim thông điệp theo ô: câu ghim của một ô trình duyệt được đối chiếu với lỗi gộp của cả test**
  Người dùng thấy gì: Người dùng không thấy khác biệt. Phép đo có thể coi một ô đỏ vì lý do khác là đỏ đúng lý do, nên bằng chứng bộ kiểm bắt đúng lỗi yếu hơn lời hứa.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu; chỉ làm bằng chứng của bộ kiểm lỏng hơn ở các ô trình duyệt, ghi cùng mục với lỗi cùng gốc.
  file: `_acceptance/ghi-cuoc-goi-moi-trang-thai/rang/hai-chieu.mjs`
  severity: medium
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
