# Review findings: them-can-tren-luoi (round 3)

## Trong hợp đồng

- **Mẫu nạp tệp đã học thắng đích cột mà hộp dán tưởng đã ghim: bước xem trước nói «Không ghi các cột» nhưng máy chủ vẫn ghi** — `src/modules/imports/ui/paste-add-plan.ts:76` · medium · AC: AC-6
  `pasteTable` gửi `choices.columns` với đích từng cột (Toà, Dự án, Diện tích, Phòng ngủ là `skip`) và chú thích nói đích «pinned». Nhưng `matchColumns` (`src/modules/imports/mark.ts:178`) xét mẫu của sàn trước `chosen`: khi sàn có mẫu trùng chữ ký đầu cột, đích lấy từ mẫu và lựa chọn của hộp dán bị bỏ qua. Đã chạy thử `matchColumns` với đầu cột «Mã căn, Toà, Diện tích, Giá», một mẫu trùng chữ ký và `choices` của `pasteTable`: máy trả `Unit.buildingName` và `Unit.livingArea` với `why: "template"`, trong khi `plan.skipped` vẫn liệt «Toà» và «Diện tích» là cột không ghi. Điều kiện xảy ra: sàn từng nạp một tệp có hàng đầu cột trùng dãy cột lưới đang hiện từ cột mã trở đi; mọi lượt nạp đủ đích đều tự học mẫu (`learnAtEnd`). Khi đó bước áp ghi diện tích và phòng ngủ thành giá trị riêng của tin rao và giữ chữ toà, trái AC-6/Hỏi-5, còn dòng «Không ghi các cột…» nói ngược lại vì nó tính từ `plan.choices` ở trình duyệt chứ không từ `columns` máy chủ trả. Đây là chiều ngược của finding đã ghi «lượt dán dạy sàn một mẫu».

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Dòng thêm căn tự đọc mã trạng thái của POST /api/v1/listings thay vì dùng luật đọc kết cục ghi duy nhất (failureOfStatus)**
  Người dùng thấy gì: Khi phiên đăng nhập hết hạn hoặc không đủ quyền, dòng trống vẫn báo chung chung là máy chủ lỗi và bảo bấm Enter thử lại, dù thử lại không bao giờ được.
  Căn cứ: Người dùng không mất dữ liệu, chỉ nhận lời báo kém chính xác ở tình huống hiếm, và tự đăng nhập lại hay tải lại trang là xử lý được.
  file: `src/modules/listings/ui/add-row.tsx`
  severity: medium
  Đề xuất: known-limits

- **Luật «dán có tab hay xuống dòng là một khối» nằm ở hai nơi; bản được test (isBlock, pasteBlockOf) không chạy trong sản phẩm**
  Người dùng thấy gì: Người dùng hiện không thấy gì sai; nguy cơ là sau này sửa một chỗ mà quên chỗ kia thì cách nhận biết lần dán sẽ lệch nhau.
  Căn cứ: Không ảnh hưởng người dùng hôm nay, chỉ là rủi ro bảo trì về sau và đã được ghi nhận có chủ ý.
  file: `src/modules/listings/ui/add-row.tsx`
  severity: low
  Đề xuất: known-limits

- **PasteAddDialog dùng prop `refused` của FormDialog (nghĩa: máy chủ trả 403) như công tắc giấu nút gửi**
  Người dùng thấy gì: Hộp xem trước khi dán hoạt động đúng với người dùng; chỉ là mã bên trong mượn một công tắc có nghĩa khác nên sau này sửa khung dùng chung có thể làm hộp này hiện sai.
  Căn cứ: Người dùng không bị ảnh hưởng hiện tại và việc này chỉ là nợ kỹ thuật nhẹ đã được chủ kho chấp nhận trước đó.
  file: `src/modules/imports/ui/paste-add-dialog.tsx`
  severity: low
  Đề xuất: known-limits

- **Chữ khái niệm «căn» viết cứng trong tệp lời của lưới dùng chung, trái lời đầu tệp và luật không viết cứng nhãn**
  Người dùng thấy gì: Sàn đã đặt tên khác cho khái niệm căn vẫn thấy chữ «căn» trong một câu hướng dẫn dán vào dòng trống.
  Căn cứ: Chỉ là một câu hướng dẫn dùng sai tên gọi, không mất dữ liệu và không cản trở thao tác nào.
  file: `src/components/candidate/paste-copy.ts`
  severity: low
  Đề xuất: known-limits

- **Chú thích hợp đồng thân POST /api/v1/listings lệch với nghĩa mới của listPrice khi reuse bật**
  Người dùng thấy gì: Người viết tích hợp gọi cửa thêm căn có thể hiểu sai việc bỏ trống giá so với không gửi giá khi lấy lại thông tin cũ; người dùng trên màn hình không gặp gì.
  Căn cứ: Chỉ ảnh hưởng người viết tích hợp đọc tài liệu, không làm sai dữ liệu của người dùng thường, và sửa lời mô tả sau này rất rẻ.
  file: `src/modules/listings/add-listing-body.ts`
  severity: low
  Đề xuất: known-limits

- **Mã gõ trong lúc lời thêm trước chưa về bị xoá lặng lẽ khỏi dòng trống**
  Người dùng thấy gì: Nếu gõ mã kế tiếp ngay khi căn trước chưa thêm xong, mã vừa gõ có thể biến mất mà không có báo gì, và người dùng phải gõ lại.
  Căn cứ: Chỉ xảy ra khi mạng chậm, không mất dữ liệu đã lưu và người dùng gõ lại là xong.
  file: `src/modules/listings/ui/add-row.tsx`
  severity: medium
  Đề xuất: known-limits

- **Đóng hộp xem trước sau khi một gói ghi hỏng: căn đã ghi nằm lại mà lưới không đọc lại, không có thông báo hay Hoàn tác**
  Người dùng thấy gì: Khi việc thêm hàng loạt hỏng giữa chừng rồi đóng hộp, một số căn đã được thêm nhưng bảng không báo gì và không có nút hoàn tác cho tới khi tải lại trang.
  Căn cứ: Chỉ xảy ra khi lỗi mạng giữa lượt nạp, dữ liệu không mất và tải lại trang là thấy đủ.
  file: `src/modules/imports/ui/paste-add-dialog.tsx`
  severity: low
  Đề xuất: known-limits

- **«Mở hồ sơ» ở dòng trống thay mục lịch sử của Bảng hàng thay vì thêm mục mới**
  Người dùng thấy gì: Sau khi mở hồ sơ từ dòng trống, bấm nút Back của trình duyệt có thể rời hẳn Bảng hàng thay vì chỉ đóng hồ sơ.
  Căn cứ: Chỉ là bất tiện nhỏ khi điều hướng, không mất dữ liệu và người dùng quay lại trang được ngay.
  file: `src/modules/listings/ui/add-row.tsx`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 4 (âm-tính-một-mình): E4 đếm [aria-selected="true"] trên danh sách gợi ý mà sản phẩm không bao giờ phát thuộc tính ấy**
  Người dùng thấy gì: Một bài kiểm tự động về việc danh sách gợi ý không tự chọn sẵn dòng nào không thể báo đỏ, nên nếu sau này có lỗi tự chọn sẵn thì bài kiểm sẽ không bắt được.
  Căn cứ: Người dùng không gặp lỗi hiện tại, chỉ là lưới an toàn kiểm thử yếu và có thể gia cố ở một việc riêng.
  file: `tests/e2e-db/them-can-tren-luoi.spec.ts`
  severity: high
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ điểm-case): bảng «chín khẳng định» của ca 'cot dan' có 4 phần tử trơ**
  Người dùng thấy gì: Bài kiểm ghi là kiểm chín cột nhưng chỉ đọc lại năm cột, nên nếu bốn cột còn lại bị ghi sai thì bài vẫn xanh.
  Căn cứ: Người dùng không bị ảnh hưởng hiện tại, chỉ là bài kiểm bỏ sót vài cột và đã được ghi nhận.
  file: `tests/e2e-db/them-can-tren-luoi.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm-tính-một-mình): 'blocked row written' so mã dán với raw_code, thứ chỉ có ở căn chờ**
  Người dùng thấy gì: Một bài kiểm có thể vẫn xanh dù bước áp ghi nhầm vài dòng đáng ra bị chặn.
  Căn cứ: Người dùng không gặp lỗi hiện tại, chỉ là lỗi tương lai có thể lọt qua bài kiểm và đã được ghi nhận.
  file: `tests/e2e-db/them-can-tren-luoi.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (chuỗi có mặt thay cho quan hệ): E17d kiểm 'rows over the limit dropped silently' trên ba hằng số viết tay**
  Người dùng thấy gì: Bài kiểm về dán vượt 5000 dòng không đếm số dòng xem trước thật, nên một hộp cắt thiếu dòng mà vẫn in đúng câu báo sẽ lọt qua.
  Căn cứ: Người dùng không gặp lỗi hiện tại, chỉ là bài kiểm chưa chặt ở một nhánh hiếm.
  file: `tests/e2e-db/them-can-tren-luoi.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm-tính-một-mình): E10(b) và E12 chỉ khẳng định «không có gì xảy ra» sau 500 ms, không có dấu hiệu lời dán đã tới lưới**
  Người dùng thấy gì: Bài kiểm việc Đầu khách và điện thoại không dán thêm căn được có thể xanh dù cú dán chưa hề tới bảng.
  Căn cứ: Người dùng không bị ảnh hưởng ngay, chỉ là bài kiểm có thể xanh giả.
  file: `tests/e2e-db/them-can-tren-luoi.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm-tính-một-mình): bộ nghe isImportWrite chỉ từng được khẳng định bằng 0**
  Người dùng thấy gì: Bài kiểm xác nhận chưa ghi gì trước khi áp chưa từng được thấy bộ nghe bắt được một lời ghi thật, nên nếu bộ nghe hỏng thì bài vẫn xanh.
  Căn cứ: Người dùng không gặp lỗi và đối chiếu tay đã cho thấy bộ nghe đúng, nên rủi ro rất thấp.
  file: `tests/e2e-db/them-can-tren-luoi.spec.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 3 (chuỗi có mặt thay cho quan hệ): E17(c) chỉ khẳng định chữ của thông báo, không khẳng định tin rao mới vắng khỏi lưới**
  Người dùng thấy gì: Bài kiểm chỉ tìm cụm «đang bị lọc ẩn» nên không phát hiện được khi thông báo này hiện nhầm lúc dòng vẫn đang hiện.
  Căn cứ: Người dùng không bị ảnh hưởng hiện tại, chỉ là bài kiểm chưa chặt và đã được ghi nhận.
  file: `tests/e2e-db/them-can-tren-luoi.spec.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 1 (đo chỉ dẫn thay vì đầu ra): ô «paid: row 15» grep chữ của tệp bài kiểm ảnh**
  Người dùng thấy gì: Việc ảnh đi theo tin rao được kiểm bằng cách đọc chữ trong tệp bài kiểm thay vì chạy thật, nên có thể xanh dù ảnh không đi theo.
  Căn cứ: Không ảnh hưởng người dùng hiện tại và thuộc phần kiểm thử của tính năng khác.
  file: `tests/them-can-canh-noi.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): writePhoto chèn thẳng photo_bytes và listing_photos thay vì đi qua cửa ghi ảnh**
  Người dùng thấy gì: Bài kiểm ảnh tự viết dữ liệu ảnh thay vì đi qua cửa ghi thật nên có thể bỏ sót lệch giữa hai bên.
  Căn cứ: Người dùng không gặp lỗi hiện tại, chỉ là bài kiểm chưa sát thực tế và gia cố sau cũng không đắt.
  file: `tests/db/them-can-anh-theo-tin.db.test.ts`
  severity: low
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 2/18 lỗi rơi vào file không bộ đo nào phủ (tests/them-can-canh-noi.test.ts, tests/db/them-can-anh-theo-tin.db.test.ts) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
