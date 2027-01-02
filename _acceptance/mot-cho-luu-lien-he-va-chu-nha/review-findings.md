# Review findings: mot-cho-luu-lien-he-va-chu-nha (round 1)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Giữ Enter trên chính nút «Thôi» hoặc «Lưu» ở đầu phần Chủ nhà thì phím lặp bấm tiếp nút vừa nhận tiêu điểm**
  Người dùng thấy gì: Nếu bấm giữ Enter ngay trên nút «Thôi» hoặc «Lưu» của phần Chủ nhà, ô ghi chủ nhà có thể tự mở lại hoặc menu «…» tự bật.
  Căn cứ: Chỉ xảy ra khi giữ phím trên đúng hai nút ấy, người dùng đóng lại được ngay; tuy vậy nó đi ngược điều đã ghi là phím giữ lâu chỉ tính một lần.
  file: `src/modules/contacts/ui/owner-keys.ts`
  severity: low
  Đề xuất: known-limits

- **Giữ Enter trên nút «Thôi» hay «Lưu» ở đầu phần Chủ nhà: phím lặp bấm luôn nút vừa nhận tiêu điểm**
  Người dùng thấy gì: Giữ Enter trên nút «Thôi» hay «Lưu» thì ngay sau khi ô đóng, phím còn giữ bấm luôn nút kế: ô ghi mới mở lại hoặc menu «…» bật ra.
  Căn cứ: Phiền nhẹ, chỉ cần đóng lại, và chỉ gặp khi giữ phím lâu trên nút; người ký có thể đổi ý vì hồ sơ đã ghi phím giữ lâu chỉ tính một lần.
  file: `src/modules/contacts/ui/owner-keys.ts`
  severity: low
  Đề xuất: known-limits

- **E1 khai đã kiểm «Esc ở ô lời chào Zalo không đụng ô chủ nhà» nhưng lệnh của E1 không có ca nào thử việc đó**
  Người dùng thấy gì: Người dùng hiện không gặp lỗi, nhưng chưa có phép kiểm nào giữ cho việc bấm Esc ở ô lời chào Zalo không đóng mất ô chủ nhà sau này.
  Căn cứ: Không có hậu quả ngay và không mất dữ liệu; chỉ là lời khai rộng hơn điều đã kiểm.
  file: `_acceptance/mot-cho-luu-lien-he-va-chu-nha/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 3 (có chuỗi thay vì quan hệ): old-cases.mjs chỉ kiểm `row` dài hơn 5 ký tự, không đối chiếu bảng «Hành vi đã ký bị đổi»**
  Người dùng thấy gì: Người dùng không thấy gì khác; nhưng phép kiểm không thực sự bảo đảm rằng mọi hành vi cũ bị đổi đều đã được người duyệt liệt kê.
  Căn cứ: Không đụng sản phẩm hay dữ liệu, nhưng người ký nên biết con số «tất cả đều đã liệt kê» chưa được đối chiếu thật.
  file: `_acceptance/mot-cho-luu-lien-he-va-chu-nha/rang/old-cases.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): ma trận «hai lúc × Enter, Ctrl+Enter, Esc, hai nút» của E1 thiếu ô**
  Người dùng thấy gì: Một số tổ hợp phím và nút khi lưu lỗi, khi người khác vừa sửa hay khi mất quyền chưa được thử tự động, nên nếu sau này hỏng thì có thể không ai hay.
  Căn cứ: Chưa thấy lỗi nào người dùng gặp; bổ sung phép kiểm sau này rẻ.
  file: `tests/mot-cho-luu/owner.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, thiếu ca): E1 hứa «Esc ở ô lời chào Zalo không đụng ô chủ nhà» nhưng nhóm `owner` không có ca nào bấm Esc ở đó**
  Người dùng thấy gì: Hiện chưa thấy người dùng bị ảnh hưởng, nhưng nếu sau này bấm Esc ở ô lời chào Zalo làm đóng ô chủ nhà thì phép kiểm tự động không phát hiện.
  Căn cứ: Rủi ro chỉ ở tương lai, không mất dữ liệu đã lưu, thêm phép kiểm rẻ.
  file: `tests/mot-cho-luu/owner.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (assert âm tính một mình): ở 360, «cặp nút ở hàng riêng» chỉ đo bằng `sameLine` là false, và «không nút nào bị cắt» không được đo**
  Người dùng thấy gì: Trên điện thoại, nếu sau này hai nút «Thôi» và «Lưu» bị tách hàng hay bị cắt mép thì phép kiểm tự động vẫn báo đạt.
  Căn cứ: Chưa thấy lỗi trên màn thật; người ký có thể nhìn ảnh khổ điện thoại để tự xác nhận.
  file: `tests/e2e/mot-cho-luu.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): «Ctrl or Cmd+Enter saves from any field» chạy trên danh sách năm ô viết tay, thiếu ô đang vẽ**
  Người dùng thấy gì: Phím lưu nhanh ở ô chọn loại liên hệ và ô người phụ trách chưa được thử tự động; nếu không chạy, người dùng vẫn lưu được bằng nút.
  Căn cứ: Hậu quả nhẹ, có nút lưu thay thế, thêm phép kiểm sau này rẻ.
  file: `tests/mot-cho-luu/contacts.test.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 2 (giá trị đối chiếu viết tay): lớp chữ «của số chủ nhà» là hằng chép tay, không lấy từ phần Chủ nhà**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng; chỉ một trong các phép kiểm dùng kiểu chữ chép tay để so số ở Liên hệ với số chủ nhà.
  Căn cứ: Đã có phép kiểm khác so trực tiếp hai số trên màn, nên sửa thêm không đáng công.
  file: `tests/mot-cho-luu/contacts.test.tsx`
  severity: low
  Đề xuất: wont-fix

⚠ Cụm ngoài vùng phủ: 2/9 lỗi rơi vào file không bộ đo nào phủ (_acceptance/mot-cho-luu-lien-he-va-chu-nha/evals.yaml, _acceptance/mot-cho-luu-lien-he-va-chu-nha/rang/old-cases.mjs) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
