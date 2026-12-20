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
| Cột trường mới tạo từ tệp ở lô cuối (mọi kiểu: chữ, số, ngày, chọn) | `column-facts.ts:80` (`splitKindOf` → `field` cho mọi trường mới), `split-cell.ts:149`, `store.ts` (vòng `allNewFieldCells`), `split-write.ts` (`fileNoteRulesOf`) | Cột trường mới luôn là kiểu tách `field`: chỉ tách khi có chữ báo bán, và khi tách thì ghi chú rỗng, nên không có phần nào của nó vào ghi chú. Vòng 1 A bỏ luật giữ nguyên ở lô cuối vì lẽ ấy; vòng 2 người chấm chỉ ra đó là một luật ở hai nơi. Nay lô cuối đọc ô qua cùng `noteRule` với bản xem trước (`fileNoteRulesOf`): ô bản xem trước đọc nguyên thì lô cuối cũng đọc nguyên, theo khoá cả ô. («số/ngày» mà người chấm nêu là kiểu nghi ngờ của NT-C ở `column-facts.ts:208`, không phải kiểu tách.) | DB: `tests/db/nhap-tep-tach-o.db.test.ts` «a new number field reads at the last batch as the preview read it: whole, or split by its sale word alone» (`listings.custom_fields` = 85, 90, 70 — ô cả ô trả lời theo khoá cả ô, ô tách đọc «90», ô thường). Đơn vị: `tests/nhap-tep-tach-o-ghi.test.ts` «the last batch reads a new field's cell…». | Không mất; một luật ở hai nơi đã gộp (`b25c14878`) |
| Ghi chú nối với chữ tệp đã ghi ở cột ghi chú | `split-write.ts:48` (`withFileNote`), `store.ts` (`writeFileNotes`) | Đo độ dài trên đúng chuỗi được ghi; quá `TEXT_VALUE_LIMIT` thì rơi về nhánh 1, không cắt chữ. Nối ghi chú bằng một hằng `NOTE_PARTS` ở cả `noteRule` lẫn `noteOf` (`d84221818`). | DB «split thresholds (E8)» (ghi chú từng dòng đúng đáp án viết tay); «a company that has the field already…». | Không mất |
| Chữ báo bán khi người bỏ đề xuất | `table.ts` (`choices.proposals.sold`) | Đúng hợp đồng (AC-2, AC-3): chữ báo bán thuộc đề xuất; bỏ đề xuất thì trạng thái giữ như tệp ghi, chữ ở hồ sơ ô giữ nguyên của lần nhập. | `tests/nhap-tep-tach-o-de-xuat.test.ts`, DB «proposals (E9, E10)». | Đúng thiết kế đã duyệt |
| Ô đọc nguyên cả ô mất dấu «đã cọc» | `table.ts` (`keepNoteWhole`) | Không mất chữ, nhưng bản xem trước đếm thiếu ô «đã cọc». Nay ô đọc nguyên giữ `deposit`. | `tests/nhap-tep-tach-o-ghi.test.ts` «a cell kept whole for want of a note field still counts its «đã cọc»»; đỏ khi bỏ bản sửa. | **Lỗi đếm, đã sửa** (`b25c14878`) |

## Bảng quét (vòng 2, luật 56: quét bằng bảng, không bằng đọc)

Bài: `tests/db/nhap-tep-tach-o.db.test.ts`, describe «split thresholds (E8)», `it.each` «every split kind keeps its text:
note home «…», rows in the … batch». Mỗi ô của bảng là một lần Nạp tệp thật qua `/api/v1/imports` rồi Áp dụng, đọc lại
tin bằng vai chủ bảng: giá trị ở trường của cột (`property_sub_type`, `legal_status`, hay `custom_fields` của trường mới)
và ghi chú ở trường ghi chú.

Trục 1 — mọi kiểu tách `splitKindOf` trả (`column-facts.ts:73`), mỗi kiểu một dòng tệp:

| Kiểu tách | Cột của bài | Ô | Ghi vào đâu |
| --- | --- | --- | --- |
| `closed` | Loại căn | «Căn hộ, chủ k nghe máy» | lô thường |
| `free` | Pháp lý | «Sổ hồng, chủ k nghe máy» | lô thường |
| `field` (trường mới chữ) | Tầm nhìn riêng | «view sông, chủ k nghe máy», «view sông, đã bán» | lô cuối |
| `field` (trường mới số) | Số đo riêng | «85, view sông», «90, đã bán» | lô cuối |
| `field` (trường mới ngày) | Ngày hẹn riêng | «12/11/2026, đã bán» | lô cuối |
| `field` (trường mới chọn) | Hạng riêng | «Loại A, chủ k nghe máy» | lô cuối |
| `field` (trường mới có/không) | Có sổ riêng | «Có, chủ k nghe máy» | lô cuối |

(`null` — cột không tách — là nhánh «Không tách» của bảng trên, đọc như trước NT-C3.)

Trục 2 — mọi nhánh đi của ghi chú: `cot` (cột ghi chú của tệp thành trường mới), `truong` (công ty đã có trường «Ghi chú»,
tệp không có cột), `khong` (không cột, không trường: `note-no-field`), `dai` (cột ghi chú đã gần đầy: `note-too-long`).

Trục 3 — dòng của bài nằm ở lô thường (`dau`: lô 0 của hai lô) hay ở lô cuối (`cuoi`: lô 1, sau 200 dòng bỏ ra).

Kết quả: 8/8 ô xanh. Ở `cot` và `truong` ô tập đóng và ô chữ tự do tách, phần đọc vào trường, phần còn lại vào ghi chú;
ở `khong` và `dai` cả hai đọc nguyên cả ô (ô tập đóng trả lời theo khoá cả ô thì ghi được), ghi chú giữ nguyên chữ tệp
đã ghi. Ô của trường mới ở mọi ô bảng: không phần nào vào ghi chú; ô có chữ báo bán ghi phần còn lại, ô không có chữ báo
bán ghi nguyên cả ô hay câu trả lời theo khoá cả ô.

Cặp phá, mỗi kiểu một cặp:

| Phá | Ô đỏ | Đọc thế nào |
| --- | --- | --- |
| B1 — `keepNoteWhole` trả lại `asksAs(rule.whole)` (lỗi vòng 1) | 4/8: `khong` và `dai`, cả hai lô | Kiểu `closed` và `free`: chữ mất khi ghi chú không có chỗ |
| B2 — lô cuối bỏ cách tách, đọc mọi ô trường mới nguyên cả ô | 8/8 | Kiểu `field` (chữ, số, ngày, chọn, có/không): lô cuối khác bản xem trước |
| B3 — bỏ luật đọc nguyên cả ô ở lô cuối (`fileNoteRulesOf`, bản sửa vòng 2) | 0/8, xanh | Kiểu `field` không bao giờ có phần ghi chú, nên luật ấy chưa đổi kết quả nào; giữ để một luật ở một chỗ |

Hai phát hiện AC-3 của vòng 2, mỗi cái một bài đỏ trước, xanh sau (`tests/nhap-tep-tach-o-ghi.test.ts`, describe «a cell
kept whole keeps what the preview counts and what a person answered (S4 round 2)»): bỏ bản sửa thì cả hai đỏ.

## Còn mở

- Màn không còn nói vì sao một ô không tách khi ghi chú không có chỗ đi: ô hiện y như trước NT-C3. Lý do vẫn có ở `noteRule`
  (`note-no-field`, `note-too-long`) nhưng không màn nào đọc.
