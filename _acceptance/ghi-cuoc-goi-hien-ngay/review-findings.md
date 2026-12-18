# Review findings: ghi-cuoc-goi-hien-ngay (round 1)

## Trong hợp đồng

Không có finding nào map được vào AC.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **E4 checks each cell's pinned sentence against the whole test's error text, so a cell that is red for the wrong reason still passes**
  Người dùng thấy gì: Phép đo kiểm tra việc bài kiểm đỏ đúng lý do có thể báo đạt dù một ô đỏ vì lý do khác. Người dùng không thấy gì khác đi: nút gọi vẫn hoạt động như đã kiểm.
  Căn cứ: Chỉ làm công cụ kiểm yếu hơn lời hứa, không ảnh hưởng dữ liệu hay màn hình người dùng, và có thể siết lại sau mà không mất gì.
  file: `_acceptance/ghi-cuoc-goi-hien-ngay/rang/hai-chieu.mjs`
  severity: medium
  Đề xuất: known-limits

- **Unused import `asLastSaved` in the new unit test adds an ESLint warning**
  Người dùng thấy gì: Một dòng nhập thừa trong bài kiểm sinh thêm một cảnh báo định dạng. Người dùng không bị ảnh hưởng.
  Căn cứ: Chỉ là cảnh báo nhẹ, không chặn kiểm tra, không đụng người dùng, dọn lúc nào cũng được.
  file: `tests/ghi-cuoc-goi-hien-ngay.test.tsx`
  severity: low
  Đề xuất: wont-fix

- **The two-way measure checks the pinned sentence against the whole test's errors, not the cell's own, so a cell can pass the pin by borrowing a neighbour's message**
  Người dùng thấy gì: Phép đo có thể cho một ô đạt nhờ thông báo lỗi của ô bên cạnh. Hành vi nút gọi với người dùng không đổi.
  Căn cứ: Chỉ làm công cụ kiểm lỏng hơn lời ghi, không mất dữ liệu hay lộ gì, và sửa sau không tốn kém đến người dùng.
  file: `_acceptance/ghi-cuoc-goi-hien-ngay/rang/hai-chieu.mjs`
  severity: medium
  Đề xuất: known-limits

- **E4 can pass with zero browser cells: exit codes and top-level report errors are ignored, and cell counts are never checked against the matrix**
  Người dùng thấy gì: Phép đo có thể báo đạt dù không ô trình duyệt nào chạy nếu bài kiểm hỏng khi nạp. Người dùng không thấy ngay, nhưng lưới kiểm có thể rỗng mà không ai biết.
  Căn cứ: Rủi ro nằm ở công cụ kiểm chứ không ở sản phẩm; lỗi nạp bài kiểm thường lộ ra ở các lượt chạy khác, nên chấp nhận ghi lại và siết sau.
  file: `_acceptance/ghi-cuoc-goi-hien-ngay/rang/hai-chieu.mjs`
  severity: medium
  Đề xuất: known-limits

- **Pair 2 can never fail: with red:null a cell that stays green after reverting the code is not reported**
  Người dùng thấy gì: Một phép đo chỉ dùng khi hàng có sửa mã hiện không thể báo lỗi. Nhánh này không sửa mã nên người dùng không bị ảnh hưởng.
  Căn cứ: Đang nằm im, chỉ có hại nếu sau này sửa mã, và khi đó sửa phép đo khá rẻ.
  file: `_acceptance/ghi-cuoc-goi-hien-ngay/rang/hai-chieu.mjs`
  severity: low
  Đề xuất: known-limits

- **Shape 3 (string presence instead of the cell-to-message relation): the pinned-sentence check in hai-chieu searches the whole test's error text, so a cell can pass on another cell's sentence**
  Người dùng thấy gì: Phép đo đối chiếu câu thông báo theo cả bài kiểm chứ không theo từng ô, nên có thể báo đạt khi một ô sai lý do. Người dùng không thấy khác biệt.
  Căn cứ: Chỉ làm công cụ kiểm lỏng hơn, không mất dữ liệu, và là một lỗi gốc đã nêu ở các mục cùng loại.
  file: `_acceptance/ghi-cuoc-goi-hien-ngay/rang/hai-chieu.mjs`
  severity: medium
  Đề xuất: known-limits

- **Shape 5 (claims a full matrix but nothing counts cells against the matrix written in advance): E4 and E1/E2/E3 never check the 8/4/8/2/4 cell counts**
  Người dùng thấy gì: Không có bước nào đếm đủ số ô kiểm so với bảng đã hứa, nên một nhóm ô biến mất vẫn có thể báo đạt. Người dùng không thấy ngay.
  Căn cứ: Rủi ro nằm ở độ tin của lưới kiểm chứ không ở sản phẩm hiện tại; ghi lại để siết ở lượt sau.
  file: `_acceptance/ghi-cuoc-goi-hien-ngay/rang/hai-chieu.mjs`
  severity: medium
  Đề xuất: known-limits

- **Shape 4 (negative-only, no positive requirement): pair 2 in judge() can never fail on what it is meant to measure**
  Người dùng thấy gì: Một phép đo chỉ có tác dụng khi sửa mã nhưng không thể báo lỗi. Hiện không ảnh hưởng người dùng.
  Căn cứ: Đang nằm im và chỉ phát sinh nếu hàng này sau đó đổi mã; sửa sau không tốn kém.
  file: `_acceptance/ghi-cuoc-goi-hien-ngay/rang/hai-chieu.mjs`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
