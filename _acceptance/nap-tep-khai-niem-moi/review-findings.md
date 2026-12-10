# Review findings: nap-tep-khai-niem-moi (round 1)

## Trong hợp đồng

(không có)

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **FIELD_CLASS classes the four new source fields as 'value', but SOURCE_OF does not list them, so they will not travel with their attribute in the history**
  Người dùng thấy gì: Chưa có chỗ nào ghi bốn trường nguồn mới, nên người dùng chưa thấy gì sai. Khi lần nạp sau bắt đầu ghi chúng, lịch sử đổi thông tin có thể hiện hai dòng cho một lần đổi và một dòng mang nhãn chung chung.
  Căn cứ: Chưa ảnh hưởng ai vì chưa có dữ liệu ghi vào, và hàng ghi dữ liệu sẽ phải xử lý khi làm; sửa lúc đó rẻ, không mất dữ liệu.
  file: `src/modules/listings/events.ts`
  severity: medium
  Đề xuất: known-limits

- **The hand-written AttributeSource still says Typed|File after the ontology added Supplemented, and casts hide the gap**
  Người dùng thấy gì: Mô hình nghiệp vụ đã cho phép nguồn «bổ sung» nhưng phần code và cơ sở dữ liệu hiện tại vẫn chỉ nhận gõ tay hoặc từ tệp. Nếu sau này ghi giá trị này mà chưa mở rộng, lần ghi sẽ bị từ chối.
  Căn cứ: Chưa có tính năng nào ghi giá trị này nên người dùng chưa gặp; lỗi sẽ hiện rõ khi ghi chứ không âm thầm mất dữ liệu, và hàng nạp tệp sau sẽ sửa.
  file: `src/modules/listings/unit-attributes.ts`
  severity: medium
  Đề xuất: known-limits

- **The same change applies 'the model says only what the table holds' to ImportRun but not to Listing and Unit**
  Người dùng thấy gì: Mô hình nghiệp vụ mô tả một số thuộc tính thấp tầng mà bảng dữ liệu chưa có cột. Người dùng không thấy gì cho đến khi các hàng sau thêm cột.
  Căn cứ: Chỉ là chênh lệch tài liệu so với bảng, không ảnh hưởng người dùng hay dữ liệu, và đã được ghi nhận là việc của hàng sau.
  file: `ontology/entities/Listing.yaml`
  severity: low
  Đề xuất: known-limits

- **The rule low-rise-type-sub-type adds a 'pairs:' key that no tool reads and has no implemented_in**
  Người dùng thấy gì: Quy tắc ghép loại hình thấp tầng với loại bất động sản mới chỉ là dữ liệu mô tả, chưa có máy nào kiểm. Người dùng chưa bị ảnh hưởng.
  Căn cứ: Không ảnh hưởng người dùng lúc này; rủi ro chỉ là sau này có hai bản quy tắc lệch nhau, và hàng thấp tầng sẽ xử lý khi dùng.
  file: `ontology/entities/Unit.yaml`
  severity: low
  Đề xuất: known-limits

- **Shape 3: the day measure only checks that the word 'dãy' appears in the Building glossary row, but the promise is that Building's definition says it**
  Người dùng thấy gì: Phép kiểm tự động có thể báo xanh dù định nghĩa «toà» không còn nhắc dãy của thấp tầng, miễn là chữ đó nằm ở ô khác cùng dòng. Người dùng cuối không bị ảnh hưởng, chỉ là phép kiểm lỏng hơn lời hứa.
  Căn cứ: Đây là công cụ kiểm, không phải sản phẩm; định nghĩa hiện tại đúng, và nếu sau này bị sửa sai thì người đọc duyệt vẫn thấy; sửa rẻ nhưng không gấp.
  file: `_acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs`
  severity: medium
  Đề xuất: known-limits

- **Shape 5: khong-cham counts the added events.ts lines but never asserts all 10 keys are there**
  Người dùng thấy gì: Phép kiểm có thể vẫn xanh khi chỉ có chín trên mười dòng được thêm, vì nó chỉ in số đếm chứ không đòi đủ. Người dùng cuối không thấy gì.
  Căn cứ: Chỉ làm phép kiểm lỏng; thiếu dòng sẽ làm kiểm kiểu của dự án đỏ nên vẫn bị chặn ở chỗ khác, sửa rẻ khi có dịp.
  file: `_acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs`
  severity: low
  Đề xuất: known-limits

- **Shape 5: nhan-giu claims 'only alt was added' but checks a hand-picked list of 5 keys, not every key of the old entry**
  Người dùng thấy gì: Phép kiểm chỉ so năm thông tin của nhãn cũ, nên đổi một thông tin phụ khác của nhãn cũ có thể không bị phát hiện. Người dùng khó gặp vì chữ hiển thị chính vẫn được giữ.
  Căn cứ: Hợp đồng chỉ nêu năm thông tin phải giữ, và chúng được kiểm; phần phụ nếu lệch thì ít hậu quả và dễ sửa lại.
  file: `_acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs`
  severity: low
  Đề xuất: known-limits

- **Shape 5: 'no separate row entity' is checked against one file name only**
  Người dùng thấy gì: Phép kiểm chỉ tìm đúng một tên tệp cho «dãy riêng», nên nếu ai đó thêm thực thể dãy với tên khác thì không bị bắt. Hiện chưa có thực thể nào như vậy.
  Căn cứ: Chưa có vi phạm thật, chỉ là phép kiểm hẹp; nếu có thực thể thừa thì lộ ra khi duyệt và gỡ được dễ dàng.
  file: `_acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs`
  severity: low
  Đề xuất: known-limits

- **Shape 4: the kieu-sinh break case pins a message prefix, not the broken element**
  Người dùng thấy gì: Ca thử phá của phép kiểm kiểu sinh ra chỉ khớp phần đầu thông báo, nên không chứng minh bắt đúng kiểu bị phá. Người dùng cuối không bị ảnh hưởng.
  Căn cứ: Chỉ là độ chặt của phép thử nội bộ, không liên quan đến dữ liệu hay màn hình; chi phí sửa lớn hơn lợi ích rất nhiều.
  file: `_acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs`
  severity: low
  Đề xuất: wont-fix

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
