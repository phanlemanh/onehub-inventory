# Review findings: luoi-mot-kieu-dong-cong-cu (round 4)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Merge e4fe838c dropped the '- files: design/decisions.yaml' line from the BH-7 release-note entry (r3)**
  Người dùng thấy gì: Người dùng ứng dụng không thấy gì khác. Chỉ người đọc ghi chú phát hành sẽ không biết mục về dòng công cụ bảng đã đổi sổ quyết định thiết kế.
  Căn cứ: Đây là thiếu sót trong ghi chú nội bộ, không ảnh hưởng màn hình hay dữ liệu, và bổ sung sau rất rẻ.
  file: `design/release-notes.md`
  severity: low
  Đề xuất: known-limits

- **Shape 3 (checks that a count changed when the promise is a relation): unticking a column checks only the column count, not that the header of that column left (r1)**
  Người dùng thấy gì: Khi bỏ tích một cột trong «Hiển thị», bài thử chỉ đếm số cột còn lại chứ không kiểm đúng cột đã chọn có biến mất. Nếu có lỗi ẩn nhầm cột thì bài thử có thể không bắt được.
  Căn cứ: Hậu quả nhẹ: lỗi ẩn nhầm cột rất ít khả năng xảy ra, người dùng thấy ngay và tự tích lại được, không mất dữ liệu.
  file: `tests/e2e-db/luoi-mot-kieu.spec.ts`
  severity: low
  Đề xuất: known-limits

- **Shape 4 (negative assertion alone, with no positive control): the «still has a grouping button» branch of oldButtons is never shown to fire (r1)**
  Người dùng thấy gì: Bài thử chưa chứng minh được rằng nó sẽ báo khi nút «Nhóm theo …» riêng quay lại trên dòng công cụ. Nếu nút ấy lỡ xuất hiện lại, bài thử có thể im lặng.
  Căn cứ: Hậu quả nhẹ: nếu có lỗi chỉ là một nút thừa hiện trên dòng công cụ, người dùng thấy ngay, không mất dữ liệu; thêm đối chứng sau rẻ nhưng chưa cấp bách.
  file: `tests/e2e-db/luoi-mot-kieu.spec.ts`
  severity: low
  Đề xuất: known-limits

Ba mục dưới đây do phiên thợ ghi thêm sau lượt chấm (22/12), không phải lời của lượt chấm; người quyết như các mục trên.

- **The floating record panel covers the page head's main button on Sent, Contacts and Inventory (added by the lane)**
  Người dùng thấy gì: Ở Đã gửi, khi mở hồ sơ một lượt gửi, ngăn hồ sơ nổi che nút «Gửi căn» ở đầu màn; đóng hồ sơ thì nút hiện lại. Liên hệ và Bảng hàng cũng vậy với nút việc chính của mình. Các nút trên dòng công cụ không bị che.
  Căn cứ: Đã như vậy từ trước hàng này và đúng tiêu chí 6 đã duyệt; người dùng tự gỡ được bằng cách đóng hồ sơ, không mất dữ liệu. Đổi thì phải đổi cùng lúc ba màn, nên là một việc riêng.
  file: `src/components/candidate/data-region.tsx`
  severity: low
  Đề xuất: known-limits

- **On a table with two data columns the first column can only be narrowed, and a table hidden down to two columns may leave a gap (added by the lane)**
  Người dùng thấy gì: Ở Mẫu nhập, và ở Nhãn riêng trên màn 1440, cột đầu chỉ kéo hẹp lại được, không kéo rộng thêm. Bảng nhiều cột mà người dùng tự ẩn chỉ còn hai cột thì kéo hẹp có thể để hở một khoảng bên phải.
  Căn cứ: Theo mức giới hạn và luật kéo cột đã duyệt ở hàng kéo giãn cột của Bảng hàng; không mất dữ liệu, bấm «Trả bề rộng cột về mặc định» là về như cũ.
  file: `src/components/candidate/data-region.tsx`
  severity: low
  Đề xuất: known-limits

- **The right edge of the «Về tay» column of Inventory sits 2 px outside the frame at 1440 on Linux Chromium (added by the lane)**
  Người dùng thấy gì: Ở Bảng hàng trên màn 1440, khi không căn nào có toà hay phân khu và mã căn dài khoảng 20 chữ, mép phải cột «Về tay» lòi ra ngoài khung 2 điểm ảnh. Số trong cột vẫn đọc được; cuộn ngang một chút là thấy trọn.
  Căn cứ: Có sẵn trên bản chính trước hàng này (đo 20/12), đo lại 22/12 trên bản này vẫn đúng 2 điểm ảnh; mắt gần như không thấy, không mất dữ liệu, chỉ gặp ở bảng thiếu cả toà lẫn phân khu.
  file: `src/modules/listings/ui/inventory-grid.tsx`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
