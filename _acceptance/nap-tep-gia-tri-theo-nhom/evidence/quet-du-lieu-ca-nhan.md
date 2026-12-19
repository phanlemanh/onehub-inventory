# Quét cả lớp — kiểm dữ liệu cá nhân trên chữ đã fold hay chuẩn hoá (S4-r1 t4)

Lớp lỗi: một phép kiểm dữ liệu cá nhân (số điện thoại, tài khoản, thư, tên người) chạy trên chữ đã `fold()` hay đã chuẩn
hoá, nên tên viết thường không bao giờ bị nhận ra (`redactCell` chỉ che tên viết hoa đầu chữ hay viết hoa toàn bộ; số
điện thoại vẫn bị che vì chữ số còn nguyên sau `fold`). Luật chấm: quyết định 0056 (lỗi dữ liệu cá nhân chặn vòng, một
hình dạng lỗi lặp thì quét cả lớp).

Cách quét: `grep -rn "redactCell|redactText|holdsPersonal|isPersonHeader|hasHiddenMark|redactPII"` trên `src/`, rồi đọc
từng chỗ gọi xem chữ đưa vào là chữ gốc hay chữ đã chuẩn hoá. Đọc trên cây sau lần sửa S4-r1.

| Chỗ | Đường | Chữ đưa vào phép kiểm | Kết quả |
| --- | --- | --- | --- |
| `src/modules/imports/store.ts` `learnAtEnd`, vòng nhớ câu trả lời cột chuẩn | Nạp tệp → từ điển sàn | Trước: chữ của lô cuối, không có thì **khoá đã fold**. Nay: `spellingFor` lấy chữ gốc màn gửi hay chữ trong lô, không có thì **không nhớ** | **Lỗi t4, đã sửa**. Ca đỏ: `tests/db/nhap-tep-gia-tri-nhom.db.test.ts` «a spelling met in an earlier batch» (hai ca) |
| `src/modules/imports/store.ts` `learnAtEnd`, vòng câu trả lời của trường chọn một tạo mới | Nạp tệp → từ điển sàn | Trước: **luôn là khoá đã fold**. Nay: chữ gốc màn gửi hay ô của chính cột trong `allNewFieldCells` (cả tệp), không có thì không nhớ | **Lỗi t4, đã sửa** |
| `src/modules/imports/store.ts` `learnAtEnd`, vòng cách viết khác của lựa chọn trường tạo mới | Nạp tệp → từ điển sàn | Trước: ô gốc **đầu tiên gặp** của mỗi cách viết đã fold, kiểm một mình nó. Nay: mọi ô của cột cùng cách viết đã fold, qua `writtenSpelling` như hai vòng trên | **Lỗi S4-r2 t3, đã sửa** (cùng dạng t4 của vòng 1: phép kiểm chạy trên một đại diện, không trên mọi ô gộp vào nó). Ca đỏ: «of a choice field made from the file: a lowercase spelling of a name is not remembered» |
| `src/modules/imports/table.ts` `holdsPersonalData` (mới ở S4-r1) | Nạp tệp → câu hỏi nhóm | Ô gốc đã `trim` | Đúng. Ô có thể chứa dữ liệu người không vào nhóm nào (AC-1); trước lần sửa, «0900 000 012» và «0900.000.012» gộp chung một nhóm có nút |
| `src/modules/imports/send-rule.ts` `numbersOf`, `isFieldCell`, `headerToSend` | Nạp tệp → gửi AI | Ô và tiêu đề gốc; `redactCell` tự chuẩn hoá NFC, phép so `isFieldCell` so với chính chữ gốc NFC | Đúng |
| `src/modules/imports/suggest.ts` `guardSuggestions` (lý do) | Gợi ý AI → màn | Lý do do AI viết, chỉ `trim` | Đúng |
| `src/modules/imports/suggest.ts` lựa chọn trường chọn một do AI gợi ý | Gợi ý AI → lớp riêng | Từng ô gốc của cột | Đúng |
| `src/modules/sharing/*` (`redactPII`, trang khách) | Gửi khách | Che theo trường (`pii: true` trong ontology), không theo chữ | Ngoài lớp |
| `src/modules/company-config` `addAlias` (màn Từ điển giá trị, `/api/v1/company-layer`) | Người quản lý tự gõ | Không có phép kiểm dữ liệu cá nhân | Ngoài lớp: chữ do người quản lý gõ, không phải ô của tệp |
| Dán từ Sheet vào lưới (`src/components/candidate/data-region.tsx`) | Dán → tin | Không có phép kiểm theo chữ | Ngoài lớp: dán là người ghi vào tin của mình, giống gõ tay |

## Mục có từ trước, ngoài lớp — báo giám sát, không sửa trong hàng này

- `src/modules/imports/guess.ts` `guessColumn`: đường đoán theo luật (không qua AI) tạo trường chọn một với lựa chọn lấy
  thẳng từ ô (`choicesOf`), không kiểm dữ liệu cá nhân trên các lựa chọn ấy. Một cột tên người mà tiêu đề không phải tiêu đề
  về người (vd «Sale phụ trách») có thể thành trường chọn một với tên người làm lựa chọn trong lớp riêng của sàn. Đường gợi
  ý AI thì có chặn (`suggest.ts`, `hasHiddenMark(redactCell(c))`). Có từ hàng NT-B; NT-C2 chỉ đổi cách chọn cách viết đầu
  của mỗi lựa chọn. Lớp riêng là dữ liệu nội bộ, không ra trang khách.

## Quét lại sau S4-r2 (t3 là lần thứ hai của dạng lỗi)

Dạng lỗi gọi đúng tên: một phép kiểm dữ liệu cá nhân chạy trên **một đại diện** của nhiều ô gộp chung (ô đầu tiên gặp,
cách viết dẫn đầu, hay khoá đã fold), nên ô khác cùng nhóm lọt qua. Quét lại mọi chỗ gộp ô rồi nhớ hay hiện một đại diện:
`grep -rn "spellingsDone\|writtenSpelling\|leadingFirst\|groupKey(" src/modules/imports`.

| Chỗ | Đại diện | Kết quả |
| --- | --- | --- |
| `store.ts` ba vòng nhớ của `learnAtEnd` | Ô gốc | Cả ba qua `writtenSpelling` (mọi ô cùng cách viết đã fold); chỉ mục `newFieldCells` dựng một lần |
| `table.ts` câu hỏi nhóm (`leadingFirst`) | Cách viết dẫn đầu, chỉ để hiện | Ô có thể chứa dữ liệu người không vào nhóm (`holdsPersonalData` trên từng ô); khoá nhóm và khoá câu hỏi lẻ nay tách hai không gian (S4-r2 t5) |
| `guess.ts` `choicesOf` | Lựa chọn lấy từ ô | Ngoài lớp, có từ NT-B — đã báo, issue #372 |
