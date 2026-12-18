# Nút «Ghi cuộc gọi» hiện ngay khi căn lên «Đang bán» — thiết kế

Hàng DT-1 của lộ trình, issue #325, đợt dùng thử 15/12. Hồ sơ: `_acceptance/ghi-cuoc-goi-hien-ngay/`.

## Vấn đề

Ở buổi dùng thử, Đầu chủ đưa một căn mình giữ lên «Đang bán» trong hồ sơ căn. Lưới và nhãn trạng thái đổi theo, nhưng
nút «Ghi cuộc gọi» ở chân hồ sơ chỉ hiện sau khi tải lại trang. Issue còn ghi một lần thấy ở căn vừa tạo bằng «Thêm căn»,
khi cả nhãn trạng thái cũng chưa đổi.

## Mã hiện tại (main b131ec888)

- Khối footer của hồ sơ (`src/modules/listings/ui/listing-record.tsx`) chọn giữa nút gọi và «Hỏi Đầu chủ». Nó vẽ nút gọi
  khi người đang xem giữ căn và trang có phiên bản của căn (`callable`).
- `CallFooter` bọc căn bằng `useAsLastSaved` (`listing-details-edit.tsx`): khi lưới đã lưu một phiên bản mới hơn bản
  trang tải lúc mở, nút đọc trạng thái, giá và phiên bản từ bản vừa lưu. Lớp này có từ hàng 18b.
- `RecordCallFooter` (`record-parts/call-footer.tsx`) chỉ hiện nút cho ListAgent giữ căn khi căn «Đang bán»
  (`callFooterShown`). Luật này giữ nguyên, như hàng 14 đã chốt.

Theo mã, ca căn có sẵn đã hết từ hàng 18b, nhưng chưa bài kiểm nào đo đúng tình huống: các bài hiện có đều mở một căn đã
«Đang bán» sẵn. Ca căn vừa tạo chưa rõ: căn mới có thể chưa có trong dữ liệu trang đọc lúc mở (phiên bản, người giữ),
và khi ấy khối footer không vẽ nút.

## Cách làm

1. Viết bài kiểm trước, cho đúng hai ca của issue, ở bốn khổ, có đăng nhập và Postgres thật (`tests/e2e-db/`): đưa căn
   có sẵn lên «Đang bán» rồi ghi một cuộc gọi «Giữ giá» (ở 1440 ghi thêm «Không nghe máy»); tạo căn bằng «Thêm căn» rồi đưa lên «Đang bán». Cộng một
   bài vitest cho chân hồ sơ: căn như đang lưu khác bản tải lúc mở thì nút hiện và lần ghi mang phiên bản mới.
2. Chạy bài trên `main`. Ca nào xanh thì giữ bài làm lưới, không sửa mã cho ca ấy.
3. Ca nào đỏ thì sửa ở chỗ chân hồ sơ đọc căn, trong hai tệp vùng của hàng (`listing-record.tsx`,
   `record-parts/call-footer.tsx`): nút và lần ghi đọc căn như đang lưu, như nhãn và lưới đã làm. Không tải lại trang:
   đó chính là điều issue muốn bỏ, và tải lại làm mất chỗ đang xem trên lưới.
4. Cả hai ca xanh trên `main` thì hàng chỉ giữ bài kiểm và đóng issue #325.

## Phép đo hai chiều

Bài kiểm xanh trên `main` chưa chứng được gì, nếu không ai thấy nó đỏ khi vật hỏng. Phép đo E4 dựng một worktree tạm từ
HEAD và phá trong bản sao: cặp 1 gỡ `useAsLastSaved` khỏi `CallFooter`, chân hồ sơ quay về đọc căn như trang tải lúc
mở; cặp 2, khi hàng có sửa mã, hoàn hai tệp vùng về gốc nhánh. Mỗi cặp phải đỏ với thông điệp đã ghim. Cây đang chấm
không đổi byte nào.

## Không làm

- Các nút khác của hồ sơ đọc bản tải lúc mở: issue chỉ nêu nút gọi; thấy lệch thì ghi thành hàng riêng.
- Đổi chữ, vị trí hay luật hiện của nút (hàng 14 và 14a giữ nguyên). Mở ghi cuộc gọi ở mọi trạng thái là hàng DT-2.
- Màn mới hay đổi màn: không có, nên hồ sơ không khai màn, không có đặc tả UX và không có bản bấm được.

## Đổi sau khi viết bài (S3, giám sát duyệt theo luật 44)

Ở 360, 414 và 1024, nút gọi mở bảng kết quả chứ không mở chế độ gọi. Ở bảng ấy, «Không nghe máy» không ghi gì (Hỏi-3 của
hàng 14, `CALL_COPY.noAnswer`), nên không có lần ghi nào mang phiên bản để đo. Vì vậy AC-2 đo bằng «Giữ giá», kết quả ghi
qua cửa có phiên bản ở cả hai đường. «Không nghe máy» vẫn được đo ở 1440, nơi chế độ gọi thêm đúng một dòng cuộc gọi.
Bảng kết quả không thêm dòng cuộc gọi cho «Giữ giá». Đó là cách `main` vốn chạy, hàng này không đổi.
