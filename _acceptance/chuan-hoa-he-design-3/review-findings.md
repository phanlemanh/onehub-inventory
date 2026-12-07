# Review findings: chuan-hoa-he-design-3 (round 2)

## Trong hợp đồng

Không có finding nào map được vào AC.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Price note in the filter words hard-codes the Listing label and uses its banned word «tin»**
  Người dùng thấy gì: Khi một vùng có cả hàng bán và hàng thuê, ghi chú giá hiện chữ «tin thuê», là từ nhãn chuẩn của sản phẩm tránh dùng. Người dùng vẫn hiểu đúng đơn vị, chỉ là chữ chưa thống nhất với nhãn chung.
  Căn cứ: Nhẹ: chỉ lệch một từ trong ghi chú, không sai số liệu và không mất dữ liệu; hợp đồng đã ghi đúng chữ này, sửa là việc đổi lời rồi cập nhật cả hợp đồng.
  file: `src/components/candidate/grid-copy.ts`
  severity: medium
  Đề xuất: known-limits

- **Status filter rule is split and its field constant copied across the listings module**
  Người dùng thấy gì: Người dùng không thấy khác biệt nào hôm nay. Nếu sau này đổi tên tham số trạng thái mà quên một chỗ, bộ lọc trạng thái trong đường dẫn có thể lệch.
  Căn cứ: Rất nhẹ với người dùng vì chưa có lỗi nào xảy ra; chỉ là rủi ro bảo trì về sau, sửa bây giờ tốn công hơn lợi ích.
  file: `src/modules/listings/ui/filter-address.ts`
  severity: low
  Đề xuất: wont-fix

- **The shared grid's «Xoá tất cả» rule guesses what a picked place is, apart from geo-tree**
  Người dùng thấy gì: Trên một màn khác hoặc với một dữ liệu lạ, «Xoá tất cả» có thể giữ lại một bộ lọc mà người dùng tưởng đã xoá. Với Bảng hàng hôm nay thì hoạt động đúng.
  Căn cứ: Nhẹ vì hiện chưa có màn nào gặp tình huống này, không mất dữ liệu, và người dùng tự bỏ được bộ lọc còn sót bằng chip của nó.
  file: `src/components/candidate/grid-view.ts`
  severity: low
  Đề xuất: known-limits

- **The «N bộ lọc trong đường dẫn không áp được» note outlives a reopen that drops the address filters**
  Người dùng thấy gì: Sau khi mở đường dẫn có bộ lọc không áp được rồi bấm lại mục đang sáng ở cột thứ hai, dải vẫn báo «1 bộ lọc trong đường dẫn không áp được» dù địa chỉ đã sạch. Người dùng bấm bỏ chip hoặc tải lại là hết.
  Căn cứ: Nhẹ: chỉ là một dòng báo cũ còn sót, không sai dòng hiển thị, không mất dữ liệu, người dùng tự bỏ được và gặp hiếm.
  file: `src/modules/listings/ui/inventory-grid.tsx`
  severity: low
  Đề xuất: known-limits

- **Shape 5 (claims to sweep a whole class but has point cases only): one cell of the 6-class x 3-column address matrix is a constant, not a measurement**
  Người dùng thấy gì: Một ô trong bảng đo đường dẫn là giá trị ghi sẵn nên không bắt được lỗi nếu trạng thái lạ bắt đầu bị đếm vào chip. Người dùng chưa gặp gì, chỉ là lưới an toàn mỏng hơn ở một chỗ.
  Căn cứ: Nhẹ với người dùng vì sản phẩm hiện đúng; chỉ làm giảm khả năng bắt lỗi tương lai ở một ô trong mười tám.
  file: `tests/loc-loi-thuong.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 2 (hand-written fixture shaped for the reader, no round trip from the writer): the phone list DOM and the break's selector are copied by hand**
  Người dùng thấy gì: Bài đo danh sách điện thoại dùng bản vẽ tay nên nếu cấu trúc thật đổi, bài vẫn xanh trong khi chip hoặc thẻ trên điện thoại có thể lệch. Hôm nay người dùng không bị ảnh hưởng.
  Căn cứ: Nhẹ: không có lỗi hiện hữu, chỉ là một bài đo có thể bỏ sót thay đổi sau này; bài đo đầu cuối trên điện thoại vẫn kiểm tra bản thật.
  file: `tests/filter-strip.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Shape 5 (claims to sweep a whole class but has point cases only): the case counter counts loop passes, so it can never differ from the table, and it counts a row that was skipped**
  Người dùng thấy gì: Bộ đếm trong bài đo luôn bằng chính bảng nên không báo được khi một dòng thôi được đo. Người dùng không thấy gì khác, chỉ là một lớp kiểm tra thừa không có tác dụng.
  Căn cứ: Rất nhẹ vì đã có phép đối chiếu số khoá với bảng làm lưới chính; sửa không đem lại bảo vệ đáng kể cho người dùng.
  file: `tests/loc-loi-thuong.test.ts`
  severity: low
  Đề xuất: wont-fix

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
