# Review findings: nap-tep-gia-tri-theo-nhom (round 3)

## Trong hợp đồng

- **Câu hỏi của ô có dữ liệu cá nhân và câu hỏi nhóm vẫn dùng chung một khoá trả lời khi hai ô chỉ khác hoa/thường (bản sửa t5 mới tách khoá trong map, chưa tách khoá của câu hỏi)** — `src/modules/imports/table.ts:431` · medium · AC: AC-1
  Bản sửa S4-r2 t5 tách khoá trong map `values` (`${j}|group|${groupKey}` và `${j}|${fold}`). Nhưng `q.key` của câu hỏi nhóm vẫn là `spellingKey = ${j}|${fold(raw)}` của cách viết dẫn đầu. Lấy cột đóng (vd. Furnished) có hai ô «Nguyễn Văn An» và «nguyễn văn an», không có dấu chấm. Ô đầu bị luật che nhận là tên nên được hỏi riêng, khoá `j|nguyen van an`. Ô sau không bị che (giới hạn đã khai của redact.ts) nên vào nhóm, khoá trong map là `j|group|nguyen van an`, nhưng `q.key` và `spellings[0].key` cũng là `j|nguyen van an`. Hệ quả: (1) hai câu hỏi trùng React key `value|j|nguyen van an` (value-questions.tsx keyOf); (2) bấm nút của nhóm ghi `choices.values['j|nguyen van an']` (value-questions.tsx, khoảng dòng 176-183), nên câu trả lời của nhóm cũng là câu trả lời của ô cá nhân. Như vậy luật `spellings-grouped` trong ontology/entities/ImportRun.yaml («A cell that may hold personal data ... is never grouped») bị phá ở tầng câu trả lời. Ca thử «a personal cell and a group whose key is its spelling stay two questions (S4-r2 t5)» trong tests/nhap-tep-gia-tri-nhom.test.ts chỉ phủ «nguyễn văn an.» có dấu chấm, tức là fold khác nhau, nên không bắt được trường hợp này. Đây là cùng một dạng lỗi lặp lại (luật chấm 0056: cần quét cả lớp lỗi), chưa quét hết.
- **A personal-data cell's own question and a group question can share one answer key (q.key)** — `src/modules/imports/table.ts:667` · medium · AC: AC-1
  questionsOf now keeps the two map keys apart (`${j}|group|${groupKey}` for a group, `${j}|${fold}` for a cell asked alone, comment S4-r2 t5). But the question object still carries `key: spellingKey`, and leadingFirst sets `key: lead.key`, which is also `${j}|${fold(raw)}`. redactCell only masks a name in title case or capitals (redact.ts header, the declared limit). So in a closed column, «Nguyễn Văn A» is asked alone (holdsPersonalData is true) while «nguyễn văn a» joins a group (holdsPersonalData is false). Both fold to `nguyen van a`, so both questions end up with the same q.key. This has two effects. (1) value-questions.tsx renders both under the React key `value|${q.key}`, a duplicate key. The alone question's TypedAnswer is uncontrolled (defaultValue), so its box stops matching the answer once the group is answered. (2) GroupButtons writes `{value, remember: true, raw: 'nguyễn văn a'}` under choices.values[`${j}|nguyen van a`], and that same entry is the choice the personal-data cell reads (valueKey is col|fold). So one press of the group's button also answers the cell that AC-1 says 'keeps its own question, out of every group', and marks it for remembering. learnAtEnd then checks only the last batch's cells plus v.raw. When the capitalised cell sits in an earlier batch, the lowercase raw passes rememberable and the name's spelling goes into the company dictionary. Fix: include the namespace in the question's key too, or never group a spelling whose fold matches a cell asked alone.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Chú thích JSDoc mồ côi mô tả một hàm không tồn tại**
  Người dùng thấy gì: Không ảnh hưởng gì tới người dùng; chỉ làm người đọc mã có thể hiểu nhầm một đoạn chú thích cũ.
  Căn cứ: Người dùng không thấy và không bị mất dữ liệu, chỉ là một dòng chú thích cũ nên ghi vết rồi bỏ qua.
  file: `src/modules/imports/mark.ts`
  severity: low
  Đề xuất: wont-fix

- **Ca thử dùng tên người như thật thay vì tên mẫu của kho**
  Người dùng thấy gì: Không ảnh hưởng người dùng; chỉ là một tên phổ biến dùng trong bài thử thay vì tên mẫu theo quy ước của kho.
  Căn cứ: Đây là tên rất phổ biến, không trỏ tới người cụ thể nào và không lộ dữ liệu thật, sửa không đổi gì cho người dùng.
  file: `tests/db/nhap-tep-gia-tri-nhom.db.test.ts`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 4 (assertion âm tính một mình): ca S4-r2 t3 chỉ kiểm «không có alias chứa nguyen», không có đối chứng dương rằng vòng nhớ cách viết của trường chọn một vừa tạo đã thật sự chạy**
  Người dùng thấy gì: Bài thử có thể báo xanh dù việc nhớ cách viết phụ của cột chọn một mới tạo ngừng chạy, nên một lỗi sau này có thể lọt mà không ai thấy.
  Căn cứ: Hiện chưa có lỗi nào thật với người dùng, chỉ là lưới an toàn mỏng; thêm kiểm chứng sau này rẻ và không cần chặn lần phát hành.
  file: `tests/db/nhap-tep-gia-tri-nhom.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm tính một mình): ca S4-r2 t4 ở DB kiểm «alias rỗng» sau khi gửi Pending, không có ca đối chứng gửi một trạng thái đạt được (Hold/Withdrawn) để chứng minh đường nhớ của cột trạng thái còn sống**
  Người dùng thấy gì: Bài thử có thể báo xanh dù cột trạng thái không còn nhớ gì, nên nếu sau này lần nạp lại bắt đầu hỏi lại trạng thái thì có thể không bị phát hiện sớm.
  Căn cứ: Hiện chưa thấy lỗi thật với người dùng; nếu hỏng thì người dùng chỉ phải trả lời lại một câu, tự xử lý được, nên ghi lại như hạn chế đã biết.
  file: `tests/db/nhap-tep-gia-tri-nhom.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Stale JSDoc block left above answerSpelling in mark.ts (r2 · tệp đã đổi)**
  Người dùng thấy gì: Không ảnh hưởng gì tới người dùng; chỉ là một đoạn chú thích cũ còn sót trong mã làm người đọc mã dễ nhầm.
  Căn cứ: Không đổi gì người dùng thấy, không mất hay lộ dữ liệu, và dọn lúc nào cũng được nên không đáng mở việc riêng.
  file: `src/modules/imports/mark.ts`
  severity: low
  Đề xuất: wont-fix

- **Orphan JSDoc in value-questions.tsx with no declaration under it (r2)**
  Người dùng thấy gì: Không ảnh hưởng gì tới người dùng; chỉ là một đoạn chú thích cũ không còn gắn với đoạn mã nào.
  Căn cứ: Hoàn toàn không có hậu quả với người dùng hay dữ liệu, dọn sau bất cứ lúc nào cũng được.
  file: `src/modules/imports/ui/value-questions.tsx`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 4 (assertion âm tính một mình): ca «a text field of the company asks no group with buttons» không kiểm cột đã ghép vào trường chữ của sàn và không đo chữ được giữ (r2 · tệp đã đổi)**
  Người dùng thấy gì: Chưa có bài thử nào chứng minh cột đi vào trường chữ riêng của sàn giữ nguyên chữ người dùng gõ; nếu sau này hỏng, bài thử hiện tại có thể không báo.
  Căn cứ: Hiện chưa thấy lỗi nào với người dùng, chỉ là mức bảo vệ khỏi lỗi tương lai còn mỏng; thêm bài thử sau này rẻ và không mất dữ liệu.
  file: `tests/nhap-tep-gia-tri-nhom.test.ts`
  severity: medium
  Đề xuất: known-limits

- **The ImportRun rule in ontology now contradicts the code, and the new import rules were never added to ontology or the ImportRun wiki page (r1)**
  Người dùng thấy gì: Tài liệu mô tả cách nạp tệp chưa khớp với cách máy làm thật: người đọc tài liệu sẽ hiểu sai cách máy gom các cách viết. Người dùng nạp tệp không thấy khác biệt nào.
  Căn cứ: Chỉ lệch chữ trong tài liệu, không mất hay lộ dữ liệu, không ảnh hưởng người dùng, và bổ sung sau rất rẻ.
  file: `src/modules/imports/guess.ts`
  severity: medium
  Đề xuất: known-limits

- **Aliases are now read by groupKey, but addAlias still checks uniqueness by fold, so conflicting pairs can coexist (r1 · tệp đã đổi)**
  Người dùng thấy gì: Ở màn từ điển của sàn, có thể thêm hai cách viết gần giống nhau trỏ tới hai giá trị khác nhau; khi nạp tệp máy sẽ lặng lẽ chọn một trong hai, có thể không đúng ý người quản lý.
  Căn cứ: Chỉ xảy ra khi người quản lý tự thêm cặp mâu thuẫn, người dùng sửa lại được từ điển, nhưng sửa đúng cần đổi cả cửa ghi nên nên làm thành việc riêng.
  file: `src/modules/imports/mark.ts`
  severity: medium
  Đề xuất: new-contract

- **The map from standard values to labels and the closed value sets are copied a second time, with no link to the original (r1)**
  Người dùng thấy gì: Nếu sau này thêm một giá trị chuẩn mới, nút chọn khi nạp tệp có thể hiện giá trị đó nhưng câu trả lời không được nhớ cho lần sau.
  Căn cứ: Hiện chưa gây sai gì cho người dùng, chỉ nguy cơ khi danh mục giá trị đổi, và có thể xử lý lúc ấy.
  file: `src/modules/company-config/ui/layer-screen.tsx`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
