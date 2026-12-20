## Trong hợp đồng

(không có finding)

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Shape 5: the file claims a whole class of costs but measures only one point (only the company's spellings are varied)**
  Người dùng thấy gì: Nạp tệp lớn vẫn đúng kết quả. Bài thử chống chậm chỉ bắt được trường hợp chậm vì quá nhiều cách viết của sàn, nên nếu sau này một nguồn khác làm chậm lại thì bài thử không báo đỏ và người dùng có thể thấy nạp tệp chậm dần mà không ai hay.
  Căn cứ: Hậu quả nhẹ: không mất hay lộ dữ liệu, kết quả nạp vẫn đúng, chỉ là một lưới an toàn về tốc độ còn hẹp; người dùng chỉ gặp nếu có ai đó làm chậm lại sau này, và bổ sung bài thử là việc rẻ, làm sau được.
  file: `tests/nhap-tep-gia-tri-nhom-toc-do.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 5 (claims a class sweep but tests one point case): the twin-of-a-masked-cell test covers only the lower-case variant of fold (r4 · tệp đã đổi)**
  Người dùng thấy gì: When a name is hidden in one row and the same name appears in another row without accents, with a different letter «đ», or with extra spaces, nothing proves the system treats it the same way. Today's tests only check the lower-case form.
  Căn cứ: This causes no visible harm on its own. It only means a few spelling variants are unproven, and adding those checks later is cheap and does not change what users see.
  file: `tests/nhap-tep-gia-tri-nhom.test.ts`
  severity: low
  Đề xuất: known-limits

- **Chú thích JSDoc mồ côi mô tả một hàm không tồn tại (r3 · tệp đã đổi)**
  Người dùng thấy gì: Không ảnh hưởng gì tới người dùng; chỉ làm người đọc mã có thể hiểu nhầm một đoạn chú thích cũ.
  Căn cứ: Người dùng không thấy và không bị mất dữ liệu, chỉ là một dòng chú thích cũ nên ghi vết rồi bỏ qua.
  file: `src/modules/imports/mark.ts`
  severity: low
  Đề xuất: wont-fix

- **Ca thử dùng tên người như thật thay vì tên mẫu của kho (r3 · tệp đã đổi)**
  Người dùng thấy gì: Không ảnh hưởng người dùng; chỉ là một tên phổ biến dùng trong bài thử thay vì tên mẫu theo quy ước của kho.
  Căn cứ: Đây là tên rất phổ biến, không trỏ tới người cụ thể nào và không lộ dữ liệu thật, sửa không đổi gì cho người dùng.
  file: `tests/db/nhap-tep-gia-tri-nhom.db.test.ts`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 4 (assertion âm tính một mình): ca S4-r2 t3 chỉ kiểm «không có alias chứa nguyen», không có đối chứng dương rằng vòng nhớ cách viết của trường chọn một vừa tạo đã thật sự chạy (r3 · tệp đã đổi)**
  Người dùng thấy gì: Bài thử có thể báo xanh dù việc nhớ cách viết phụ của cột chọn một mới tạo ngừng chạy, nên một lỗi sau này có thể lọt mà không ai thấy.
  Căn cứ: Hiện chưa có lỗi nào thật với người dùng, chỉ là lưới an toàn mỏng; thêm kiểm chứng sau này rẻ và không cần chặn lần phát hành.
  file: `tests/db/nhap-tep-gia-tri-nhom.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm tính một mình): ca S4-r2 t4 ở DB kiểm «alias rỗng» sau khi gửi Pending, không có ca đối chứng gửi một trạng thái đạt được (Hold/Withdrawn) để chứng minh đường nhớ của cột trạng thái còn sống (r3 · tệp đã đổi)**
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

- **The ImportRun rule in ontology now contradicts the code, and the new import rules were never added to ontology or the ImportRun wiki page (r1 · tệp đã đổi)**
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
