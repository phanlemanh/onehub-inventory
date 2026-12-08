## Trong hợp đồng

Không có finding nào map được vào AC.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Hộp xem trước dán: huy hiệu «Sẽ tạo căn chờ khớp» tràn khỏi cột 112px và đè lên chữ đầu của mã căn**
  Người dùng thấy gì: Trong hộp xem trước khi dán nhiều dòng, nhãn «Sẽ tạo căn chờ khớp» đè lên chữ đầu của mã căn ở những dòng chờ khớp. Người dùng vẫn thấy dòng đó sẽ được tạo chờ khớp nhưng khó đọc đủ mã.
  Căn cứ: Chỉ làm khó đọc chứ không mất hay sai dữ liệu, và người dùng vẫn nhận ra loại dòng qua nhãn nên có thể ghi nhận rồi sửa sau.
  file: `src/modules/imports/ui/paste-add-dialog.tsx`
  severity: low
  Đề xuất: known-limits

- **Hộp xem trước dán: nhãn «Sẽ tạo căn chờ khớp» tràn khỏi ô trạng thái và che đầu mã căn của dòng đó**
  Người dùng thấy gì: Ở hộp xem trước khi dán, nhãn dài của dòng chờ khớp che phần đầu mã căn và mã dài bị cắt đuôi. Đây lại là dòng người dùng cần soát mã nhất trước khi bấm áp, nên họ có thể bỏ sót mã gõ sai.
  Căn cứ: Không mất dữ liệu và người dùng có thể huỷ rồi kiểm tra lại mã trong Sheet, nhưng nó làm khó soát đúng loại dòng hay gõ sai, nên nên ghi rõ để sửa ở đợt sau.
  file: `src/modules/imports/ui/paste-add-dialog.tsx`
  severity: medium
  Đề xuất: known-limits

- **PasteAddDialog dùng prop `refused` của FormDialog (nghĩa: máy chủ trả 403) chỉ để giấu nút gửi (r1)**
  Người dùng thấy gì: Hộp xem trước khi dán nhiều dòng hiện chạy đúng. Chỉ có điều nếu sau này khung hộp thoại đổi cách báo bị từ chối thì hộp dán có thể hiện nhầm câu từ chối.
  Căn cứ: Hiện không ai thấy lỗi nào, rủi ro chỉ có khi sửa khung dùng chung sau này, và sửa lúc đó rẻ hơn nhiều.
  file: `src/modules/imports/ui/paste-add-dialog.tsx`
  severity: medium
  Đề xuất: wont-fix

- **Luật «dán có tab hay xuống dòng là một khối» nằm ở hai nơi; bản được test (`isBlock`, `pasteBlockOf`) không chạy trong sản phẩm (r1)**
  Người dùng thấy gì: Cách nhận biết một lần dán là nhiều dòng hay một mã đơn đang được viết ở hai chỗ. Hiện cả hai cho cùng kết quả, nhưng sau này sửa một chỗ có thể quên chỗ kia.
  Căn cứ: Người dùng không bị ảnh hưởng ngay, và gộp lại là việc dọn mã có thể làm sau mà không mất dữ liệu.
  file: `src/modules/listings/ui/add-row.tsx`
  severity: low
  Đề xuất: known-limits

- **Chữ khái niệm «căn» viết cứng trong tệp lời của lưới dùng chung (r1)**
  Người dùng thấy gì: Một câu hướng dẫn dán vào dòng trống luôn nói «căn», dù sàn đã đặt tên khác cho khái niệm này.
  Căn cứ: Chỉ sai chữ ở một câu cho những sàn đổi tên, không mất dữ liệu và không ảnh hưởng thao tác.
  file: `src/components/candidate/paste-copy.ts`
  severity: low
  Đề xuất: known-limits

- **Chú thích hợp đồng của thân POST /api/v1/listings lệch với nghĩa mới của `listPrice` khi `reuse` bật (AC-10) (r1)**
  Người dùng thấy gì: Người viết tích hợp gọi cửa thêm căn có thể hiểu sai việc bỏ trống giá và không gửi giá khác nhau khi lấy lại thông tin cũ. Người dùng trên màn hình không bị ảnh hưởng.
  Căn cứ: Chỉ là mô tả lệch, màn hình làm đúng, và sửa lời mô tả về sau rất rẻ.
  file: `src/modules/listings/add-listing-body.ts`
  severity: low
  Đề xuất: known-limits

- **Mỗi lượt dán áp xong âm thầm dạy sàn một mẫu nạp tệp bỏ các cột Toà, Dự án, Diện tích… (r1)**
  Người dùng thấy gì: Sau khi dán, hệ thống có thể nhớ một mẫu và lần sau nạp tệp có cùng đầu cột sẽ lặng lẽ bỏ các cột như toà, dự án, diện tích. Người dùng có thể mất dữ liệu cột mà không biết.
  Căn cứ: Có thể làm thiếu dữ liệu ở lần nạp tệp sau mà không có lời báo, nhưng chưa được chạy thử xác nhận và chỉ xảy ra khi tệp trùng đúng dãy đầu cột.
  file: `src/modules/imports/ui/paste-add-dialog.tsx`
  severity: medium
  Đề xuất: new-contract

- **Cột dán thừa bên phải các cột lưới bị cắt lặng lẽ ở bước xem trước (r1)**
  Người dùng thấy gì: Nếu dán nhiều cột hơn số cột đang hiện trên bảng, phần cột thừa bên phải bị bỏ mà bước xem trước không nói gì.
  Căn cứ: Người dùng không thấy cảnh báo nhưng dữ liệu còn nguyên trong Sheet và có thể dán lại; ít gặp vì thường dán đúng các cột của bảng.
  file: `src/modules/imports/ui/paste-add-plan.ts`
  severity: medium
  Đề xuất: known-limits

- **Trưởng nhóm chọn một dòng gợi ý thì lựa chọn bị bỏ: bản nháp mở với mã đã gõ (r1)**
  Người dùng thấy gì: Trưởng nhóm bấm chọn một toà trong danh sách gợi ý nhưng bản nháp mở ra lại hiện danh sách chọn như chưa chọn gì. Phải chọn lại lần nữa.
  Căn cứ: Chỉ tốn thêm một lần bấm lại, không mất dữ liệu, và chỉ ảnh hưởng vai Trưởng nhóm.
  file: `src/modules/listings/ui/add-row-state.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (âm-tính-một-mình, đối chứng không thể đỏ): «blocked row written» của E9 so mã chặn với raw_code của căn chờ (r1)**
  Người dùng thấy gì: Một bài kiểm tra có thể vẫn xanh dù bước áp ghi nhầm vài dòng đáng ra bị chặn. Người dùng không gặp lỗi hiện tại, nhưng lỗi tương lai có thể lọt qua.
  Căn cứ: Không ảnh hưởng người dùng hôm nay, chỉ làm lưới kiểm thử lỏng hơn, và bổ sung sau không mất gì.
  file: `tests/e2e-db/them-can-tren-luoi.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, thiếu ma trận toàn phần): bảng 9 cột của «cot dan» có 4 hàng không khẳng định gì (r1)**
  Người dùng thấy gì: Bài kiểm tra ghi là kiểm chín cột nhưng thực chất chỉ đọc lại năm cột từ cơ sở dữ liệu. Nếu bốn cột còn lại ghi sai thì bài vẫn xanh.
  Căn cứ: Chỉ là khoảng hở trong kiểm thử, người dùng chưa gặp hậu quả, và bốn cột đó còn được đo ở bước xem trước.
  file: `tests/e2e-db/them-can-tren-luoi.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm-tính-một-mình): dán của Đầu khách (E10b) và dán trên điện thoại (E12) không có đối chứng dương, không ghim thông điệp (r1)**
  Người dùng thấy gì: Bài kiểm tra việc Đầu khách và điện thoại không dán thêm căn được có thể xanh dù cú dán chưa hề tới bảng. Người dùng không bị ảnh hưởng ngay.
  Căn cứ: Chỉ làm bài kiểm tra kém chắc chắn, sản phẩm chưa sai, và gia cố sau rất rẻ.
  file: `tests/e2e-db/them-can-tren-luoi.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (quan hệ giữa các giá trị bị thay bằng hằng số): «rows over the limit dropped silently» của E17d chạy trên số viết tay (r1)**
  Người dùng thấy gì: Bài kiểm tra trên trình duyệt về việc dán quá 5000 dòng dùng số cố định thay vì số thật của trang. Phần đếm này đã được kiểm ở tầng khác.
  Căn cứ: Hành vi thật đã được kiểm ở chỗ khác nên rủi ro người dùng gặp lỗi rất thấp, sửa thêm ít giá trị.
  file: `tests/e2e-db/them-can-tren-luoi.spec.ts`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 3 (assert chuỗi có mặt thay cho quan hệ): E17c chỉ tìm «đang bị lọc ẩn» trong thông báo (r1)**
  Người dùng thấy gì: Bài kiểm tra chỉ tìm cụm «đang bị lọc ẩn» nên không phát hiện được khi thông báo này hiện nhầm lúc dòng vẫn đang hiện.
  Căn cứ: Chỉ là lưới kiểm thử lỏng, lỗi thật liên quan được xử lý riêng, và siết lại bài thử sau là việc nhẹ.
  file: `tests/e2e-db/them-can-tren-luoi.spec.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 1 (đo chỉ dẫn thay vì đầu ra): ô «paid: row 15» khớp regex trên mã nguồn của bài DB (r1)**
  Người dùng thấy gì: Một ô kiểm tra ảnh đi theo tin rao chỉ đọc chữ trong bài kiểm tra khác chứ không chạy nó, nên có thể xanh dù bài kia không chạy. Người dùng không bị ảnh hưởng.
  Căn cứ: Không đụng tới hành vi sản phẩm của lần này và chỉ làm bài thử kém chặt, nên không đáng mở việc riêng.
  file: `tests/them-can-canh-noi.test.ts`
  severity: low
  Đề xuất: wont-fix

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
