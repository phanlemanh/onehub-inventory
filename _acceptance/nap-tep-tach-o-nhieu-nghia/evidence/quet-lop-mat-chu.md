# Quét lớp «chữ của ô bị đổi thành câu hỏi rỗng hay bị bỏ» (luật 56, phát hiện cao vòng 1)

Lỗi vòng 1 (AC-2): một ô tách mà ghi chú của dòng không có chỗ đi (`note-no-field`, `note-too-long`) bị đổi thành câu hỏi
rỗng giá trị. Câu trả lời không bao giờ tới ô, và Áp dụng bỏ trống trường của tin. Câu hỏi của lớp lỗi: còn nhánh nào của
`splitFacts`, `split-write` (và những chỗ đọc chúng) đổi chữ của ô thành `ask`/`null` hay bỏ chữ ấy, mà không có câu hỏi
trả lời được, không vào ghi chú, không vào đề xuất?

Nguyên tắc sau khi sửa: mọi ký tự của ô nằm ở đúng một nơi — trường của tin, ghi chú, đề xuất trạng thái — hoặc ô được đọc
nguyên cả ô **y như trước NT-C3** (giá trị cả ô, hay câu hỏi cả ô trả lời được). Không có nơi thứ tư.

| Nhánh | file:line | Chữ đi đâu | Bài thử chứng minh | Kết luận |
| --- | --- | --- | --- | --- |
| Ghi chú của dòng không có trường chứa, hay quá dài sau chữ tệp đã ghi | `table.ts:284` (`keepNoteWhole`), `split-write.ts:55` (`noteRule`) | Trước: `ask` với `null`, khoá câu hỏi khác khoá máy tra, Áp dụng bỏ trống. Nay: ô đọc lại nguyên cả ô bằng `markWhole`, trả lời theo khoá cả ô `valueKey(cột, ô)`. Ô chữ tự do ghi cả ô vào tin. **Ô tập đóng trả lời thì ghi được.** | Đơn vị: `tests/nhap-tep-tach-o-ghi.test.ts` «a file with no note column…», «a closed cell kept whole asks as it did before the split, and its answer… is written», «what the file wrote in the note's own column…», «an empty note column…», «the fixture without its note column…»; `tests/nhap-tep-tach-o.test.ts` «a row whose note would pass the field's length…». DB: `tests/db/nhap-tep-tach-o.db.test.ts` «a file with no note column, for a company with no note field…» (chữ cả ô ở `listings.legal_status`) và «a closed cell kept whole for want of a note field is answered by the whole cell, and the answer is written» (`listings.furnished` = `Furnished`). Phép thử làm hỏng (trả lại `asksAs`): 4 bài đơn vị và 2 bài DB đỏ. | **Lỗi, đã sửa** (`d84221818`) |
| Phần cột đọc được mà chính nó hỏi (giá trị chưa biết) | `cell-value.ts:159` (`markValue`, nhánh tách) | Phần đọc hỏi bằng chính chữ của nó, khoá `valueKey(cột, phần đọc)`, câu hỏi dựng ở `table.ts:659` cùng khoá; phần ghi chú vào ghi chú, chữ báo bán vào đề xuất. | `tests/nhap-tep-tach-o-ghi.test.ts` «the last batch reads a new field's cell with its row and the key its answer was given under»; `tests/nhap-tep-tach-o.test.ts` «a closed column asks a split cell by the text it read…». | Không mất: có câu hỏi trả lời được |
| Ô có chữ báo bán mà không phần nào đọc được (cột tập đóng) | `split-cell.ts:159` (`restOf`) | Phần còn lại (bỏ chữ báo bán) vào trường, hỏi bằng chính chữ ấy; chữ báo bán vào đề xuất. Ghi chú rỗng. | `tests/nhap-tep-tach-o-tin-hieu.test.ts` «the rest of a closed cell asks as today, by its own text». | Không mất |
| Không phần nào đọc được, hay đọc được hai phần, không chữ báo bán | `split-cell.ts:155` (`no-part-read`, `two-parts-read`, `no-signal`) | Không tách: ô đọc nguyên như trước. | `tests/nhap-tep-tach-o.test.ts` (AC-2, các ca «stays whole»). | Không mất |
| Ô có thể chứa dữ liệu người, ô giống ô bị che, ô NT-C đang hỏi | `column-facts.ts:110` (`wholeRows`), `cell-value.ts:180` (`splitOf` → null) | Không tách: ô giữ câu hỏi của NT-C. | `tests/nhap-tep-tach-o-du-lieu-nguoi.test.ts`. | Không mất |
| Cột trường mới tạo từ tệp (kiểu `field`) ở lô cuối | `split-cell.ts:149` (`kind === "field"` → không phần đọc), `store.ts:741` | Cột kiểu `field` chỉ tách khi có chữ báo bán, và khi tách thì ghi chú luôn rỗng (`restOf`). Vì thế lô cuối không bao giờ có ô của trường mới góp vào ghi chú, và `keepNoteWhole` không có ô nào để giữ nguyên ở đường này. Đã thử thêm luật giữ nguyên ở lô cuối; nó không đổi kết quả nào nên đã bỏ (YAGNI). | `tests/nhap-tep-tach-o-ghi.test.ts` «the last batch reads a new field's cell…». | Không mất (không có nhánh) |
| Ghi chú nối với chữ tệp đã ghi ở cột ghi chú | `split-write.ts:48` (`withFileNote`), `store.ts` (`writeFileNotes`) | Đo độ dài trên đúng chuỗi được ghi; quá `TEXT_VALUE_LIMIT` thì rơi về nhánh 1, không cắt chữ. Nối ghi chú bằng một hằng `NOTE_PARTS` ở cả `noteRule` lẫn `noteOf` (`d84221818`). | DB «split thresholds (E8)» (ghi chú từng dòng đúng đáp án viết tay); «a company that has the field already…». | Không mất |
| Chữ báo bán khi người bỏ đề xuất | `table.ts` (`choices.proposals.sold`) | Đúng hợp đồng (AC-2, AC-3): chữ báo bán thuộc đề xuất; bỏ đề xuất thì trạng thái giữ như tệp ghi, chữ ở hồ sơ ô giữ nguyên của lần nhập. | `tests/nhap-tep-tach-o-de-xuat.test.ts`, DB «proposals (E9, E10)». | Đúng thiết kế đã duyệt |

## Còn mở

- Màn không còn nói vì sao một ô không tách khi ghi chú không có chỗ đi: ô hiện y như trước NT-C3. Lý do vẫn có ở `noteRule`
  (`note-no-field`, `note-too-long`) nhưng không màn nào đọc.
