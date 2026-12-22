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

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
