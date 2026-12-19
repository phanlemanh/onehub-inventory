# Review findings: bo-truong-theo-loai-hinh (round 4)

## Trong hợp đồng

(không có finding nào map được vào AC)

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **New Unit rule and Unit field/count logic live in listings, not in catalog, the module that owns Unit**
  Người dùng thấy gì: Người dùng không thấy gì khác: màn hình và số liệu vẫn đúng. Chỉ là phần quy tắc về loại hình nằm ở chỗ chưa đúng nơi, sau này sửa sẽ khó tìm hơn.
  Căn cứ: Không ảnh hưởng người dùng, không mất dữ liệu; chỉ làm việc bảo trì về sau khó hơn và có thể dời chỗ lúc nào cũng được.
  file: `src/modules/listings/field-set.ts`
  severity: medium
  Đề xuất: known-limits

- **Subtype guess reads every catalog unit of each project, with no limit, on every inventory read that has a waiting pending unit**
  Người dùng thấy gì: Với dự án rất lớn, mở Bảng hàng có căn chờ khớp có thể chậm hơn. Kết quả vẫn đúng.
  Căn cứ: Chỉ chậm khi dự án có rất nhiều căn, không mất hay lộ dữ liệu, tải lại là xong; chưa thấy ở quy mô hiện tại nên ghi lại và theo dõi.
  file: `src/modules/catalog/read-units.ts`
  severity: low
  Đề xuất: known-limits

- **Add door refuses with 400 «unit-attribute» but has already created and committed a new pending unit**
  Người dùng thấy gì: Khi gõ tay một căn mới kèm giá trị không hợp lệ, màn hình báo lỗi nhưng căn mới vẫn được tạo, không có lần chào đi kèm. Căn đó sau này hiện trong ô tìm căn và gợi ý mã gần giống.
  Căn cứ: Không mất dữ liệu thật, chỉ để lại một căn chờ khớp thừa xuất hiện trong gợi ý; chỉ xảy ra khi gửi giá trị sai, giao diện thông thường hiếm gặp. Sửa không đắt nhưng có thể đi riêng.
  file: `src/modules/listings/add-listing.ts`
  severity: medium
  Đề xuất: known-limits

- **Near-code search can now return the catalog unit twice with the same suggestion key**
  Người dùng thấy gì: Khi gõ mã gần đúng, danh sách gợi ý có thể hiện cùng một căn hai lần. Chọn dòng nào cũng ra đúng căn đó.
  Căn cứ: Chỉ là dòng gợi ý lặp, không mất hay lộ dữ liệu, người dùng chọn một trong hai là xong; xảy ra ở trường hợp hẹp.
  file: `src/modules/listings/unit-search.ts`
  severity: low
  Đề xuất: known-limits

- **Shape 2 (hand-written fixture in the reader's shape): E1 (d) checks propertyType against the test's own TYPE_OF, not against any code output**
  Người dùng thấy gì: Bài kiểm tra chưa thật sự chứng minh phần Loại hình khớp với Loại bất động sản trên dữ liệu thật. Người dùng chưa thấy lỗi nào, nhưng nếu sau này lệch thì bài kiểm tra có thể không báo.
  Căn cứ: Chưa có lỗi nhìn thấy với người dùng, chỉ giảm độ tin của bài đo; có thể bổ sung sau với chi phí nhỏ.
  file: `tests/bo-truong-theo-loai-hinh-man.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Shape 4 (negative assertion alone): E8 checks 'no type on the inventory read' with optional chaining, so a missing unit row also passes**
  Người dùng thấy gì: Bài kiểm tra căn chưa rõ loại hình vẫn xanh kể cả khi căn đó biến mất khỏi tồn kho. Người dùng hiện chưa gặp lỗi gì.
  Căn cứ: Chỉ là lưới an toàn của bài kiểm tra lỏng hơn mong muốn, không ảnh hưởng người dùng hôm nay; sửa rẻ nhưng không gấp.
  file: `tests/db/bo-truong-theo-loai-hinh.db.test.ts`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
