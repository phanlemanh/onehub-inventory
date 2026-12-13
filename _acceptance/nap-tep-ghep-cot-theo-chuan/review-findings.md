## Trong hợp đồng

- **A custom-field column the server refuses (field-refused) shows as «Giữ» with 0 open questions; the reason is never shown** — `src/modules/imports/ui/column-mapping.tsx:454` · medium · AC: AC-4
  Three controls give a column a new custom field named after its header, with no fallback name and no check of the company's field limit: moveTo (line 149, the column a standard field leaves), the «Không phải» button on a hint (line 301) and «Giữ thành trường riêng» (line 397). The server's matchColumns (mark.ts, 'chosen' + newField branch) runs checkFieldDraft on that field. It returns mark 'block', why 'field-refused' when the name is taken: a standard header such as «Giá» or «Mã căn», a company label, or any name once the company already has 20 fields (the vuot-tran fixture case). On the new column step that column: (1) lands in the folded «custom» list (the filter at lines 138-143 keeps every newField target) and is drawn with the green TAG_VARIANT.keep «Giữ» badge at line 454; (2) is left out of `asks` (lines 161-167), so the header badge can be green «0 câu»; (3) never shows the WHY_WORDS['field-refused'] text, which the old step 2 rendered. The wizard only shows the generic «fix N blocked first» and blocks the import. The person cannot see which column blocks it or why. Example: in the «Giá» row, pick another column. The «Giá» column becomes a refused custom field that looks kept. Another: on a company with 20 fields, «Giữ thành trường riêng» on an unclear column turns it into a hidden block.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Ticking or unticking «Gọi cột này là … trên bảng» drops the fee rule the header implies («Giá KBP», «Giá BP»)**
  Người dùng thấy gì: Nếu người dùng bấm vào ô đặt tên lại cho cột «Giá KBP» hay «Giá BP», hệ thống lặng lẽ thôi ghi nhận giá đã gồm hay chưa gồm phí cho mọi tin của tệp đó, và màn hình không báo gì.
  Căn cứ: Chỉ xảy ra khi người dùng bấm vào ô đặt tên cho đúng hai loại cột giá này. Dữ liệu sai nhưng sửa được bằng cách nạp lại tệp, và lỗi có sẵn từ bước nhập cũ. Sửa rẻ, nhưng ngoài phạm vi hàng này.
  file: `src/modules/imports/ui/column-mapping.tsx`
  severity: medium
  Đề xuất: known-limits

- **New column-step text hard-codes concept labels in lowercase («trường riêng», «chủ nhà»), so the label check never sees them (r2 · tệp đã đổi)**
  Người dùng thấy gì: Vài câu ở bước Ghép cột viết tay các từ «trường riêng» và «chủ nhà». Nếu sau này chủ kho đổi tên hai khái niệm này, những câu đó vẫn hiện từ cũ trong khi phần còn lại của màn đã đổi.
  Căn cứ: Hiện chữ vẫn đúng và không ai mất dữ liệu; chỉ lệch khi đổi tên khái niệm, và sửa lúc đó rẻ, tải lại là thấy.
  Luật kho: chữ người dùng thấy phải lấy từ bảng nhãn; bài kiểm nhãn chỉ bắt chữ viết hoa nên hai từ này lọt.
  file: `src/modules/imports/ui/copy.ts`
  severity: medium
  Đề xuất: new-contract

- **'Giữ làm trường riêng' on an unplaceable column reuses the raw header name, so repeated headers move the question to another column and then block the import without a visible reason (r2 · tệp đã đổi)**
  Người dùng thấy gì: Khi tệp có nhiều cột trùng tên, bấm «Giữ làm trường riêng» có thể chuyển câu hỏi sang cột khác, rồi sau khi bấm tiếp thì không cho Áp mà màn không nói rõ lý do, chỉ hiện số ô bị chặn.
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

- **Shape 4 (negative assertion alone): the e2e no-overflow check has no proof that any cells were checked (r1 · tệp đã đổi)**
  Người dùng thấy gì: Bài kiểm chữ tràn ô có thể báo xanh dù không soi ô nào, nên lỗi chữ tràn khỏi ô có thể lọt mà không ai biết.
  Căn cứ: Chỉ là lỗi hiển thị nhẹ, người dùng thấy ngay và vẫn dùng được, sửa bài kiểm không đáng công.
  file: `tests/e2e-db/nhap-excel.spec.ts`
  severity: low
  Đề xuất: wont-fix

- **Shape 4 (negative assertion alone): the screen test bans the old string with a hand-typed literal instead of the copy constant (r1)**
  Người dùng thấy gì: Nếu ai đó đổi chữ của câu hỏi cũ «Tên cột lạ», bài kiểm có thể không còn bắt được việc câu ấy hiện lại trên màn.
  Căn cứ: Rủi ro chỉ xảy ra khi đổi chữ sau này, hậu quả là một dòng chữ cũ hiện lại, người dùng không mất gì.
  file: `tests/nhap-tep-ghep-cot-man.test.tsx`
  severity: low
  Đề xuất: wont-fix

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
