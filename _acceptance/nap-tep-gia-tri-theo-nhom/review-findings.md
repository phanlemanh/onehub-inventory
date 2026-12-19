# Review findings: nap-tep-gia-tri-theo-nhom (round 2)

## Trong hợp đồng

- **Option-spelling loop for new choice fields does not use the all-candidates personal-data rule the round-1 fix brought in** — `src/modules/imports/store.ts:667` · low · AC: AC-3
  The round-1 fix (S4-r1 t4) added writtenSpelling(): a spelling is remembered only when every cell that folds to the same key passes rememberable(). The comment in learnAtEnd says why: "a spelling sent in lower case cannot slip a name of the file past it". The new loop at store.ts:665-683, which remembers the other spellings of each option of a single-choice field this import created, does not do this. It adds `once` (col|fold(raw)) to spellingsDone BEFORE the rememberable(raw) check, and it checks only the first cell met with that fold. Example: a lowercase spelling «nguyễn-văn-an» comes first and «Nguyễn-Văn-An» comes later in the same column. The lowercase one passes redactCell, so it is remembered. The capitalised one, which the rule would mask, is never looked at. This is the same defect shape as round-1 t4, in a sibling loop the fix did not reach, so ADR 0056 asks for a whole-class sweep. Real impact is limited: such a spelling shares a groupKey with an option of the new field, and that option already holds the same words. Fix: gather every cell of the column with the same fold and use writtenSpelling(fold(raw), thoseCells) instead of rememberable(raw) on the first one.
- **The status question offers Pending and Closed buttons that do nothing, and the import still remembers those spellings** — `src/modules/imports/table.ts:69` · medium · AC: AC-2
  For a closed standard column, optionsOf builds one button for every entry of VALUE_CONCEPTS[target.standard]. For Listing.standardStatus that includes Pending and Closed (and Incomplete). An imported listing starts at Incomplete, and STATUS_NEXT.Incomplete is [Active, Hold, Withdrawn], so Pending and Closed are statuses an import cannot set. When a person presses Pending or Closed, GroupButtons stores { value: 'Pending'|'Closed', remember: true } for every spelling in the group. markValue then reads that answer through readFitting, and readValue returns ask('status-not-reachable') because canMove('Incomplete', to) is false. markValue therefore falls back to the written mark (ask 'unknown-value'). The result is a silent failure: the button shows as pressed (pressed() only compares choices.values[q.key].value), but no cell changes and the question stays open with no error. Separately, learnAtEnd's alias loop reads only v.remember and v.value, so after the batches are written it saves a CompanyValueAlias spelling→Pending/Closed. STANDARD_VALUE_SETS['Listing.standardStatus'] accepts those values, so the alias is kept. On the next file, closedValue matches that alias ('company-alias') and the cell goes straight to status-not-reachable. The old typed answer never offered these codes, so this change introduced the path. Fix: for Listing.standardStatus, limit the options to statuses an import can reach (Incomplete plus canMove('Incomplete', v)), or drop any option whose readFitting comes back as ask.
- **A grouped question and an ungrouped one in the same column can share a map key, so one spelling's cells are counted but can never be answered** — `src/modules/imports/table.ts:425` · low · AC: AC-1
  questionsOf stores grouped questions under `${j}|${groupKey(raw)}` and ungrouped ones (personal-data cells, other reasons) under `${j}|${fold(raw)}`, in the same `values` map. When fold(x) of an ungrouped cell equals groupKey(y) of a grouped cell with a different fold, the two land in one question. Example: 'Nguyễn Văn An' is masked as a name, so it is ungrouped with key 'j|nguyen van an'. 'nguyễn văn an.' is lowercase and not masked, so it is grouped with groupKey 'nguyen van an'. If the ungrouped cell comes first, the question has options = [], so leadingFirst removes its spellings and TypedAnswer writes only the first cell's key. The second spelling's valueKey ('j|nguyen van an.') is still counted in q.cells, but no question ever writes an answer to it, so those cells stay 'ask' with nothing on screen to resolve them. If the grouped cell comes first instead, the personal cell joins the button group, which breaks the AC-1 rule that a personal cell is never grouped. Fix: use separate key prefixes for grouped and ungrouped entries (for example `${j}|g:${groupKey}` and `${j}|s:${fold}`).

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Stale JSDoc block left above answerSpelling in mark.ts**
  Người dùng thấy gì: Không ảnh hưởng gì tới người dùng; chỉ là một đoạn chú thích cũ còn sót trong mã làm người đọc mã dễ nhầm.
  Căn cứ: Không đổi gì người dùng thấy, không mất hay lộ dữ liệu, và dọn lúc nào cũng được nên không đáng mở việc riêng.
  file: `src/modules/imports/mark.ts`
  severity: low
  Đề xuất: wont-fix

- **Orphan JSDoc in value-questions.tsx with no declaration under it**
  Người dùng thấy gì: Không ảnh hưởng gì tới người dùng; chỉ là một đoạn chú thích cũ không còn gắn với đoạn mã nào.
  Căn cứ: Hoàn toàn không có hậu quả với người dùng hay dữ liệu, dọn sau bất cứ lúc nào cũng được.
  file: `src/modules/imports/ui/value-questions.tsx`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 4 (assertion âm tính một mình): ca «a text field of the company asks no group with buttons» không kiểm cột đã ghép vào trường chữ của sàn và không đo chữ được giữ**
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

## Chưa adversarial-verify (refuter chết)

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
