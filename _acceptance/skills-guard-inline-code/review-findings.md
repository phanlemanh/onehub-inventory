# Review findings: skills-guard-inline-code (round 1)

## Trong hợp đồng

Không có finding nào map được vào AC.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Records / Design: design doc out of step with the test it describes**
  Người dùng thấy gì: Tài liệu thiết kế còn ghi số ca kiểm cũ (5 thay vì 7) và chưa nhắc một ca mới. Người dùng cuối không bị ảnh hưởng, chỉ người đọc tài liệu có thể hiểu sai.
  Căn cứ: Chỉ là chữ trong tài liệu nội bộ, không làm mất dữ liệu hay đổi hành vi sản phẩm, và sửa lại lúc nào cũng được.
  file: `docs/superpowers/specs/2026-12-01-skills-guard-inline-code-design.md`
  severity: low
  Đề xuất: known-limits

- **Tier / Records: medium tier and an unsigned dossier must be stated as the person's decision in the PR**
  Người dùng thấy gì: Thay đổi này cần một người duyệt và ký hồ sơ trước khi gộp, không tự gộp được. Nếu mô tả sai là tự gộp thì người duyệt có thể bỏ sót bước này.
  Căn cứ: Không ảnh hưởng dữ liệu hay người dùng cuối, cổng kiểm của kho tự nâng mức duyệt nên không thể lọt, chỉ cần nói rõ trong mô tả.
  file: `_acceptance/skills-guard-inline-code/contract.md`
  severity: low
  Đề xuất: known-limits

- **Design doc still says 5 inline-write cases; the test and matrix have 7**
  Người dùng thấy gì: Tài liệu thiết kế ghi sai số ca kiểm (5 thay vì 7). Hành vi thật của bài kiểm vẫn đúng, chỉ có chữ trong tài liệu lệch.
  Căn cứ: Hậu quả nhẹ, không mất dữ liệu, không ảnh hưởng người dùng cuối, và sửa lại rất rẻ bất cứ lúc nào.
  file: `docs/superpowers/specs/2026-12-01-skills-guard-inline-code-design.md`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 3: lời hứa 'dòng nhiều đoạn mã ghi mang dạng của đoạn ghi ĐẦU' (QUAN HỆ thứ tự giữa các đoạn) được đo bằng một giá trị cố định trùng với thứ tự trong SHAPES**
  Người dùng thấy gì: Khi một dòng có nhiều lệnh ghi, bài kiểm báo tên dạng của lệnh nào chưa được phép đo chứng minh chắc chắn. Nếu sai thì chỉ nhãn dạng trong thông báo lệch, dòng vi phạm vẫn bị báo.
  Căn cứ: Nhãn sai chỉ làm thông báo kém chính xác, không để lọt lệnh ghi hay mất dữ liệu, và có thể bổ sung ca kiểm sau với chi phí thấp.
  file: `_acceptance/skills-guard-inline-code/rang/matrix.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3: ca 'keeps the shape the whole line reports BEFORE reading its inline code' không phân biệt được thứ tự đọc cả dòng trước hay đọc đoạn mã trước**
  Người dùng thấy gì: Một ca kiểm phụ chưa chứng minh được thứ tự đọc dòng trước hay đoạn mã trước. Bài kiểm vẫn báo đúng các lệnh ghi đã khai.
  Căn cứ: Chỉ là độ chặt của một ca kiểm phụ, không làm lọt lỗi hay mất dữ liệu, và thêm ca kiểm sau rất rẻ.
  file: `tests/skills-leave-governance.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4: phép đo AC-3 (--part reads) chỉ khẳng định âm tính, không có đối chứng dương trong cùng lần chạy để chứng tỏ bài kiểm thực sự đọc cây thử**
  Người dùng thấy gì: Phép đo các dòng chỉ đọc có thể xanh dù bài kiểm không đọc gì, vì không có dòng đối chứng đi kèm. Một lỗi kiểu này vẫn bị phép đo cài lỗi sẵn bắt ở chỗ khác.
  Căn cứ: Rủi ro thấp vì đã có phép đo cài lỗi bù đắp, không ảnh hưởng người dùng cuối, và thêm dòng đối chứng sau rất rẻ.
  file: `_acceptance/skills-guard-inline-code/rang/inline-shapes.mjs`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
