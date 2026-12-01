# Review findings: autonomy-change-skill (round 1)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Records / Intent: the claim that the guard blocks every instruction that writes to governance/ is broader than what the test catches**
  Người dùng thấy gì: Ghi chép nói bài kiểm chặn mọi hướng dẫn ghi vào thư mục quyền hạn, nhưng thực tế chỉ chặn 13 kiểu lệnh. Một hướng dẫn dùng lệnh xoá hay câu văn thường vẫn lọt mà kho vẫn báo xanh.
  Căn cứ: Hậu quả nhẹ vì chỉ là lời ghi chép nói rộng hơn thực tế, không mất dữ liệu, và chủ kho vẫn gộp tay các thay đổi loại này; sửa bằng cách ghi rõ giới hạn là rẻ.
  file: `wiki/log/2026-12-01-02-chore-g-skill-autonomy-change-b-o-tr-l-t.md`
  severity: medium
  Đề xuất: known-limits

- **Records: card-plain AC-3 promises that deletes are caught, but only `git rm` is covered**
  Người dùng thấy gì: Thẻ tóm tắt cho chủ kho hứa bài kiểm bắt cả lệnh xoá, nhưng chỉ lệnh xoá qua git được bắt. Người đọc thẻ có thể tin vào mức bảo vệ rộng hơn thực tế.
  Căn cứ: Chỉ là lệch lời giữa thẻ và thực tế, không gây mất dữ liệu và sửa lại một câu là xong, nên ghi thành hạn chế đã biết.
  file: `_acceptance/autonomy-change-skill/card-plain.json`
  severity: low
  Đề xuất: known-limits

- **CI and agent privileges: the guard reads only *.md files under .claude/, not hooks or other config files**
  Người dùng thấy gì: Bài kiểm chỉ đọc các tệp hướng dẫn dạng văn bản, không đọc các tệp tự chạy như móc hay cấu hình. Một lần nâng cấp sau có thể mang về tệp tự chạy ghi vào thư mục quyền hạn mà kho vẫn xanh.
  Căn cứ: Khả năng xảy ra thấp và các tệp này do công cụ dựng kho mang về, chủ kho gộp tay nên có người nhìn; chỉ cần ghi rõ giới hạn.
  file: `tests/skills-leave-governance.test.ts`
  severity: low
  Đề xuất: known-limits

- **Records: the decision that relies on the .repo-setup.json hash has no wiki/decisions page**
  Người dùng thấy gì: Lý do giữ băm của skill đã gỡ chỉ nằm trong hồ sơ và tài liệu thiết kế, chưa có trang quyết định trong wiki. Người dọn tệp kkê khai sau này có thể vô tình đưa skill trở lại.
  Căn cứ: Không ảnh hưởng người dùng cuối và lý do vẫn tra được trong hồ sơ; thêm một trang ngắn sau cũng không muộn.
  file: `_acceptance/autonomy-change-skill/decisions.jsonl`
  severity: low
  Đề xuất: known-limits

- **Bài kiểm bỏ lọt cp / sed -i / perl -pi ghi vào governance/ khi lệnh nằm trong mã nội dòng giữa câu văn**
  Người dùng thấy gì: Nếu một hướng dẫn viết lệnh sao chép hay sửa tệp trong ngoặc ngược giữa câu văn, bài kiểm có thể không bắt được. Một skill kiểu cũ mang về sau này vẫn có thể qua kiểm tra mà không báo.
  Căn cứ: Đây là hở thật nhưng chỉ xảy ra khi có người mang về một hướng dẫn xấu, không mất dữ liệu ngay, và sửa là đổi nhỏ trong một bài kiểm riêng nên đáng làm thành việc riêng.
  file: `tests/skills-leave-governance.test.ts`
  severity: medium
  Đề xuất: new-contract

- **Shape 5: claims to cover the whole class of writes, but the matrix only lists 13 point cases**
  Người dùng thấy gì: Bài kiểm chỉ chứng minh bắt được 13 kiểu lệnh ghi đã chọn, chưa phải mọi lệnh ghi. Lệnh như xoá thẳng hay tạo liên kết vào thư mục quyền hạn vẫn lọt.
  Căn cứ: Hậu quả nhẹ vì mọi thay đổi vào thư mục này vẫn phải qua chủ kho gộp, và bài kiểm vẫn chặn đúng skill đã gây việc; ghi thành hạn chế đã biết là đủ.
  file: `tests/skills-leave-governance.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 2: the change-set red cases use hand-written fixtures in the reader's format and never go through git diff**
  Người dùng thấy gì: Phép đo kiểm tra danh sách tệp đổi chỉ được thử đỏ bằng dữ liệu viết tay, chưa qua kết quả git thật. Nếu đọc kết quả git bị lỗi thì phép đo này có thể không phát hiện.
  Căn cứ: Chỉ ảnh hưởng độ tin cậy của một thước đo nội bộ dùng một lần, không ảnh hưởng người dùng, và trường hợp xanh đã đi qua đường thật.
  file: `_acceptance/autonomy-change-skill/rang/two-way.mjs`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
