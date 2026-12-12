# Review findings: nap-tep-ghep-cot-theo-chuan (round 2)

## Trong hợp đồng

Không có finding nào map được vào AC.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **New column-step text hard-codes concept labels in lowercase («trường riêng», «chủ nhà»), so the label check never sees them**
  Người dùng thấy gì: Vài câu ở bước Ghép cột viết tay các từ «trường riêng» và «chủ nhà». Nếu sau này chủ kho đổi tên hai khái niệm này, những câu đó vẫn hiện từ cũ trong khi phần còn lại của màn đã đổi. Đây là một luật của kho, không chỉ chuyện câu chữ: chữ người dùng thấy phải lấy từ bảng nhãn, không viết tay; bài kiểm của kho chỉ bắt chữ viết hoa nên lọt chỗ này.
  Căn cứ: Hiện chữ vẫn đúng và không ai mất dữ liệu; chỉ lệch khi đổi tên khái niệm, và sửa lúc đó rẻ, tải lại là thấy.
  file: `src/modules/imports/ui/copy.ts`
  severity: medium
  Đề xuất: new-contract

- **'Giữ làm trường riêng' on an unplaceable column reuses the raw header name, so repeated headers move the question to another column and then block the import without a visible reason**
  Người dùng thấy gì: Khi tệp có nhiều cột trùng tên, bấm «Giữ làm trường riêng» có thể chuyển câu hỏi sang cột khác, rồi sau khi bấm tiếp thì không cho Áp mà màn không nói rõ lý do, chỉ hiện số ô bị chặn. Tái hiện (người soi đã chạy trên mã thật): tệp có cột «Mã căn» và ba cột cùng tên «Ghi chú» → cột «Ghi chú» thứ ba hiện dòng vàng; bấm «Giữ làm trường riêng» → dòng vàng chuyển sang cột «Ghi chú» thứ hai; bấm tiếp → hai cột bị chặn vì cùng tên, không còn dòng vàng nào, bước Áp chỉ báo số ô bị chặn.
  Căn cứ: Chỉ xảy ra với tệp có từ ba cột trở lên cùng tên; không mất dữ liệu, người dùng đổi tên cột trong tệp hoặc đổi cột ở bảng rồi thử lại được, nhưng sẽ bối rối.
  file: `src/modules/imports/ui/column-mapping.tsx`
  severity: medium
  Đề xuất: new-contract

- **Chữ hiển thị cho kiểu trường riêng bị chép thêm một bản trong imports, trùng với company-config (r1 · tệp đã đổi)**
  Người dùng thấy gì: Tên các kiểu trường riêng có thể hiện khác nhau giữa màn Nạp tệp và màn Cài đặt nếu sau này ai đó đổi chữ ở một nơi.
  Căn cứ: Hiện hai nơi đang giống hệt nhau nên người dùng chưa thấy gì, chỉ lệch khi đổi chữ sau này và sửa lại rẻ.
  file: `src/modules/imports/ui/copy.ts`
  severity: low
  Đề xuất: known-limits

- **Header hint "so" matches every "Số …" header (number), so "Số phòng ngủ" or "Số tầng" is asked as Legal status (r1)**
  Người dùng thấy gì: Cột có tên bắt đầu bằng «Số» như «Số phòng ngủ» hay «Số tầng» bị máy hỏi nhầm là Pháp lý, người dùng phải bấm «Không phải» và cột thành trường riêng thay vì trường đúng.
  Căn cứ: Máy chỉ hỏi chứ không tự quyết sai, không mất dữ liệu, người dùng trả lời một chạm là xong.
  file: `src/modules/imports/guess.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 4 (negative assertion alone): the e2e no-overflow check has no proof that any cells were checked (r1)**
  Người dùng thấy gì: Bài kiểm chữ tràn ô có thể báo xanh dù không soi ô nào, nên lỗi chữ tràn khỏi ô có thể lọt mà không ai biết.
  Căn cứ: Chỉ là lỗi hiển thị nhẹ, người dùng thấy ngay và vẫn dùng được, sửa bài kiểm không đáng công.
  file: `tests/e2e-db/nhap-excel.spec.ts`
  severity: low
  Đề xuất: wont-fix

- **Shape 4 (negative assertion alone): the screen test bans the old string with a hand-typed literal instead of the copy constant (r1 · tệp đã đổi)**
  Người dùng thấy gì: Nếu ai đó đổi chữ của câu hỏi cũ «Tên cột lạ», bài kiểm có thể không còn bắt được việc câu ấy hiện lại trên màn.
  Căn cứ: Rủi ro chỉ xảy ra khi đổi chữ sau này, hậu quả là một dòng chữ cũ hiện lại, người dùng không mất gì.
  file: `tests/nhap-tep-ghep-cot-man.test.tsx`
  severity: low
  Đề xuất: wont-fix

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
