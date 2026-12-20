# Review findings: bo-truong-theo-loai-hinh (round 3)

## Trong hợp đồng

- **A pending unit matched to the catalog loses its kind fields, so stories or lot size count as missing even when the catalog has them** — `src/modules/listings/inventory-read.ts:200` · medium · AC: AC-2
  readInventory builds the unit of a matched pending listing (pending_unit_key set) from `m = matched.get(...)`. It copies only the five original attributes (livingArea, floor, bedroomsTotal, directionFaces, propertySubType). It never spreads the new DT-7 kind fields that readCatalogUnitsByKey now returns: stories, lotSizeArea, finishLevel, lotPosition, stack, the street/road fields and so on. recordsOf (src/app/(app)/inventory-view.ts) then calls kindFieldsOf(unit) on this unit and gets {}. Take a matched pending unit whose catalog unit is LowRise (counts `stories`) or Land (counts `lotSizeArea`). completeness(picked, shownUnit) in listing-record-full.tsx and callHead in the call mode both report that field as missing, and the unit section shows «Chưa có». This happens even when the catalog row has the value. These fields have no input (isEditKey is false), so the person cannot clear the warning, and the count in «Còn thiếu» and the call-mode head is wrong. Catalog units read by UPI do carry the fields (readCatalogUnits → toRead → kindFields), so the same physical unit gets a different completeness depending on whether the listing went through a pending unit. Fix: spread the kind fields of `m` (e.g. `...(m ? kindFieldsOf(m) : {})` or pick them through KIND_COLUMNS) when building the matched pending unit. None of the DT-7 DB tests covers a matched pending unit.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Rule unit-subtype-guess says Stack (Trục), but the code matches by Building (Toà/Dãy)**
  Người dùng thấy gì: Người dùng thấy Loại hình được điền đúng theo dãy như đã hứa. Chỉ có câu mô tả luật trong tài liệu mô hình dùng nhầm tên «trục» thay cho «dãy», nên người đọc tài liệu có thể hiểu sai.
  Căn cứ: Không ảnh hưởng việc người dùng thao tác hay dữ liệu, chỉ lệch chữ trong tài liệu nội bộ, sửa sau rẻ và không mất gì.
  file: `ontology/entities/Unit.yaml`
  severity: medium
  Đề xuất: known-limits

- **readUnitsAround reads every catalog unit of each pending project on every inventory load, with no limit**
  Người dùng thấy gì: Với dự án có rất nhiều căn trong danh mục, mỗi lần mở Bảng hàng hay tìm căn có thể chậm hơn. Kết quả hiện ra vẫn đúng.
  Căn cứ: Chỉ làm chậm khi dự án rất lớn, không mất hay lộ dữ liệu, người dùng chỉ cần chờ; sửa sau vẫn rẻ nếu thấy chậm thật.
  file: `src/modules/catalog/read-units.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): vế E1 (d) «propertyType khớp Loại hình» chỉ đọc lại giá trị bài tự ghi vào fixture**
  Người dùng thấy gì: Một phép kiểm tự động chưa thật sự chứng minh loại hàng ngầm định khớp với Loại hình. Người dùng không thấy gì khác, nhưng lỗi ở chỗ này có thể lọt qua mà không báo đỏ.
  Căn cứ: Không làm hỏng điều người dùng thấy hôm nay, chỉ giảm độ tin cậy của phép kiểm; có thể bổ sung sau mà không ảnh hưởng ai.
  file: `tests/bo-truong-theo-loai-hinh-man.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (assert «chuỗi có mặt» thay cho quan hệ): vế E1 (b) «mã căn đúng một lần, ở đầu hồ sơ «toà · mã căn»» chỉ đếm chuỗi con trong title**
  Người dùng thấy gì: Đầu hồ sơ hiện mã căn trước tên toà, ngược với cách viết trong mô tả. Phép kiểm không bắt được sự lệch thứ tự này, nên người dùng có thể thấy thứ tự khác với mô tả.
  Căn cứ: Chỉ là thứ tự hai mẩu chữ ở đầu hồ sơ, không mất dữ liệu và không gây hiểu nhầm nặng; chỉnh sau rất rẻ.
  file: `tests/bo-truong-theo-loai-hinh-man.test.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm tính đứng một mình, không ghim thông điệp): ca từ chối trường lần chào chưa giữ được (Hỏi-5 a) chỉ assert status 400**
  Người dùng thấy gì: Một phép kiểm chỉ xác nhận hệ thống từ chối trường chưa lưu được, không nói rõ từ chối vì lý do gì. Người dùng thao tác bình thường không bị ảnh hưởng.
  Căn cứ: Hành vi từ chối vẫn đúng, chỉ phép kiểm hơi lỏng; chi phí siết lại vượt xa hậu quả nên ghi vết và chấp nhận.
  file: `src/modules/listings/add-listing-attributes.test.ts`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 5 (tuyên quét lớp nhưng danh sách chạy chỉ là tập chọn tay): E12 khai bài cũ trong paths mà rang/chay.sh không chạy**
  Người dùng thấy gì: Một vài bài kiểm cũ về thêm căn có thể không được chạy khi nghiệm thu, nên nếu chúng hỏng thì người dùng có thể gặp lỗi ở các đường thêm căn cũ mà vòng nghiệm thu không báo.
  Căn cứ: Chưa có bằng chứng bài nào đỏ nên nguy cơ chỉ là bỏ sót; nếu sót thì lỗi sẽ lộ khi chạy đủ bộ kiểm và sửa sau không mất dữ liệu.
  file: `_acceptance/bo-truong-theo-loai-hinh/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 2/7 lỗi rơi vào file không bộ đo nào phủ (ontology/entities/Unit.yaml, _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
