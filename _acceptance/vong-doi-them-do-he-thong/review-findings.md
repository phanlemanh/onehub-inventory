# Review findings: vong-doi-them-do-he-thong

## Trong hợp đồng

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **A malformed or empty vong_doi block on an entity no screen lists is skipped without any error**
  Người dùng thấy gì: Nếu sau này có người khai khối vòng đời bị trống hoặc thụt sai cho một thực thể không màn nào hiển thị, bài kiểm vẫn xanh và không báo gì. Lỗi khai báo đó sẽ nằm im cho đến khi có người tình cờ phát hiện.
  Căn cứ: Chỉ xảy ra khi có người khai sai trong tương lai, không ảnh hưởng người dùng cuối hay dữ liệu; hiện chưa có thực thể nào như vậy và thực thể duy nhất đang khai đã được bài khác ghim lại.
  file: `tools/coverage_matrix/lifecycle.py`
  severity: low
  Đề xuất: known-limits

- **Contract and owner card say the fee-schedule wiki page is out of scope, but this change edits it**
  Người dùng thấy gì: Thẻ chủ kho đã ký nói sẽ không đụng trang tài liệu về thuế phí, nhưng thay đổi lại có thêm một đoạn vào trang đó. Người đọc thẻ sẽ hiểu sai phạm vi thực tế đã giao.
  Căn cứ: Chỉ là một đoạn tài liệu nhỏ, không đổi hành vi sản phẩm và không mất dữ liệu; sai lệch nằm ở hồ sơ ghi phạm vi, sửa lại chỉ cần chỉnh một dòng chữ.
  file: `_acceptance/vong-doi-them-do-he-thong/contract.md`
  severity: low
  Đề xuất: known-limits

- **Shape 3: the test checks that the report line is present, but the eval promises where it sits (directly under the group heading)**
  Người dùng thấy gì: Bài kiểm chỉ xác nhận dòng báo cáo có xuất hiện, không xác nhận nó nằm ngay dưới tiêu đề nhóm. Nếu thứ tự báo cáo đổi, dòng có thể lạc sang nhóm khác mà bài vẫn xanh.
  Căn cứ: Hiện báo cáo vẫn in đúng chỗ và người dùng không bị ảnh hưởng; nếu lệch thì chỉ khiến báo cáo khó đọc hơn, không mất dữ liệu, và vòng rà trước đã chấp nhận.
  file: `tests/vong-doi-thao-tac.test.ts`
  severity: low
  Đề xuất: wont-fix

- **Shape 5: per-key cases are a hand-written list and do not cover every key outside {luu_cua, ly_do}**
  Người dùng thấy gì: Bài kiểm không có ca riêng cho một khoá phụ nằm ngoài danh sách đã hứa, nên nếu công cụ bỏ qua khoá đó thì bài vẫn xanh. Khoá mới thêm sau này cũng không tự có ca kiểm.
  Căn cứ: Khe hở nhỏ, chỉ ở phần công cụ kiểm nội bộ, không chạm người dùng hay dữ liệu; các khoá đã hứa trong hợp đồng đều có ca kiểm, và ca khoá kèm duyet vẫn đỏ qua khoá khác.
  file: `tests/vong-doi-thao-tac.test.ts`
  severity: low
  Đề xuất: known-limits

## Chưa adversarial-verify (refuter chết)

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
