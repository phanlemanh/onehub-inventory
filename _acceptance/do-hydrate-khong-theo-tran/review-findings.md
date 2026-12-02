# Review findings: do-hydrate-khong-theo-tran (round 2)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Khoá Docker: một lượt đang chờ bị dừng sẽ xoá khoá của lượt đang giữ, còn một lượt bị giết cứng thì để lại khoá khiến các lượt sau chờ mãi**
  Người dùng thấy gì: Công cụ chấm trên Docker có thể cho hai lượt chạy chồng nhau, hoặc treo chờ mãi nếu lượt trước bị giết. Người dùng sản phẩm không bị ảnh hưởng, chỉ việc chấm có thể chậm hoặc cho kết quả nhiễu.
  Căn cứ: Chỉ ảnh hưởng công cụ chấm nội bộ, không mất dữ liệu của người dùng; chạy lại hoặc xoá khoá tay là gỡ được, nên ghi lại là đủ.
  file: `_acceptance/do-hydrate-khong-theo-tran/rang/linux-four.sh`
  severity: medium
  Đề xuất: known-limits

- **Chữ của AC-1 đã được chủ kho duyệt ở Cổng 1 bị sửa trong vòng sửa S4 mà không duyệt lại; bản thiết kế vẫn ghi số dòng cũ**
  Người dùng thấy gì: Chữ ký của chủ kho đang đứng trên một câu tiêu chí đã được viết lại sau khi ký, và bản thiết kế còn ghi cách chọn bài cũ. Sản phẩm không đổi, nhưng người ký cần biết để xác nhận lại.
  Căn cứ: Không ảnh hưởng người dùng cuối, chỉ là lệch giữa tài liệu và chữ ký; người ký đọc lại một lần là xong, sửa rẻ.
  file: `_acceptance/do-hydrate-khong-theo-tran/contract.md`
  severity: low
  Đề xuất: known-limits

- **linux-four.sh releases the shared Docker lock even when it never took it, so a waiting run that is stopped lets a second container run next to the one holding the lock**
  Người dùng thấy gì: Một lượt chấm đang chờ mà bị dừng có thể mở khoá của lượt khác, làm hai lượt chạy chồng nhau và kết quả đo có thể nhiễu. Người dùng sản phẩm không thấy gì.
  Căn cứ: Chỉ làm công cụ chấm nội bộ kém ổn định, không mất dữ liệu; chạy lại là xong nên ghi hạn chế đã biết là hợp lý.
  file: `_acceptance/do-hydrate-khong-theo-tran/rang/linux-four.sh`
  severity: medium
  Đề xuất: known-limits

- **The evidence report records exit_code 1 for E1 and E2, but neither command ever exited**
  Người dùng thấy gì: Báo cáo chấm ghi hai lượt chạy là thất bại trong khi thực ra chúng chưa đo được. Người đọc báo cáo có thể hiểu nhầm, nhưng bảng kết luận vẫn ghi đúng là chưa đo.
  Căn cứ: Chỉ gây hiểu nhầm nhẹ trong hồ sơ nội bộ, không ảnh hưởng người dùng; bảng kết luận đã đúng nên sửa không đáng công.
  file: `_acceptance/do-hydrate-khong-theo-tran/evidence-report.md`
  severity: low
  Đề xuất: wont-fix

- **Seven OneHub colour primitives in onehub.css are now defined but never used (r1)**
  Người dùng thấy gì: Tệp màu chung còn vài màu thương hiệu đã khai nhưng chưa màn nào dùng. Người dùng không thấy gì khác, chỉ có người đọc tệp sau này dễ tưởng đó là các màu đang dùng.
  Căn cứ: Không ảnh hưởng gì tới màn hình hay dữ liệu của người dùng, chỉ gây nhầm cho người sửa sau và dọn lúc nào cũng rẻ.
  file: `src/styles/onehub.css`
  severity: low
  Đề xuất: known-limits

- **Shape 1 (measures the instruction, not the output): man-mau.pw.mjs compares the CSS variable through a probe div, not the colours the screen actually paints (r1)**
  Người dùng thấy gì: Phép kiểm màu của bản thiết kế khác chỉ xác nhận màu đã khai, chưa chứng minh màn hình vẽ đúng màu đó. Nếu một khối vẽ sai màu thì phép kiểm vẫn báo qua.
  Căn cứ: Chỉ có thể để lọt một lệch màu nhỏ, người dùng không mất dữ liệu và việc này thuộc đợt thiết kế khác nên xử lý ở đó.
  file: `_acceptance/dung-he-theo-figma/rang/man-mau.pw.mjs`
  severity: medium
  Đề xuất: known-limits

- **Shape 5 (claims to sweep a whole class but checks hand-picked points): every-difference-asked only covers roles in the hand-written QUESTIONS list and never checks the type scale (r1)**
  Người dùng thấy gì: Phép kiểm xem mọi khác biệt với bản Figma đã có câu hỏi chưa, nhưng mới chỉ quét các mục đã liệt kê sẵn, bỏ sót vài màu và cỡ chữ. Có thể còn khác biệt chưa ai được hỏi.
  Căn cứ: Hậu quả nhẹ, chỉ là một vài khác biệt thiết kế có thể chưa được hỏi chủ kho, và bổ sung sau không tốn nhiều.
  file: `_acceptance/dung-he-theo-figma/rang/every-difference-asked.mjs`
  severity: medium
  Đề xuất: known-limits

- **Shape 3 (checks that a string is present when the promise is a relation): escape-row.mjs only checks that the words 'Mac', 'Linux' and '#161' appear (r1)**
  Người dùng thấy gì: Phép kiểm sổ lỗi lọt chỉ xem dòng có nhắc Mac, Linux và #161, chưa kiểm ý Mac xanh còn Linux đỏ. Nếu ai sửa dòng đó thành ý ngược lại thì phép kiểm vẫn qua.
  Căn cứ: Dòng sổ hiện đúng và chỉ là ghi chép nội bộ, không ảnh hưởng người dùng, nên không đáng tốn công siết thêm.
  file: `_acceptance/do-hydrate-khong-theo-tran/rang/escape-row.mjs`
  severity: low
  Đề xuất: wont-fix

## Chưa adversarial-verify (refuter chết)

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
