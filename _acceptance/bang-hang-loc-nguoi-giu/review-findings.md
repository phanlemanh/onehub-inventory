## Trong hợp đồng

- **Một lần đọc lại trang bị lỗi thì lọc người giữ bị xoá khỏi địa chỉ; tải lại trang là mất lọc, không báo gì** — `src/modules/listings/ui/filter-address.ts:48` · medium · AC: AC-4
  entriesOf chỉ ghi mã có trong column.valueLabels. Khi một lần router.refresh() đọc lỗi (source.kind === "unreadable"), page.tsx truyền keeperLabels([]), nên nhãn chỉ còn `nobody`. `columns` đổi làm `write` trong use-filter-address.ts đổi theo, effect chạy lại và ghi địa chỉ không còn mã người giữ, dù view.filters của lưới vẫn giữ lọc ấy.  Đã tái hiện bằng bài jsdom đặt ngoài cây, render InventoryGrid thật: - Chọn «[Tên] P»: địa chỉ là `?filter=Listing.listAgentKey:<P>`. - rerender với readFailed=true, rows=[]: địa chỉ thành rỗng. - Đọc lại được trong cùng phiên: địa chỉ có lại lọc.  Nếu người dùng tải lại bằng trình duyệt ngay ở màn lỗi, hoặc chép địa chỉ lúc đó, lọc mất hẳn. Dải lọc cũng không nói gì, vì không còn `filter=` nào để đếm là không áp được. Điều này trái AC-4 (tải lại thì lọc bật lại y như trước).  Bản sửa `unread`/`judged` ở inventory-grid.tsx:316-329 chỉ lo trường hợp lần đọc ĐẦU bị lỗi: `unread` khởi tạo từ readFailed lúc mount và không bật lại khi lần đọc sau lỗi. Ca doc-loi-roi-doc-lai cũng chỉ đo trường hợp đầu, không nhìn địa chỉ. Hướng sửa: không ghi địa chỉ khi readFailed.
- **Người đang được lọc mất căn cuối cùng: bảng trống với chip «Đầu chủ: —», còn địa chỉ tự bỏ lọc** — `src/modules/listings/ui/inventory-grid.tsx:318` · low · AC: AC-4
  Mã không còn nhãn chỉ được xét lúc mở trang, hoặc ở lần đọc được đầu tiên sau lỗi. Khi lọc theo Q đang bật mà căn duy nhất của Q được đổi sang P (hàng 18d) rồi trang đọc lại, columnFilters vẫn giữ mã Q trong khi valueLabels không còn Q.  Đã tái hiện trên InventoryGrid thật: lưới còn 0 dòng, dải lọc ghi «Đầu chủ: —», địa chỉ rỗng. Lưới và địa chỉ lệch nhau: người xem thấy bảng trống với một lọc không rõ là ai, tải lại thì thấy mọi căn và không có chip «không áp được».  Sổ quyết định dòng 9 đã nhận dấu «—» cho người không còn trong danh sách. Phần chưa được nói tới là địa chỉ bị bỏ lọc trong khi lưới vẫn lọc. Ca sau-khi-nhan chỉ đo lọc «Chưa ai giữ», giá trị này luôn có nhãn, nên không chạm trường hợp trên.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Hình dạng 4 (đối chứng không phân biệt được): bản đỏ «thẻ của vòng 1» của E6 đo khi lọc «Chưa ai giữ» còn bật, nên đạt kể cả khi không nới thẻ**
  Người dùng thấy gì: Bài kiểm kích thước thẻ căn trên điện thoại có thể báo xanh dù thẻ không còn gọn như dự định. Người dùng chưa thấy lỗi nào, nhưng nếu sau này thẻ cao lên thì bài kiểm có thể không phát hiện.
  Căn cứ: Không ảnh hưởng người dùng ngay lúc này và không mất dữ liệu; chỉ làm giảm độ tin cậy của một phép kiểm, và sửa sau không tốn kém.
  file: `tests/e2e/bang-hang-loc-nguoi-giu.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **E11 khai sai tệp trong paths: lệnh chạy .test.ts nhưng paths ghi .test.tsx, thiếu cả bảng gốc và bộ quan sát (r1 · tệp đã đổi)**
  Người dùng thấy gì: Sau này nếu có người sửa phần kiểm tra các lưới khác, kết quả xanh cũ vẫn bị coi là còn đúng. Người dùng không thấy gì khác ngay hôm nay.
  Căn cứ: Chỉ ảnh hưởng độ tin cậy của lần chấm sau, không đổi gì người dùng thấy, sửa sau rẻ.
  file: `_acceptance/bang-hang-loc-nguoi-giu/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **Đổi hành vi Bảng hàng nhưng không có mục wiki/log (r1)**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng. Chỉ là lịch sử thay đổi của hàng này chưa được ghi lại cho người làm sau.
  Căn cứ: Không mất dữ liệu, không ảnh hưởng người dùng, bổ sung mục ghi sổ bất cứ lúc nào.
  file: `src/modules/listings/ui/inventory-rows.ts`
  severity: medium
  Đề xuất: known-limits

- **Tên người xem mẫu bị chép lại thay vì dùng SAMPLE_VIEWER đã có (r1 · tệp đã đổi)**
  Người dùng thấy gì: Chỉ ở bảng mẫu: nếu sau này đổi tên một bên, cùng một người mẫu có thể hiện hai tên ở hai màn.
  Căn cứ: Chỉ là dữ liệu mẫu, không chạm dữ liệu thật, hậu quả rất nhẹ.
  file: `src/modules/listings/sample.ts`
  severity: low
  Đề xuất: wont-fix

- **Chú thích ghi sai chỗ đứng của cột người giữ (r1 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng không thấy gì; chỉ có một dòng chú thích nội bộ nói sai vị trí cột.
  Căn cứ: Chữ chú thích, không đổi hành vi, sửa lúc nào cũng được.
  file: `tests/loc-loi-thuong.test.ts`
  severity: low
  Đề xuất: wont-fix

- **Xung đột khi ghi ô không cập nhật ô người giữ: hàng hiện giá và trạng thái mới nhưng người giữ cũ, và vẫn nằm trong lọc «Chưa ai giữ» (r1)**
  Người dùng thấy gì: Khi hai người cùng đụng một căn, bảng có thể vẫn ghi «Chưa ai giữ» cho căn vừa có người nhận, cho tới khi tải lại trang.
  Căn cứ: Hậu quả nhẹ và chỉ gặp khi hai người sửa cùng lúc; tải lại trang là hết, không mất dữ liệu.
  file: `src/modules/listings/ui/use-listing-cell-edit.tsx`
  severity: medium
  Đề xuất: known-limits

- **`paths` của E6 không gồm tệp mà E6 thật sự chấm, nên sửa ô lọc không làm bằng chứng E6 hoá cũ (r1 · tệp đã đổi)**
  Người dùng thấy gì: Sau này nếu ô lọc lại bị cắt chữ, kết quả xanh cũ có thể che mất lỗi đó.
  Căn cứ: Chỉ làm yếu việc phát hiện lỗi về sau, người dùng hôm nay không thấy khác, sửa rẻ.
  file: `_acceptance/bang-hang-loc-nguoi-giu/evals.yaml`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
