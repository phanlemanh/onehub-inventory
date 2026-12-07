# Review findings: chuan-hoa-he-design-3 (round 3)

## Trong hợp đồng

(không có)

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **`filter=` nhận cột Trạng thái mà không kiểm giá trị: bỏ qua luật `status=` của 2a, và cột Trạng thái có hai nguồn**
  Người dùng thấy gì: Ai tự gõ tay một đường dẫn lạ nhắm vào cột Trạng thái thì lưới mở ra trống với chip «Trạng thái: …» kỳ lạ thay vì bỏ qua. Người dùng bình thường không gặp vì đường dẫn do app tự tạo.
  Căn cứ: Chỉ xảy ra khi đường dẫn bị sửa tay, nhẹ, người dùng tự khỏi bằng cách bỏ chip hoặc mở lại trang, không mất dữ liệu.
  file: `src/modules/listings/ui/filter-address.ts`
  severity: medium
  Đề xuất: known-limits

- **Trường của cột Trạng thái được khai lại ở ba chỗ, nên luật «cột Trạng thái nằm ở `status=`» không ở một nơi**
  Người dùng thấy gì: Không ảnh hưởng người dùng hôm nay; chỉ khiến việc đổi cột Trạng thái về sau dễ sót chỗ.
  Căn cứ: Người dùng không thấy gì, sửa sau vẫn rẻ khi thật sự đổi cột này, nên chấp nhận và ghi vết.
  file: `src/modules/listings/ui/use-geo-place.ts`
  severity: low
  Đề xuất: wont-fix

- **The «không áp được» note stays after reopening the lit entry, though the address no longer carries the dropped filter**
  Người dùng thấy gì: Sau khi bấm «Tất cả hàng», dải vẫn có thể còn ghi «1 bộ lọc trong đường dẫn không áp được» dù đường dẫn đã sạch. Người dùng có thể bỏ chip đó bằng tay.
  Căn cứ: Chỉ là thông báo thừa, không sai dòng hay dữ liệu, bỏ được bằng một cú bấm hoặc tải lại.
  file: `src/modules/listings/ui/inventory-grid.tsx`
  severity: medium
  Đề xuất: known-limits

- **A place link keeps the typed project/building `filter=` entries, so a new tab or a press before hydration opens the typed filter instead of the place**
  Người dùng thấy gì: Mở một nơi ở cột thứ hai bằng thẻ mới (hoặc bấm quá sớm) khi đang gõ lọc dự án hay toà có thể ra lưới lọc theo chữ đã gõ chứ không theo nơi vừa chọn.
  Căn cứ: Chỉ gặp ở thao tác hiếm (mở thẻ mới hay bấm trước khi trang sẵn sàng), người dùng thử lại hoặc xoá lọc là xong, không mất dữ liệu.
  file: `src/modules/listings/ui/geo-tree.ts`
  severity: medium
  Đề xuất: known-limits

- **Sign-in redirect keeps only the first `filter=`, so a shared multi-filter link loses its other filters**
  Người dùng thấy gì: Đồng nghiệp chưa đăng nhập mở đường dẫn có nhiều bộ lọc sẽ chỉ còn bộ lọc đầu tiên sau khi đăng nhập, và không được báo là đã mất các bộ lọc kia.
  Căn cứ: Người nhận thấy lưới rộng hơn dự kiến mà không biết vì sao, nhưng mở lại đường dẫn sau khi đăng nhập là có đủ; sửa không đắt nhưng thuộc luồng đăng nhập ngoài hợp đồng này.
  file: `src/app/(app)/inventory/page.tsx`
  severity: medium
  Đề xuất: new-contract

- **Shape 2: hand-written fixture built to suit the reader. The phone list in the test does not match what PhoneList renders**
  Người dùng thấy gì: Một bài kiểm tự động về danh sách điện thoại dựng tay nên có thể vẫn xanh khi giao diện thật đổi; người dùng chưa thấy lỗi nào.
  Căn cứ: Rủi ro nằm ở khả năng bỏ sót lỗi về sau chứ không phải lỗi hiện tại, và các bài e2e vẫn đo trên giao diện thật.
  file: `tests/filter-strip.test.tsx`
  severity: high
  Đề xuất: known-limits

- **Shape 5: claims a 6×3 matrix, but the «counted» cell of «an unknown status=» is a constant and never measured**
  Người dùng thấy gì: Một ô trong bảng kiểm không thật sự đo, nên nếu về sau trạng thái lạ bị đếm nhầm vào chip thì bài kiểm không báo đỏ.
  Căn cứ: Hôm nay hành vi đúng, rủi ro chỉ ở tương lai, và có thể bổ sung phép đo bất cứ lúc nào.
  file: `tests/loc-loi-thuong.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 4: negative assertion alone. «Xoá tất cả» on a saved view checks only that view= and the lit entry are unchanged, never that the clear happened**
  Người dùng thấy gì: Bài kiểm «Xoá tất cả» trên góc nhìn đã lưu không chứng minh là bộ lọc thật sự đã bị xoá, nên một nút không làm gì vẫn qua được.
  Căn cứ: Người dùng chưa gặp lỗi nào; đây chỉ là lỗ hổng trong lưới an toàn kiểm thử, bổ sung sau không đắt.
  file: `tests/e2e-db/loc-loi-thuong.spec.ts`
  severity: medium
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
