# Review findings: them-can-tren-luoi (round 2)

## Trong hợp đồng

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Dòng trống đọc trả lời của cửa thêm căn bằng bảng mã trạng thái riêng, bỏ qua luật một-chỗ failureOfStatus: 401/403/400/404 đều thành «máy chủ báo lỗi… bấm Enter để thử lại»**
  Người dùng thấy gì: Khi phiên hết hạn, quyền vừa đổi hoặc căn không còn, dòng trống vẫn báo lỗi chung và mời bấm Enter thử lại dù thử lại không bao giờ được. Người dùng không được báo đúng nguyên nhân.
  Căn cứ: Không mất dữ liệu và không ghi sai gì, chỉ là lời báo chưa đúng ở tình huống hiếm; người dùng tự tải lại trang hay đăng nhập lại là xong.
  file: `src/modules/listings/ui/add-row.tsx`
  severity: medium
  Đề xuất: known-limits

- **Nhãn khái niệm viết cứng trong lời mới: «căn» ở tệp lời của lưới dùng chung, «toà» và «tin rao» ở lời hộp dán**
  Người dùng thấy gì: Sàn đã đặt tên riêng cho «căn» hoặc «toà» vẫn thấy chữ mặc định ở một vài câu hướng dẫn khi dán.
  Căn cứ: Chỉ lệch từ ngữ ở vài câu phụ, không ảnh hưởng dữ liệu hay thao tác; sửa sau rẻ nhưng không gấp.
  file: `src/components/candidate/paste-copy.ts`
  severity: medium
  Đề xuất: known-limits

- **PasteAddDialog dùng prop `refused` của FormDialog (nghĩa: máy chủ trả 403) chỉ để giấu nút gửi, kèm `onSubmit` rỗng**
  Người dùng thấy gì: Người dùng không thấy khác biệt hôm nay. Nếu khung dùng chung đổi hành vi sau này, hộp dán có thể hành xử lạ.
  Căn cứ: Hiện không có hậu quả nào cho người dùng, rủi ro chỉ xuất hiện nếu sau này có người sửa khung dùng chung.
  file: `src/modules/imports/ui/paste-add-dialog.tsx`
  severity: low
  Đề xuất: wont-fix

- **Luật «dán có tab hay xuống dòng là một khối» nằm hai nơi; bản được test (`isBlock`, `pasteBlockOf`) không chạy trong sản phẩm**
  Người dùng thấy gì: Hôm nay dán một mã đơn hay một khối đều chạy đúng. Nếu sau này luật nhận ra khối dán đổi ở một nơi mà quên nơi kia, hai lối dán có thể hiểu khác nhau.
  Căn cứ: Không ảnh hưởng người dùng hiện tại; chỉ là nguy cơ lệch về sau, sửa rẻ khi đụng lại phần này.
  file: `src/modules/listings/ui/add-row.tsx`
  severity: low
  Đề xuất: known-limits

- **`draftOnly` viết lại luật của hook có sẵn `useKeeperRequired`**
  Người dùng thấy gì: Hôm nay Trưởng nhóm và Đầu chủ được xử lý đúng. Nếu luật «ai phải chọn người giữ căn» đổi về sau, dòng trống và bản nháp có thể không còn khớp nhau.
  Căn cứ: Không có lỗi nhìn thấy được lúc này; chỉ nguy cơ lệch khi luật đổi, và sửa chỉ là một dòng.
  file: `src/modules/listings/ui/inventory-grid.tsx`
  severity: low
  Đề xuất: known-limits

- **Chú thích hợp đồng thân POST /api/v1/listings lệch nghĩa mới của `listPrice` khi `reuse` bật**
  Người dùng thấy gì: Người đọc mô tả của cửa thêm căn có thể hiểu sai khác biệt giữa «giá để trống» và «không gửi giá» khi lấy lại thông tin cũ. Người dùng cuối không bị ảnh hưởng.
  Căn cứ: Chỉ là mô tả sai cho người lập trình, không ảnh hưởng dữ liệu; sửa chữ rất rẻ.
  file: `src/modules/listings/add-listing-body.ts`
  severity: low
  Đề xuất: known-limits

- **Draft seed parameter `ma` collides with the inventory page's legacy query word `ma` (redirected to the unit search)**
  Người dùng thấy gì: Nếu tải lại trang hay mở lại đường dẫn khi bản nháp đã điền sẵn mã, bản nháp mở ra trống và bảng bị lọc theo mã đó, không có thông báo nào.
  Căn cứ: Người dùng chỉ mất mã đã gõ và có thể gõ lại, không mất dữ liệu đã lưu; chỉ xảy ra khi tải lại giữa chừng.
  file: `src/components/candidate/record-panel.tsx`
  severity: medium
  Đề xuất: known-limits

- **Add row drops what is typed, and a second Enter, while an add is in flight**
  Người dùng thấy gì: Nếu gõ mã kế tiếp quá nhanh, trước khi căn trước được báo đã thêm, mã vừa gõ có thể bị xoá hoặc Enter bị bỏ qua. Người dùng phải gõ lại.
  Căn cứ: Không ghi sai căn nào và gõ lại là xong; chỉ gặp khi gõ nhanh hơn mạng trả lời.
  file: `src/modules/listings/ui/add-row.tsx`
  severity: medium
  Đề xuất: known-limits

- **Each applied paste silently teaches an import template that drops the catalog columns; the dialog discards the `learned` list**
  Người dùng thấy gì: Mỗi lần dán xong, hệ thống lặng lẽ lưu một mẫu nạp tệp. Về sau một tệp có hàng tiêu đề giống lưới có thể bị tự bỏ vài cột mà không hỏi.
  Căn cứ: Xảy ra âm thầm và có thể làm lệch một lần nạp tệp sau này, nhưng cần đúng hàng tiêu đề trùng; người dùng thấy xem trước nạp tệp và sửa được.
  file: `src/modules/imports/ui/paste-add-dialog.tsx`
  severity: medium
  Đề xuất: known-limits

- **Closing the paste preview after a batch failed leaves a half-written import with no refresh and no undo**
  Người dùng thấy gì: Dán khối rất lớn mà lỗi giữa chừng rồi đóng hộp thì một phần căn đã được thêm, bảng không làm mới và không có nút hoàn tác. Dán lại sẽ báo các căn ấy đã có tin.
  Căn cứ: Chỉ gặp khi dán trên 200 dòng và mạng hỏng giữa chừng; tải lại trang thấy các căn đã thêm, nhưng gỡ cả lượt khó.
  file: `src/modules/imports/ui/paste-add-provider.tsx`
  severity: low
  Đề xuất: known-limits

- **Add row reports every non-201/409 answer as «máy chủ báo lỗi… bấm Enter để thử lại»**
  Người dùng thấy gì: Khi phiên hết hạn hoặc không đủ quyền, dòng trống vẫn mời thử lại. Hiếm hơn, căn đã thêm xong nhưng bảng không làm mới và lần Enter sau báo đã có trên Bảng hàng.
  Căn cứ: Không mất dữ liệu; người dùng tải lại trang là thấy đúng. Nhánh lỗi hiếm.
  file: `src/modules/listings/ui/add-row.tsx`
  severity: low
  Đề xuất: known-limits

- **Hinh 5 (tuyen quet LOP, so assert != so phan tu): bang 9 cot cua «cot dan» co 4 phan tu rong khong khang dinh gi**
  Người dùng thấy gì: Bài kiểm tự động không đọc lại từ cơ sở dữ liệu việc bốn cột bị bỏ có thật không được ghi. Nếu một cột bị ghi nhầm, bài kiểm vẫn báo xanh.
  Căn cứ: Người dùng không thấy gì hôm nay; rủi ro là một lỗi sau này lọt qua bài kiểm, và bổ sung phép đọc lại khá rẻ.
  file: `tests/e2e-db/them-can-tren-luoi.spec.ts`
  severity: high
  Đề xuất: known-limits

- **Hinh 4 (am-tinh-mot-minh, que do khong thay duoc): 'blocked row written' so ma chan voi raw_code cua can cho**
  Người dùng thấy gì: Bài kiểm tự động có thể không phát hiện nếu một dòng bị chặn vẫn bị ghi vào bảng. Người dùng thật chưa thấy lỗi nào.
  Căn cứ: Chỉ là lưới an toàn của bài kiểm yếu đi; nếu lỗi thật xảy ra thì việc thêm nhầm căn lọt qua kiểm tra.
  file: `tests/e2e-db/them-can-tren-luoi.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hinh 4 (am-tinh-mot-minh, khong doi chung duong): do 'khong goi y nao chon san' bang [aria-selected="true"] — thuoc tinh thanh phan khong bao gio dat**
  Người dùng thấy gì: Bài kiểm tự động hứa kiểm «không gợi ý nào chọn sẵn» nhưng thực ra luôn đếm ra không, nên không bắt được nếu một gợi ý bị chọn sẵn.
  Căn cứ: Người dùng chưa gặp lỗi; chỉ là bài kiểm không canh được điều đã hứa, sửa cách đo khá rẻ.
  file: `tests/e2e-db/them-can-tren-luoi.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hinh 3 (chuoi co mat thay cho QUAN HE): 'rows over the limit dropped silently' chay tren ba hang so viet tay, khong doc gi tu trang**
  Người dùng thấy gì: Bài kiểm tự động trên màn hình không xác nhận số dòng trong hộp xem trước cộng với số dòng báo vượt bằng số dòng đã dán. Hộp có thể cắt bớt dòng mà bài kiểm vẫn xanh.
  Căn cứ: Quan hệ này đã được đo ở tầng đơn vị nên rủi ro thấp; người dùng chưa thấy lỗi.
  file: `tests/e2e-db/them-can-tren-luoi.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hinh 3 (chuoi co mat thay cho QUAN HE): ly do cua tung dong chan chi duoc tim nhu chuoi o bat ky dau trong hop**
  Người dùng thấy gì: Bài kiểm tự động không xác nhận lý do chặn nằm đúng dòng của nó. Nếu hai lý do đổi chỗ, bài kiểm vẫn xanh.
  Căn cứ: Quan hệ dòng và lý do đã được đo phía máy chủ; khả năng lỗi thấp và chi phí siết bài kiểm vượt lợi ích.
  file: `tests/e2e-db/them-can-tren-luoi.spec.ts`
  severity: low
  Đề xuất: wont-fix

- **Hinh 4 (am-tinh-mot-minh, khong doi chung duong): bo nghe 'loi ghi cua luot nap' chua tung duoc thay bat duoc mot loi ghi nao**
  Người dùng thấy gì: Bài kiểm tự động «không ghi gì trước khi bấm áp» có thể không bao giờ bắt được lỗi nếu đường ghi bị đổi tên. Người dùng chưa thấy lỗi.
  Căn cứ: Rủi ro chỉ xuất hiện nếu đường ghi đổi tên về sau; việc huỷ không ghi đã có phép đo khác một phần.
  file: `tests/e2e-db/them-can-tren-luoi.spec.ts`
  severity: low
  Đề xuất: wont-fix

- **Hinh 4 (am-tinh-mot-minh, khong doi chung duong, khong ghim thong diep): dan gia + cho 500 ms roi dem 0, khong co gi cho thay lan dan toi duoc bo xu ly**
  Người dùng thấy gì: Bài kiểm tự động «không mở hộp xem trước khi dán ở chỗ không được» có thể xanh dù lần dán chưa tới được ô nào. Người dùng chưa thấy lỗi.
  Căn cứ: Rủi ro thấp, không có hậu quả cho người dùng; chi phí siết bài kiểm không tương xứng.
  file: `tests/e2e-db/them-can-tren-luoi.spec.ts`
  severity: low
  Đề xuất: wont-fix

- **Hinh 1 (do CHI DAN thay vi DAU RA): bai canh «paid: row 15» grep ma nguon cua bai DB thay vi ket qua chay cua no**
  Người dùng thấy gì: Bài canh chỉ đọc chữ trong tệp kiểm chứ không chạy kết quả thật, nên có thể xanh dù bài kiểm kia bị tắt. Người dùng không bị ảnh hưởng.
  Căn cứ: Là khuôn đã dùng sẵn trong tệp, không ảnh hưởng người dùng; sửa riêng cho hồ sơ này không đáng.
  file: `tests/them-can-canh-noi.test.ts`
  severity: low
  Đề xuất: wont-fix

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
