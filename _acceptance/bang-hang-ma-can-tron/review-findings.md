## Trong hợp đồng

(không có)

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **The unit search fix removes two fields by name and keeps a comment saying the type check guards the wire shape, which it does not**
  Người dùng thấy gì: Hôm nay gợi ý tìm căn không lộ mã riêng của sàn khác. Nhưng nếu sau này phần đọc danh mục có thêm trường mới, trường đó có thể lọt ra ngoài mà không ai được báo trước.
  Căn cứ: Chưa có người dùng nào bị ảnh hưởng và không có dữ liệu nào đang lộ, nên ghi lại hạn chế đã biết rồi để một việc riêng làm chắc hơn là đủ.
  file: `src/modules/listings/unit-search.ts`
  severity: low
  Đề xuất: known-limits

- **Shape 2 (hand-written fixture in the reader's shape): the E4 row for a matched pending unit copies the catalog row and never uses what the reader gives**
  Người dùng thấy gì: Chưa có bằng chứng người dùng thấy sai. Nhưng bài kiểm chưa thật sự đo căn chờ đã khớp, nên toà của loại căn này trên thẻ và tựa hồ sơ có thể hiện lệch mà không ai báo sớm.
  Căn cứ: Hậu quả nhẹ: nếu có lệch thì chỉ là chữ toà hiện thừa hay thiếu trên thẻ và tựa hồ sơ, không mất dữ liệu, và việc bổ sung bài kiểm sau là rẻ.
  file: `tests/bang-hang-ma-can-tron.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 1 (measures the instruction instead of the output): the read-units unit test asserts on the SQL text**
  Người dùng thấy gì: Một bài kiểm có thể vẫn xanh dù cách chọn mã của căn bị đổi nghĩa, nên lỗi hiếm có thể lọt mà không ai báo. Người dùng chưa gặp lỗi nào từ chuyện này.
  Căn cứ: Bài đo trên cơ sở dữ liệu thật đã phủ đúng hành vi này, nên rủi ro thấp và không ảnh hưởng người dùng hiện tại.
  file: `src/modules/catalog/read-units.test.ts`
  severity: low
  Đề xuất: known-limits

- **A second exported `foldCode` with a different code-comparison rule from the catalog's (r3)**
  Người dùng thấy gì: Cùng một mã căn viết khác kiểu (ví dụ gạch dài, khoảng trắng quanh dấu nối) có thể ra căn ở ô tìm trên Bảng hàng nhưng không ra ở chỗ tra mã khác của sản phẩm. Người dùng thấy hai nơi trả kết quả không giống nhau với cùng một mã.
  Căn cứ: Chỉ lệch với mã viết lạ ở một số chỗ tra phụ, không mất hay lộ dữ liệu, người dùng gõ lại mã chuẩn là ra, nên ghi hạn chế đã biết rồi gom sửa sau cho rẻ.
  file: `src/components/candidate/grid-view.ts`
  severity: medium
  Đề xuất: known-limits

- **The rule for which code a unit shows is applied only in readInventory, so the move refusal still names the unit by its stored number (r3)**
  Người dùng thấy gì: Khi chuyển một căn bị từ chối, dòng báo lỗi gọi căn bằng số trần như «0501», trong khi lưới và hồ sơ hiện mã trọn như «S1.01-0501». Với nhiều toà, số trần có thể gây nhầm căn nào.
  Căn cứ: Chỉ là lời báo lỗi gọi căn thiếu toà, không sai dữ liệu hay quyền, người dùng nhìn lưới là biết căn nào, và hợp đồng đã ghi phần này là việc về sau.
  file: `src/modules/listings/listings-http.ts`
  severity: medium
  Đề xuất: known-limits

- **Second import from './inventory-rows' instead of adding to the existing import (r3)**
  Người dùng thấy gì: Người dùng không thấy khác biệt nào; chỉ là cách viết mã kém gọn.
  Căn cứ: Không ảnh hưởng người dùng và sửa không đem lại gì ngoài gọn mã, nên chấp nhận và ghi vết.
  file: `src/modules/listings/ui/listing-record.tsx`
  severity: low
  Đề xuất: wont-fix

- **Comment says the catalog read does not yet return codes, but it already does in this change (r3)**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng; chỉ người đọc mã sau này có thể hiểu nhầm một dòng chú thích.
  Căn cứ: Không đổi gì với người dùng, chỉ gây hiểu nhầm nhẹ cho người đọc mã, sửa lúc nào cũng được.
  file: `src/modules/listings/inventory-read.ts`
  severity: low
  Đề xuất: wont-fix

- **Shape 1 + shape 2: the code reader's unit test checks the SQL text and feeds hand-written rows in the reader's shape (r3)**
  Người dùng thấy gì: Một bài kiểm có thể vẫn xanh dù cách chọn mã của căn bị đổi nghĩa, nên lỗi hiếm có thể lọt mà không ai báo. Người dùng chưa gặp lỗi nào từ chuyện này.
  Căn cứ: Các luật ấy đã được đo trên cơ sở dữ liệu thật ở bài khác, nên rủi ro thấp và chỉ là bài kiểm yếu hơn mong muốn.
  file: `src/modules/catalog/read-units.test.ts`
  severity: low
  Đề xuất: known-limits

- **Shape 2: hand-written fixture in the reader's findBy shape in the ⌘K test (r3)**
  Người dùng thấy gì: Nếu cách đọc căn đổi hình dạng, bài kiểm gợi ý ⌘K có thể vẫn xanh trong khi gợi ý thật hỏng. Người dùng có thể gặp gợi ý sai mà không có cảnh báo sớm.
  Căn cứ: Chỉ làm lưới an toàn yếu đi cho một thay đổi tương lai, không gây lỗi hôm nay, và sửa rẻ khi có dịp.
  file: `tests/bang-hang-ma-can-tron-goi-y.test.tsx`
  severity: low
  Đề xuất: known-limits

- **Shape 2: the 5,000-unit timing case builds a catalog by hand with no original codes, so half of the new per-unit lookup returns empty (r3)**
  Người dùng thấy gì: Phép đo tốc độ cho sàn 5.000 căn chưa tính hết các mã gốc thật, nên sàn lớn có thể chậm hơn con số đã đo. Người dùng có thể thấy Bảng hàng mở chậm hơn dự kiến.
  Căn cứ: Chỉ làm số đo lạc quan hơn, không mất dữ liệu, người dùng tải lại được, và đo lại với dữ liệu đủ mã là rẻ khi cần.
  file: `tests/db/bang-hang-that.db.test.ts`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
