# Review findings: them-can-tren-luoi (round 4)

## Trong hợp đồng

(không có)

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Mỗi lần áp khối dán lại dạy cho sàn một ImportTemplate «Dán vào Bảng hàng», và mẫu ấy sau đó trả lời tệp nạp cùng hàng đầu cột**
  Người dùng thấy gì: Sau khi dán thêm căn, hệ thống âm thầm nhớ một mẫu nạp tệp cho sàn. Lần nạp tệp sau có cùng hàng tiêu đề có thể bị bỏ các cột toà, diện tích, phòng ngủ mà không ai báo.
  Căn cứ: Dữ liệu có thể bị bỏ sót lặng lẽ ở lần nạp tệp sau nhưng chỉ khi tiêu đề trùng, và quản trị gỡ được mẫu; sửa cần quyết định về luật học mẫu nên đáng làm thành việc riêng.
  file: `src/modules/imports/ui/paste-add-plan.ts`
  severity: medium
  Đề xuất: new-contract

- **Mũi tên lên trong danh sách gợi ý của dòng trống đẩy tiêu điểm ra lưới và đóng gợi ý**
  Người dùng thấy gì: Khi mã có ở nhiều toà, bấm mũi tên lên trong danh sách gợi ý sẽ làm mất danh sách và rời khỏi ô mã. Người dùng phải gõ lại hoặc bấm lại vào ô.
  Căn cứ: Chỉ gây bất tiện nhỏ cho người dùng bàn phím, không mất dữ liệu, và người dùng tự khắc phục được bằng cách gõ lại mã hoặc chọn bằng chuột.
  file: `src/components/candidate/data-region.tsx`
  severity: medium
  Đề xuất: known-limits

- **Mỗi lượt dán áp xong vẫn lặng lẽ dạy sàn một mẫu nạp tệp bỏ các cột toà, dự án, diện tích, phòng ngủ**
  Người dùng thấy gì: Mỗi lần dán xong, sàn có thêm một mẫu nạp tệp ẩn mà người dùng không được báo. Lần nạp tệp sau trùng tiêu đề có thể mất các cột toà, diện tích, phòng ngủ.
  Căn cứ: Gây sai lệch âm thầm ở lần nạp sau nhưng hẹp và gỡ được bằng cách xoá mẫu; sửa đụng tới luật học mẫu của cả sàn nên cần việc riêng.
  file: `src/modules/imports/ui/paste-add-dialog.tsx`
  severity: medium
  Đề xuất: new-contract

- **Hình dạng 3 — assert chuỗi có mặt thay cho QUAN HỆ: E17(d) chạy câu ghim 'rows over the limit dropped silently' trên toàn hằng số**
  Người dùng thấy gì: Bài kiểm tra trên trình duyệt cho trường hợp dán vượt 5000 dòng chỉ xem câu báo có hiện, không so với số dòng thật vào bảng xem trước. Nếu sau này có lỗi cắt bớt dòng, bài này có thể không bắt được.
  Căn cứ: Người dùng hiện không gặp lỗi gì, chỉ là lưới an toàn kiểm thử mỏng hơn; phần số học đã được kiểm ở tầng khác nên rủi ro thấp.
  file: `tests/e2e-db/them-can-tren-luoi.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 — assertion âm tính một mình: E9 'blocked row written' đọc raw_code, cột chỉ có ở căn chờ**
  Người dùng thấy gì: Một bài kiểm tra có thể vẫn xanh dù bước áp ghi nhầm vài dòng đáng ra bị chặn. Người dùng hiện không gặp lỗi.
  Căn cứ: Đã được ghi nhận từ trước là giới hạn đã biết; chỉ làm kiểm thử yếu đi, không ảnh hưởng dữ liệu người dùng hiện tại.
  file: `tests/e2e-db/them-can-tren-luoi.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 — tuyên ma trận 9 phần tử nhưng chỉ 5 phần tử có assert: E9 'cot dan' đếm độ dài bảng thay cho số khẳng định**
  Người dùng thấy gì: Bài kiểm tra ghi là kiểm chín cột nhưng thực chất chỉ đọc lại năm cột. Nếu bốn cột còn lại ghi sai thì bài vẫn xanh.
  Căn cứ: Người dùng chưa gặp lỗi nào; chỉ là phần kiểm thử chưa phủ hết, đã được ghi nhận trước đó.
  file: `tests/e2e-db/them-can-tren-luoi.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 — assertion âm tính một mình: E10(b) và E12 khẳng định «không hộp xem trước, 0 lời gọi» sau một lần dán không được chứng là đã tới trang**
  Người dùng thấy gì: Bài kiểm tra việc Đầu khách và điện thoại không dán thêm căn được có thể xanh dù cú dán chưa hề tới bảng. Người dùng không bị ảnh hưởng ngay.
  Căn cứ: Không có lỗi người dùng thấy được; chỉ làm bài kiểm kém tin cậy hơn và đã được ghi nhận từ trước.
  file: `tests/e2e-db/them-can-tren-luoi.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2 — fixture viết tay đúng khuôn bên đọc: mẫu tệp «đã học» được INSERT thẳng, không qua saveTemplate**
  Người dùng thấy gì: Bài kiểm tra tự viết sẵn một mẫu nạp tệp thay vì để hệ thống tự học từ một lần nạp thật. Nếu cách hệ thống lưu mẫu đổi đi, bài vẫn có thể xanh.
  Căn cứ: Không ảnh hưởng người dùng hiện tại, chỉ làm lưới kiểm thử kém chặt; không mất dữ liệu.
  file: `tests/db/them-can-tren-luoi.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2 — fixture viết tay đúng khuôn bên đọc: ảnh của tin được INSERT tay thay vì qua addPhoto**
  Người dùng thấy gì: Bài kiểm tra ảnh đi theo tin tự chèn ảnh bằng tay thay vì dùng cửa thêm ảnh thật. Người dùng không gặp gì khác đi.
  Căn cứ: Rủi ro rất thấp, chỉ liên quan độ chặt của kiểm thử và nằm ngoài tính năng đang xét; sửa tốn công hơn lợi ích.
  file: `tests/db/them-can-anh-theo-tin.db.test.ts`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 1 — đo chỉ dẫn thay vì đầu ra: ô «paid» của canh nối grep mã nguồn của bài «anh theo tin»**
  Người dùng thấy gì: Một bài kiểm tra chỉ tìm chữ trong tệp kiểm khác thay vì chạy thật. Người dùng không bị ảnh hưởng.
  Căn cứ: Không tác động gì tới người dùng, chỉ là kiểm thử gián tiếp; sửa tốn công mà lợi ích thấp.
  file: `tests/them-can-canh-noi.test.ts`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 3 — assert chuỗi có mặt thay cho QUAN HỆ: E8 tìm bốn lý do chặn ở bất kỳ đâu trong hộp, không gắn với dòng**
  Người dùng thấy gì: Bài kiểm tra màn xem trước chỉ xem bốn lý do chặn có hiện đâu đó trong hộp, không xem đúng dòng. Nếu lý do bị đặt nhầm dòng, bài vẫn xanh.
  Căn cứ: Người dùng hiện không gặp lỗi; quan hệ dòng với lý do đã được kiểm ở tầng khác nên rủi ro thấp.
  file: `tests/e2e-db/them-can-tren-luoi.spec.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 3 — assert chuỗi có mặt thay cho QUAN HỆ: E17(c) chỉ tìm «đang bị lọc ẩn» trong thông báo, không đo dòng mới vắng trên lưới**
  Người dùng thấy gì: Bài kiểm tra chỉ tìm cụm «đang bị lọc ẩn» nên không phát hiện được khi thông báo này hiện nhầm lúc dòng vẫn đang hiện.
  Căn cứ: Đã được ghi nhận từ trước; không có lỗi người dùng thấy, chỉ là kiểm thử chưa chặt.
  file: `tests/e2e-db/them-can-tren-luoi.spec.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 — assertion âm tính một mình: bài đơn vị đếm 0 gợi ý được đánh dấu mà không chứng danh sách gợi ý có trong DOM**
  Người dùng thấy gì: Bài kiểm tra nhỏ kiểm không gợi ý nào được chọn sẵn nhưng không chứng minh danh sách gợi ý đã hiện. Có thể xanh dù danh sách không vẽ ra.
  Căn cứ: Người dùng không bị ảnh hưởng và bài trình duyệt đã bù phần này; chỉ là lưới kiểm thử mỏng ở một tầng.
  file: `tests/them-can-tren-luoi.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 — assertion âm tính một mình: «footprint không đổi» chưa từng được chứng là có đổi khi có ghi**
  Người dùng thấy gì: Bài kiểm tra việc không có gì được ghi khi vai không có quyền chưa chứng minh bộ đếm thật sự tăng khi có ghi. Nếu bộ đếm hỏng, bài vẫn có thể xanh.
  Căn cứ: Người dùng không gặp lỗi gì; chỉ là phép kiểm thiếu đối chứng, rủi ro thấp.
  file: `tests/db/them-can-tren-luoi.db.test.ts`
  severity: low
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 2/14 lỗi rơi vào file không bộ đo nào phủ (tests/db/them-can-anh-theo-tin.db.test.ts, tests/them-can-canh-noi.test.ts) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
