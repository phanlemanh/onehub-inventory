# Review findings: nap-tep-khoa-khi-dang-ghi (round 3)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **data-sends-out dùng cho nút ghi nội bộ, trái định nghĩa của dấu; luật chờ 0,6 giây mới không được ghi vào design/behaviors.md (r2)**
  Người dùng thấy gì: Người dùng không thấy gì khác: cú bấm thứ hai vẫn không ghi và không gỡ. Cái lệch là quy ước nội bộ và tài liệu hành vi chưa nói đúng điều màn đang làm, nên màn làm sau có thể làm khác đi.
  Căn cứ: Không ảnh hưởng người dùng, không mất hay lộ dữ liệu, chỉ là quy ước và tài liệu cần cập nhật và bổ sung sau vẫn rẻ.
  file: `src/modules/imports/ui/import-wizard.tsx`
  severity: low
  Đề xuất: known-limits

- **Số 700 ms viết cứng 28 lần trong 9 bài e2e-db thay vì tính từ OWN_PRESS_MS như các bài sẵn có (r2)**
  Người dùng thấy gì: Người dùng không gặp gì. Nếu sau này thời gian chờ chống bấm đúp được kéo dài, một số bài kiểm tự động sẽ báo đỏ mà không nói rõ vì sao.
  Căn cứ: Chỉ tốn công người bảo trì nếu thời gian chờ đổi, không chạm sản phẩm hay dữ liệu, và lúc ấy sửa vẫn được.
  file: `tests/e2e-db/nhap-excel.spec.ts`
  severity: low
  Đề xuất: wont-fix

- **Hai khối catch mới nuốt lỗi lập trình: màn báo «lỗi máy chủ» mà không ghi lại lỗi ở đâu (r2)**
  Người dùng thấy gì: Khi có lỗi bất ngờ, màn báo lỗi máy chủ nhưng không để lại dấu vết nào, nên nếu «Thử lại» cứ hỏng thì người hỗ trợ khó tìm ra nguyên nhân.
  Căn cứ: Người dùng vẫn được báo và tải lại trang được, dòng đã ghi không mất; hại chính là khó chẩn đoán, bổ sung sau rẻ.
  file: `src/modules/imports/ui/import-wizard.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình): E11 xanh vì không có dòng «lệch:», trong khi bước chấm khuôn báo không đo được đúng tệp màn của hàng này (r2)**
  Người dùng thấy gì: Phép so màn Nạp tệp với khuôn giao diện thực ra không đo được tệp màn này, nên nếu màn lệch khuôn thì sẽ không ai được báo.
  Căn cứ: Chưa thấy lỗi nào ở màn, không chạm dữ liệu; chỗ yếu là bằng chứng kiểm tra và đã được ghi nhận trong sổ quyết định của hàng.
  file: `_acceptance/nap-tep-khoa-khi-dang-ghi/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên ma trận, chỉ có điểm-case): ô chọn Đầu chủ chỉ được thử ở lượt ghi đầu, trong khi E1 nói «mỗi lúc» (r2)**
  Người dùng thấy gì: Hiện ô chọn Đầu chủ vẫn khoá đúng, nhưng nếu sau này nó mở lại lúc đang ghi dở thì kiểm tra tự động không phát hiện.
  Căn cứ: Không có lỗi nào người dùng gặp lúc này, rủi ro chỉ là lọt lỗi về sau và thêm phép thử sau vẫn rẻ.
  file: `tests/nap-tep-khoa-khi-dang-ghi.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, danh sách không trọn): E6 nói «trọn bài nạp tệp và hộp dán đang có xanh» nhưng danh sách bỏ sót bài và chặn dưới quá lỏng (r2)**
  Người dùng thấy gì: Một vài bài kiểm cũ của màn Nạp tệp không được chạy trong lượt nghiệm thu này, nên nếu một việc cũ bị hỏng ở đó thì lượt nghiệm thu không thấy.
  Căn cứ: Chưa thấy việc nào của người dùng bị hỏng, đây là độ phủ của bằng chứng và mở rộng danh sách sau vẫn rẻ.
  file: `_acceptance/nap-tep-khoa-khi-dang-ghi/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp): bai-cu.mjs in «nothing else» nhưng chỉ nhìn tệp đuôi .test/.spec, nên không thấy bảng miễn trừ đã được nới (r2)**
  Người dùng thấy gì: Báo cáo nghiệm thu nói không bài kiểm cũ nào bị đổi ngoài danh sách đã nêu, nhưng thực ra có thêm một ngoại lệ cho phép nút được khoá mà báo cáo không nhắc.
  Căn cứ: Ngoại lệ ấy khớp với việc khoá mà hàng này chủ ý làm, không chạm dữ liệu; người ký chỉ cần biết câu kết luận rộng hơn phép đo.
  file: `_acceptance/nap-tep-khoa-khi-dang-ghi/rang/bai-cu.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp): «more than one region is read out» ở ca hoàn tác chỉ đếm role=status, bỏ qua vùng aria-live trên chính nút (r2)**
  Người dùng thấy gì: Lúc hoàn tác, người dùng trình đọc màn có thể nghe cả chữ trên nút lẫn câu giải thích, và kiểm tra tự động không bắt được điều này.
  Căn cứ: Nhiều nhất là nghe thêm một cụm ngắn, không mất dữ liệu, không chặn việc gì, chỉnh sau vẫn rẻ.
  file: `tests/nap-tep-khoa-khi-dang-ghi.test.tsx`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
