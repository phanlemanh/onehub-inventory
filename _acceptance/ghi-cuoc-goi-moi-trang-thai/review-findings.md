# Review findings: ghi-cuoc-goi-moi-trang-thai (round 2)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Phone breakpoint redefined in the record foot instead of reusing usePhoneLayout**
  Người dùng thấy gì: Hôm nay người dùng không thấy khác biệt nào: bảng ghi cuộc gọi mở đúng phía trên điện thoại. Nếu sau này đổi độ rộng coi là điện thoại, chân hồ sơ và màn Hôm nay có thể mở bảng khác phía nhau.
  Căn cứ: Hậu quả nhẹ, chỉ xảy ra nếu có người đổi ngưỡng ở một nơi mà quên nơi kia; không mất dữ liệu và sửa sau rẻ.
  file: `src/modules/listings/ui/record-parts/call-footer.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm tính một mình): ô vua-khung chỉ khẳng định «không tràn», không có đối chứng dương và không có câu ghim nào cho chiều đỏ của bộ dò tràn**
  Người dùng thấy gì: Màn hình ghi cuộc gọi ở khổ điện thoại hẹp hiện đang đúng, nhưng bài kiểm chưa chứng minh được sẽ báo đỏ nếu lỗi chữ bị cắt hay tràn ngang quay lại. Nếu sau này lỗi ấy tái phát, có thể không ai phát hiện kịp.
  Căn cứ: Người dùng không bị ảnh hưởng ngay, chỉ giảm khả năng phát hiện lỗi cũ quay lại; không mất dữ liệu, bổ sung phép đo sau này là việc riêng và vừa phải.
  file: `tests/e2e-db/ghi-cuoc-goi-moi-trang-thai.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **The listings public door comment still says 'the six outcomes' (r1)**
  Người dùng thấy gì: Người dùng không thấy gì khác đi. Chỉ người đọc mã có thể hiểu nhầm là còn sáu kết quả cuộc gọi trong khi nay có mười bốn.
  Căn cứ: Không ảnh hưởng người dùng, không mất dữ liệu, sửa lúc nào cũng được và chi phí gần bằng không nên chỉ cần ghi nhận.
  file: `src/modules/listings/index.ts`
  severity: low
  Đề xuất: wont-fix

- **callOptions takes a transaction parameter it never uses (r1)**
  Người dùng thấy gì: Người dùng vẫn thấy đúng danh sách kết quả cho từng trạng thái căn. Việc này không đổi gì trên màn hình.
  Căn cứ: Hậu quả bằng không với người dùng và không có nguy cơ mất dữ liệu; chỉ làm mã khó đọc hơn một chút nên không đáng mở thêm việc.
  file: `src/modules/listings/ui/record-parts/call-mode-rules.ts`
  severity: low
  Đề xuất: wont-fix

- **A test fix for another feature (khoa-ban-giao) rides in the DT-2 change (r1)**
  Người dùng thấy gì: Người dùng không thấy khác biệt. Sổ ghi các bài kiểm cũ bị đổi của đợt này thiếu một mục, nên người rà soát sau có thể không biết bài này được sửa.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu, chỉ làm hồ sơ của đợt giao thiếu một dòng; ghi lại là đủ, tách ra thì tốn công mà không đổi hành vi sản phẩm.
  file: `tests/e2e-db/khoa-ban-giao.spec.ts`
  severity: low
  Đề xuất: known-limits

- **Two-way measure passes a break pair whose target patterns match no cell (r1 · tệp đã đổi)**
  Người dùng thấy gì: Sản phẩm chạy như cũ. Về sau, nếu đổi tên một bài kiểm, phép đo có thể báo đạt dù một cặp phá thử không còn làm đỏ ô nào.
  Căn cứ: Không chạm người dùng và hiện chưa sai; rủi ro chỉ là bộ kiểm có thể kém tin cậy dần về sau, ghi lại để người sửa bài kiểm sau lưu ý.
  file: `_acceptance/ghi-cuoc-goi-moi-trang-thai/rang/hai-chieu.mjs`
  severity: low
  Đề xuất: known-limits

- **Pinned-sentence check for browser cells reads the whole test's errors, not the cell's own (r1 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng không thấy khác biệt. Phép đo có thể coi một ô đỏ vì lý do khác là đỏ đúng lý do, nên bằng chứng bộ kiểm bắt đúng lỗi yếu hơn lời hứa.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu; chỉ làm bằng chứng của bộ kiểm lỏng hơn một phần ở các ô trình duyệt, nên ghi là hạn chế đã biết.
  file: `_acceptance/ghi-cuoc-goi-moi-trang-thai/rang/hai-chieu.mjs`
  severity: low
  Đề xuất: known-limits

- **Assertion âm-tính-một-mình / không ghim thông điệp theo ô: câu ghim của một ô trình duyệt được đối chiếu với lỗi gộp của cả test (r1 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng không thấy khác biệt. Phép đo có thể coi một ô đỏ vì lý do khác là đỏ đúng lý do, nên bằng chứng bộ kiểm bắt đúng lỗi yếu hơn lời hứa.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu; chỉ làm bằng chứng của bộ kiểm lỏng hơn ở các ô trình duyệt, ghi cùng mục với lỗi cùng gốc.
  file: `_acceptance/ghi-cuoc-goi-moi-trang-thai/rang/hai-chieu.mjs`
  severity: medium
  Đề xuất: known-limits

- **Review Focus 5 (`tests/e2e-db/san-sang-ban.spec.ts:166` [1440]) hết giờ khoảng 3/5 lần trên cây DT-2: thông báo lỗi che mục «Xoá ảnh» (sau PASS, lượt thử của DT-3 21/12)**
  Người dùng thấy gì: Ở khổ 1440, sau một lần ghi bị từ chối, thông báo lỗi màu đỏ ở góc dưới phải có lúc nằm đè lên mục «Xoá ảnh» của menu ảnh, nên bấm không trúng mục ấy cho tới khi thông báo tắt. Hệ quả: CI e2e-db [1440] của DT-2 và mọi nhánh sau nó có thể đỏ khoảng 3/5 lần ở ca này cho tới khi sửa.
  Căn cứ: Chạy riêng ca, workers=1, Mini M6, 21/12: main 847db93ac xanh 8/8 (×3 rồi ×5); DT-2 500f6222a ×5: 2 xanh, 3 đỏ (9.5s ✓, 1.5m ✘, 1.5m ✘, 2.4s ✓, 1.5m ✘); DT-3 6b5865dcf ×5: 4 xanh, 1 đỏ, trước đó ×3: 2 đỏ. Cây 18d chưa có DT-2 (9e237ca) xanh 2-3s. Nhật ký pw:api: Playwright bấm lại mục «Xoá ảnh» vì `li.cn-toast[data-type=error]` chặn con trỏ, tới hết 90s; 519 dòng chặn ở DT-2, 5 ở main. Nghi AC-1 (chân hồ sơ có nút gọi ở mọi trạng thái làm menu ảnh mở thấp xuống chỗ thông báo), chưa có cặp phá. Không mất dữ liệu, không dữ liệu cá nhân. Chứng ở evidence/RF5-x5.md.
  file: `tests/e2e-db/san-sang-ban.spec.ts`
  severity: medium

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
