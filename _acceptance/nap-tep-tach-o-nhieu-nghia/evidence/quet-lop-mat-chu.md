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

Trục 1 — mọi kiểu tách `splitKindOf` trả (`column-facts.ts:73`), mỗi kiểu một dòng tệp; từ vòng 4 mỗi kiểu có đủ hai
phần ô cho đi (trục 1b: phần ghi chú, chữ báo bán):

| Kiểu tách | Cột của bài | Ô | Ghi vào đâu |
| --- | --- | --- | --- |
| `closed` | Loại căn | «Căn hộ, chủ k nghe máy», «Căn hộ, đã bán» (vòng 4) | lô thường |
| `free` | Pháp lý | «Sổ hồng, chủ k nghe máy», «Sổ hồng, đã bán» (vòng 4) | lô thường |
| `field` (trường mới chữ) | Tầm nhìn riêng | «view sông, chủ k nghe máy», «view sông, đã bán» | lô cuối |
| `field` (trường mới số) | Số đo riêng | «85, view sông», «90, đã bán» | lô cuối |
| `field` (trường mới ngày) | Ngày hẹn riêng | «12/11/2026, chủ k nghe máy» (vòng 4), «12/11/2026, đã bán» | lô cuối |
| `field` (trường mới chọn) | Hạng riêng | «Loại A, chủ k nghe máy», «Loại B, đã bán» | lô cuối |
| `field` (trường mới có/không) | Có sổ riêng | «Có, chủ k nghe máy», «Không, đã bán» | lô cuối |

(`null` — cột không tách — là nhánh «Không tách» của bảng trên, đọc như trước NT-C3.)

Trục 2 — mọi nhánh đi của ghi chú: `cot` (cột ghi chú của tệp thành trường mới), `truong` (công ty đã có trường «Ghi chú»,
tệp không có cột), `khong` (không cột, không trường: `note-no-field`), `dai` (cột ghi chú đã gần đầy: `note-too-long`).

Trục 3 — dòng của bài nằm ở lô thường (`dau`: lô 0 của hai lô) hay ở lô cuối (`cuoi`: lô 1, sau 200 dòng bỏ ra).

Cách đếm (vòng 2): 7 kiểu × 4 nơi đi × 2 lô = **56 ô**. Đếm lại ở vòng 4: con số ấy bỏ qua trục phần ô cho đi. Bài vòng
2 có 11 dòng thử × 8 ca = 88 assert, phủ 11 trong 14 cặp kiểu × phần; ba cặp thiếu (tập đóng × chữ báo bán, chữ tự do ×
chữ báo bán, ngày riêng × phần ghi chú). Nay: 7 kiểu × 2 phần × 4 nơi đi × 2 lô = **112 ô**, đúng 14 dòng thử × 8 ca,
mỗi dòng một `expect.soft`. 24 ô mới (3 dòng × 8 ca) **chưa chạy, chạy ở lượt thử luật 42**; 88 ô cũ xanh ở vòng 2.
Đoạn dưới đây (kết quả, cặp phá, bảng từng ô) là của vòng 2, trên 56 ô kiểu × nơi đi × lô.

Một lần Nạp (một ca `it.each`, 8 ca) gom đủ 7 kiểu ở một nơi đi và một lô: mỗi kiểu là một hay hai dòng của tệp mẫu (11 dòng thử và một dòng thường), dòng thử ở lô thường là dòng 0–10, ở lô cuối
là dòng 200–210 (200 dòng bỏ ra đứng trước). Mỗi dòng thử là một `expect.soft` riêng mang tên kiểu, ô, nơi đi và lô, nên
một lần đỏ gọi đúng ô.

Kết quả: **56/56 ô xanh** (8/8 ca, mỗi ca 11 assert dòng).

Cặp phá, quy về ô (số ô đỏ trên 56; liệt từng ô ở cột cuối bảng dưới):

| Phá | Ô đỏ | Kiểu bị bắt | Đọc thế nào |
| --- | --- | --- | --- |
| B1 — `keepNoteWhole` trả lại `asksAs(rule.whole)` (lỗi vòng 1) | 8/56 | `closed`, `free` × `khong`, `dai` × 2 lô | chữ mất khi ghi chú không có chỗ |
| B2 — lô cuối bỏ cách tách, đọc mọi ô trường mới nguyên cả ô | 32/56 | `field/text`, `field/number`, `field/date`, `field/single_select` × 4 nơi × 2 lô | lô cuối khác bản xem trước |
| B3 — bỏ luật đọc nguyên cả ô ở lô cuối (`fileNoteRulesOf`) | 0/56 | — | kiểu `field` không bao giờ có phần ghi chú (`split-cell.ts:149`, `read = []`, ghi chú rỗng), nên luật ấy chưa đổi ô nào; giữ để một luật ở một chỗ |
| B4 — lô cuối bỏ câu trả lời của người (`choice` rỗng) | 16/56 | `field/number`, `field/single_select` × 4 × 2 | câu trả lời theo khoá cả ô phải tới tin |

Ô không thể xảy ra, và bài chứng nó:
- Kiểu `field` (mọi trường mới) × nơi đi bất kỳ: «phần vào ghi chú» không xảy ra — B3 xanh 56/56 và mọi ô `field/*` của
  bảng đọc ghi chú đúng bằng chữ tệp đã ghi (không thêm phần nào). Với `khong`/`dai` vì thế không có ô trường mới nào
  «đọc nguyên vì ghi chú không có chỗ».
- `field/boolean`: không cặp phá nào làm đỏ, vì ô có/không đọc theo chữ đầu (`guess.ts:63`, `readYesNo`, từ hàng 11
  `2822af696`) dù tách hay không — B2 và B4 xanh ở 8/8 ô của kiểu này chứng điều đó. Chữ sau chữ đầu («chủ k nghe máy»)
  không vào đâu: đó là cách đọc có từ trước NT-C3, ghi ở Ngoài-A dưới đây.

| # | Kiểu tách | Ghi chú đi | Lô | Lần Nạp (ca it.each) | Dòng tệp | Kết quả đọc lại tin | Cặp phá đỏ ở ô này |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `closed` | cột ghi chú của tệp | lô thường (lô 0 của 2) | «note home «cot», rows in the dau batch» | 0 «Căn hộ, chủ k nghe máy» | tách: phần đọc vào trường, «chủ k nghe máy» vào ghi chú | — |
| 2 | `closed` | cột ghi chú của tệp | lô cuối (lô 1 của 2) | «note home «cot», rows in the cuoi batch» | 200 «Căn hộ, chủ k nghe máy» | tách: phần đọc vào trường, «chủ k nghe máy» vào ghi chú | — |
| 3 | `closed` | trường «Ghi chú» của công ty | lô thường (lô 0 của 2) | «note home «truong», rows in the dau batch» | 0 «Căn hộ, chủ k nghe máy» | tách: phần đọc vào trường, «chủ k nghe máy» vào ghi chú | — |
| 4 | `closed` | trường «Ghi chú» của công ty | lô cuối (lô 1 của 2) | «note home «truong», rows in the cuoi batch» | 200 «Căn hộ, chủ k nghe máy» | tách: phần đọc vào trường, «chủ k nghe máy» vào ghi chú | — |
| 5 | `closed` | không chỗ (`note-no-field`) | lô thường (lô 0 của 2) | «note home «khong», rows in the dau batch» | 0 «Căn hộ, chủ k nghe máy» | đọc nguyên cả ô như trước NT-C3 (trả lời theo khoá cả ô thì ghi được) | B1 |
| 6 | `closed` | không chỗ (`note-no-field`) | lô cuối (lô 1 của 2) | «note home «khong», rows in the cuoi batch» | 200 «Căn hộ, chủ k nghe máy» | đọc nguyên cả ô như trước NT-C3 (trả lời theo khoá cả ô thì ghi được) | B1 |
| 7 | `closed` | quá dài (`note-too-long`) | lô thường (lô 0 của 2) | «note home «dai», rows in the dau batch» | 0 «Căn hộ, chủ k nghe máy» | đọc nguyên cả ô như trước NT-C3 (trả lời theo khoá cả ô thì ghi được) | B1 |
| 8 | `closed` | quá dài (`note-too-long`) | lô cuối (lô 1 của 2) | «note home «dai», rows in the cuoi batch» | 200 «Căn hộ, chủ k nghe máy» | đọc nguyên cả ô như trước NT-C3 (trả lời theo khoá cả ô thì ghi được) | B1 |
| 9 | `free` | cột ghi chú của tệp | lô thường (lô 0 của 2) | «note home «cot», rows in the dau batch» | 1 «Sổ hồng, chủ k nghe máy» | tách: phần đọc vào trường, «chủ k nghe máy» vào ghi chú | — |
| 10 | `free` | cột ghi chú của tệp | lô cuối (lô 1 của 2) | «note home «cot», rows in the cuoi batch» | 201 «Sổ hồng, chủ k nghe máy» | tách: phần đọc vào trường, «chủ k nghe máy» vào ghi chú | — |
| 11 | `free` | trường «Ghi chú» của công ty | lô thường (lô 0 của 2) | «note home «truong», rows in the dau batch» | 1 «Sổ hồng, chủ k nghe máy» | tách: phần đọc vào trường, «chủ k nghe máy» vào ghi chú | — |
| 12 | `free` | trường «Ghi chú» của công ty | lô cuối (lô 1 của 2) | «note home «truong», rows in the cuoi batch» | 201 «Sổ hồng, chủ k nghe máy» | tách: phần đọc vào trường, «chủ k nghe máy» vào ghi chú | — |
| 13 | `free` | không chỗ (`note-no-field`) | lô thường (lô 0 của 2) | «note home «khong», rows in the dau batch» | 1 «Sổ hồng, chủ k nghe máy» | đọc nguyên cả ô như trước NT-C3 | B1 |
| 14 | `free` | không chỗ (`note-no-field`) | lô cuối (lô 1 của 2) | «note home «khong», rows in the cuoi batch» | 201 «Sổ hồng, chủ k nghe máy» | đọc nguyên cả ô như trước NT-C3 | B1 |
| 15 | `free` | quá dài (`note-too-long`) | lô thường (lô 0 của 2) | «note home «dai», rows in the dau batch» | 1 «Sổ hồng, chủ k nghe máy» | đọc nguyên cả ô như trước NT-C3; ghi chú giữ chữ tệp | B1 |
| 16 | `free` | quá dài (`note-too-long`) | lô cuối (lô 1 của 2) | «note home «dai», rows in the cuoi batch» | 201 «Sổ hồng, chủ k nghe máy» | đọc nguyên cả ô như trước NT-C3; ghi chú giữ chữ tệp | B1 |
| 17 | `field/text` | cột ghi chú của tệp | lô thường (lô 0 của 2) | «note home «cot», rows in the dau batch» | 2 «view sông, chủ k nghe máy», 3 «view sông, đã bán» | không phần nào vào ghi chú: dòng có chữ báo bán tách, phần còn lại vào trường; dòng không có chữ báo bán đọc nguyên cả ô (trả lời theo khoá cả ô) | B2 |
| 18 | `field/text` | cột ghi chú của tệp | lô cuối (lô 1 của 2) | «note home «cot», rows in the cuoi batch» | 202 «view sông, chủ k nghe máy», 203 «view sông, đã bán» | không phần nào vào ghi chú: dòng có chữ báo bán tách, phần còn lại vào trường; dòng không có chữ báo bán đọc nguyên cả ô (trả lời theo khoá cả ô) | B2 |
| 19 | `field/text` | trường «Ghi chú» của công ty | lô thường (lô 0 của 2) | «note home «truong», rows in the dau batch» | 2 «view sông, chủ k nghe máy», 3 «view sông, đã bán» | không phần nào vào ghi chú: dòng có chữ báo bán tách, phần còn lại vào trường; dòng không có chữ báo bán đọc nguyên cả ô (trả lời theo khoá cả ô) | B2 |
| 20 | `field/text` | trường «Ghi chú» của công ty | lô cuối (lô 1 của 2) | «note home «truong», rows in the cuoi batch» | 202 «view sông, chủ k nghe máy», 203 «view sông, đã bán» | không phần nào vào ghi chú: dòng có chữ báo bán tách, phần còn lại vào trường; dòng không có chữ báo bán đọc nguyên cả ô (trả lời theo khoá cả ô) | B2 |
| 21 | `field/text` | không chỗ (`note-no-field`) | lô thường (lô 0 của 2) | «note home «khong», rows in the dau batch» | 2 «view sông, chủ k nghe máy», 3 «view sông, đã bán» | không phần nào vào ghi chú: dòng có chữ báo bán tách, phần còn lại vào trường; dòng không có chữ báo bán đọc nguyên cả ô (trả lời theo khoá cả ô) | B2 |
| 22 | `field/text` | không chỗ (`note-no-field`) | lô cuối (lô 1 của 2) | «note home «khong», rows in the cuoi batch» | 202 «view sông, chủ k nghe máy», 203 «view sông, đã bán» | không phần nào vào ghi chú: dòng có chữ báo bán tách, phần còn lại vào trường; dòng không có chữ báo bán đọc nguyên cả ô (trả lời theo khoá cả ô) | B2 |
| 23 | `field/text` | quá dài (`note-too-long`) | lô thường (lô 0 của 2) | «note home «dai», rows in the dau batch» | 2 «view sông, chủ k nghe máy», 3 «view sông, đã bán» | không phần nào vào ghi chú: dòng có chữ báo bán tách, phần còn lại vào trường; dòng không có chữ báo bán đọc nguyên cả ô (trả lời theo khoá cả ô) | B2 |
| 24 | `field/text` | quá dài (`note-too-long`) | lô cuối (lô 1 của 2) | «note home «dai», rows in the cuoi batch» | 202 «view sông, chủ k nghe máy», 203 «view sông, đã bán» | không phần nào vào ghi chú: dòng có chữ báo bán tách, phần còn lại vào trường; dòng không có chữ báo bán đọc nguyên cả ô (trả lời theo khoá cả ô) | B2 |
| 25 | `field/number` | cột ghi chú của tệp | lô thường (lô 0 của 2) | «note home «cot», rows in the dau batch» | 4 «85, view sông», 5 «90, đã bán» | không phần nào vào ghi chú: dòng có chữ báo bán tách, phần còn lại vào trường; dòng không có chữ báo bán đọc nguyên cả ô (trả lời theo khoá cả ô) | B2, B4 |
| 26 | `field/number` | cột ghi chú của tệp | lô cuối (lô 1 của 2) | «note home «cot», rows in the cuoi batch» | 204 «85, view sông», 205 «90, đã bán» | không phần nào vào ghi chú: dòng có chữ báo bán tách, phần còn lại vào trường; dòng không có chữ báo bán đọc nguyên cả ô (trả lời theo khoá cả ô) | B2, B4 |
| 27 | `field/number` | trường «Ghi chú» của công ty | lô thường (lô 0 của 2) | «note home «truong», rows in the dau batch» | 4 «85, view sông», 5 «90, đã bán» | không phần nào vào ghi chú: dòng có chữ báo bán tách, phần còn lại vào trường; dòng không có chữ báo bán đọc nguyên cả ô (trả lời theo khoá cả ô) | B2, B4 |
| 28 | `field/number` | trường «Ghi chú» của công ty | lô cuối (lô 1 của 2) | «note home «truong», rows in the cuoi batch» | 204 «85, view sông», 205 «90, đã bán» | không phần nào vào ghi chú: dòng có chữ báo bán tách, phần còn lại vào trường; dòng không có chữ báo bán đọc nguyên cả ô (trả lời theo khoá cả ô) | B2, B4 |
| 29 | `field/number` | không chỗ (`note-no-field`) | lô thường (lô 0 của 2) | «note home «khong», rows in the dau batch» | 4 «85, view sông», 5 «90, đã bán» | không phần nào vào ghi chú: dòng có chữ báo bán tách, phần còn lại vào trường; dòng không có chữ báo bán đọc nguyên cả ô (trả lời theo khoá cả ô) | B2, B4 |
| 30 | `field/number` | không chỗ (`note-no-field`) | lô cuối (lô 1 của 2) | «note home «khong», rows in the cuoi batch» | 204 «85, view sông», 205 «90, đã bán» | không phần nào vào ghi chú: dòng có chữ báo bán tách, phần còn lại vào trường; dòng không có chữ báo bán đọc nguyên cả ô (trả lời theo khoá cả ô) | B2, B4 |
| 31 | `field/number` | quá dài (`note-too-long`) | lô thường (lô 0 của 2) | «note home «dai», rows in the dau batch» | 4 «85, view sông», 5 «90, đã bán» | không phần nào vào ghi chú: dòng có chữ báo bán tách, phần còn lại vào trường; dòng không có chữ báo bán đọc nguyên cả ô (trả lời theo khoá cả ô) | B2, B4 |
| 32 | `field/number` | quá dài (`note-too-long`) | lô cuối (lô 1 của 2) | «note home «dai», rows in the cuoi batch» | 204 «85, view sông», 205 «90, đã bán» | không phần nào vào ghi chú: dòng có chữ báo bán tách, phần còn lại vào trường; dòng không có chữ báo bán đọc nguyên cả ô (trả lời theo khoá cả ô) | B2, B4 |
| 33 | `field/date` | cột ghi chú của tệp | lô thường (lô 0 của 2) | «note home «cot», rows in the dau batch» | 6 «12/11/2026, đã bán» | không phần nào vào ghi chú: tách theo chữ báo bán, ngày vào trường | B2 |
| 34 | `field/date` | cột ghi chú của tệp | lô cuối (lô 1 của 2) | «note home «cot», rows in the cuoi batch» | 206 «12/11/2026, đã bán» | không phần nào vào ghi chú: tách theo chữ báo bán, ngày vào trường | B2 |
| 35 | `field/date` | trường «Ghi chú» của công ty | lô thường (lô 0 của 2) | «note home «truong», rows in the dau batch» | 6 «12/11/2026, đã bán» | không phần nào vào ghi chú: tách theo chữ báo bán, ngày vào trường | B2 |
| 36 | `field/date` | trường «Ghi chú» của công ty | lô cuối (lô 1 của 2) | «note home «truong», rows in the cuoi batch» | 206 «12/11/2026, đã bán» | không phần nào vào ghi chú: tách theo chữ báo bán, ngày vào trường | B2 |
| 37 | `field/date` | không chỗ (`note-no-field`) | lô thường (lô 0 của 2) | «note home «khong», rows in the dau batch» | 6 «12/11/2026, đã bán» | không phần nào vào ghi chú: tách theo chữ báo bán, ngày vào trường | B2 |
| 38 | `field/date` | không chỗ (`note-no-field`) | lô cuối (lô 1 của 2) | «note home «khong», rows in the cuoi batch» | 206 «12/11/2026, đã bán» | không phần nào vào ghi chú: tách theo chữ báo bán, ngày vào trường | B2 |
| 39 | `field/date` | quá dài (`note-too-long`) | lô thường (lô 0 của 2) | «note home «dai», rows in the dau batch» | 6 «12/11/2026, đã bán» | không phần nào vào ghi chú: tách theo chữ báo bán, ngày vào trường | B2 |
| 40 | `field/date` | quá dài (`note-too-long`) | lô cuối (lô 1 của 2) | «note home «dai», rows in the cuoi batch» | 206 «12/11/2026, đã bán» | không phần nào vào ghi chú: tách theo chữ báo bán, ngày vào trường | B2 |
| 41 | `field/single_select` | cột ghi chú của tệp | lô thường (lô 0 của 2) | «note home «cot», rows in the dau batch» | 7 «Loại A, chủ k nghe máy», 8 «Loại B, đã bán» | không phần nào vào ghi chú: dòng có chữ báo bán tách, phần còn lại vào trường; dòng không có chữ báo bán đọc nguyên cả ô (trả lời theo khoá cả ô) | B2, B4 |
| 42 | `field/single_select` | cột ghi chú của tệp | lô cuối (lô 1 của 2) | «note home «cot», rows in the cuoi batch» | 207 «Loại A, chủ k nghe máy», 208 «Loại B, đã bán» | không phần nào vào ghi chú: dòng có chữ báo bán tách, phần còn lại vào trường; dòng không có chữ báo bán đọc nguyên cả ô (trả lời theo khoá cả ô) | B2, B4 |
| 43 | `field/single_select` | trường «Ghi chú» của công ty | lô thường (lô 0 của 2) | «note home «truong», rows in the dau batch» | 7 «Loại A, chủ k nghe máy», 8 «Loại B, đã bán» | không phần nào vào ghi chú: dòng có chữ báo bán tách, phần còn lại vào trường; dòng không có chữ báo bán đọc nguyên cả ô (trả lời theo khoá cả ô) | B2, B4 |
| 44 | `field/single_select` | trường «Ghi chú» của công ty | lô cuối (lô 1 của 2) | «note home «truong», rows in the cuoi batch» | 207 «Loại A, chủ k nghe máy», 208 «Loại B, đã bán» | không phần nào vào ghi chú: dòng có chữ báo bán tách, phần còn lại vào trường; dòng không có chữ báo bán đọc nguyên cả ô (trả lời theo khoá cả ô) | B2, B4 |
| 45 | `field/single_select` | không chỗ (`note-no-field`) | lô thường (lô 0 của 2) | «note home «khong», rows in the dau batch» | 7 «Loại A, chủ k nghe máy», 8 «Loại B, đã bán» | không phần nào vào ghi chú: dòng có chữ báo bán tách, phần còn lại vào trường; dòng không có chữ báo bán đọc nguyên cả ô (trả lời theo khoá cả ô) | B2, B4 |
| 46 | `field/single_select` | không chỗ (`note-no-field`) | lô cuối (lô 1 của 2) | «note home «khong», rows in the cuoi batch» | 207 «Loại A, chủ k nghe máy», 208 «Loại B, đã bán» | không phần nào vào ghi chú: dòng có chữ báo bán tách, phần còn lại vào trường; dòng không có chữ báo bán đọc nguyên cả ô (trả lời theo khoá cả ô) | B2, B4 |
| 47 | `field/single_select` | quá dài (`note-too-long`) | lô thường (lô 0 của 2) | «note home «dai», rows in the dau batch» | 7 «Loại A, chủ k nghe máy», 8 «Loại B, đã bán» | không phần nào vào ghi chú: dòng có chữ báo bán tách, phần còn lại vào trường; dòng không có chữ báo bán đọc nguyên cả ô (trả lời theo khoá cả ô) | B2, B4 |
| 48 | `field/single_select` | quá dài (`note-too-long`) | lô cuối (lô 1 của 2) | «note home «dai», rows in the cuoi batch» | 207 «Loại A, chủ k nghe máy», 208 «Loại B, đã bán» | không phần nào vào ghi chú: dòng có chữ báo bán tách, phần còn lại vào trường; dòng không có chữ báo bán đọc nguyên cả ô (trả lời theo khoá cả ô) | B2, B4 |
| 49 | `field/boolean` | cột ghi chú của tệp | lô thường (lô 0 của 2) | «note home «cot», rows in the dau batch» | 9 «Có, chủ k nghe máy», 10 «Không, đã bán» | dòng có chữ báo bán tách, phần còn lại vào trường; dòng không có chữ báo bán đọc theo chữ đầu (hàng 11, xem Ngoài-A) | — |
| 50 | `field/boolean` | cột ghi chú của tệp | lô cuối (lô 1 của 2) | «note home «cot», rows in the cuoi batch» | 209 «Có, chủ k nghe máy», 210 «Không, đã bán» | dòng có chữ báo bán tách, phần còn lại vào trường; dòng không có chữ báo bán đọc theo chữ đầu (hàng 11, xem Ngoài-A) | — |
| 51 | `field/boolean` | trường «Ghi chú» của công ty | lô thường (lô 0 của 2) | «note home «truong», rows in the dau batch» | 9 «Có, chủ k nghe máy», 10 «Không, đã bán» | dòng có chữ báo bán tách, phần còn lại vào trường; dòng không có chữ báo bán đọc theo chữ đầu (hàng 11, xem Ngoài-A) | — |
| 52 | `field/boolean` | trường «Ghi chú» của công ty | lô cuối (lô 1 của 2) | «note home «truong», rows in the cuoi batch» | 209 «Có, chủ k nghe máy», 210 «Không, đã bán» | dòng có chữ báo bán tách, phần còn lại vào trường; dòng không có chữ báo bán đọc theo chữ đầu (hàng 11, xem Ngoài-A) | — |
| 53 | `field/boolean` | không chỗ (`note-no-field`) | lô thường (lô 0 của 2) | «note home «khong», rows in the dau batch» | 9 «Có, chủ k nghe máy», 10 «Không, đã bán» | dòng có chữ báo bán tách, phần còn lại vào trường; dòng không có chữ báo bán đọc theo chữ đầu (hàng 11, xem Ngoài-A) | — |
| 54 | `field/boolean` | không chỗ (`note-no-field`) | lô cuối (lô 1 của 2) | «note home «khong», rows in the cuoi batch» | 209 «Có, chủ k nghe máy», 210 «Không, đã bán» | dòng có chữ báo bán tách, phần còn lại vào trường; dòng không có chữ báo bán đọc theo chữ đầu (hàng 11, xem Ngoài-A) | — |
| 55 | `field/boolean` | quá dài (`note-too-long`) | lô thường (lô 0 của 2) | «note home «dai», rows in the dau batch» | 9 «Có, chủ k nghe máy», 10 «Không, đã bán» | dòng có chữ báo bán tách, phần còn lại vào trường; dòng không có chữ báo bán đọc theo chữ đầu (hàng 11, xem Ngoài-A) | — |
| 56 | `field/boolean` | quá dài (`note-too-long`) | lô cuối (lô 1 của 2) | «note home «dai», rows in the cuoi batch» | 209 «Có, chủ k nghe máy», 210 «Không, đã bán» | dòng có chữ báo bán tách, phần còn lại vào trường; dòng không có chữ báo bán đọc theo chữ đầu (hàng 11, xem Ngoài-A) | — |

## Soát độc lập (vòng 2, trước vòng 3; tác tử code-reviewer, đề «tìm đường mất chữ»)

Người soát đọc riêng diff `origin/main...HEAD -- src/modules/imports/` và hợp đồng (AC-2, AC-3), chạy thử ở mức
`markTable`/`planSplit`/`fileNoteRulesOf`, không đọc kết luận của A.

| Phát hiện | Mức | Xử lý |
| --- | --- | --- |
| Nhận đề xuất bán ghi đè lý do ngừng tệp đã ghi («Chủ đổi ý» → `sold_elsewhere`), `table.ts` khối đề xuất, `store.ts` ghi `withdrawnReason` | vừa–cao, AC-3 | **Lỗi, đã sửa**: dòng có lý do khác `sold_elsewhere` là dòng nói khác, ô trạng thái hỏi riêng, máy không chọn. Bài `tests/nhap-tep-tach-o-ghi.test.ts` «a yes leaves a row whose reason column says otherwise as the file wrote it, and shows both»: đỏ trước bản sửa, xanh sau |
| Bỏ hay chưa trả lời đề xuất thì chữ báo bán không ở trường, ghi chú hay trạng thái; tháng trong «đã bán T11» mất kể cả khi nhận | thấp | Đúng hợp đồng (AC-2 kể đề xuất trạng thái là một nơi đến; AC-3). Ghi Ngoài-B cho chủ quyết |
| Số ô «đã cọc» chỉ đếm dòng được tạo (dòng đã có tin, dòng bỏ ra không đếm) | thấp | Đúng ý: dòng không nhập không ghi gì. Không đổi |
| `learnAtEnd` gọi `fileNoteRulesOf` với lớp đọc sau khi tạo trường mới, nơi đi có thể khác lô thường | thấp, tiềm ẩn | Không mất chữ hôm nay: chỉ dùng `whole` cho cột trường mới, mà kiểu `field` không có phần ghi chú (B3). Ghi lại để bản sau giữ |
| Đã soát mà không thấy lỗi: dấu phân cách và phần (`restOf` giữ «1,5 tỷ»), khớp ghi chú giữa xem trước và lô cuối (ô 495 ký tự), khoá câu trả lời, dữ kiện cột qua nhiều lô (`rowOffset`), luật 500 ký tự, dòng bỏ ra / đã có tin / mã lặp | — | — |

## Ngoài hợp đồng (cho Cổng Bằng chứng)

- **Ngoài-A** — ô trường mới có/không đọc theo chữ đầu (`readYesNo`, hàng 11): «Có, chủ k nghe máy» ghi `true`, phần
  sau mất. Có từ trước NT-C3, ô không tách. Khuyến nghị: mở hợp đồng mới.
- **Ngoài-B** — chữ báo bán khi đề xuất bị bỏ hay chưa trả lời chỉ còn ở hồ sơ ô của lần nhập; «T11» trong «đã bán T11»
  không vào tin. Khuyến nghị: ghi Known limits.

## Còn mở

- Màn không còn nói vì sao một ô không tách khi ghi chú không có chỗ đi: ô hiện y như trước NT-C3. Lý do vẫn có ở `noteRule`
  (`note-no-field`, `note-too-long`) nhưng không màn nào đọc.

## Ô bị thay sau khi tách (vòng 3, t3)

Hình lỗi: một luật của dòng thay ô đã tách bằng ô mới không mang `split`, trước lúc `markTable` đọc ghi chú và đề xuất
của dòng (`splitOutcome`), nên phần ghi chú, chữ báo bán và «đã cọc» của ô không tới đâu. Quét mọi chỗ gán `row[i] =`
trong `src/modules/imports/table.ts` (lệnh: `grep -n "row\[[a-zA-Z]*\] = " src/modules/imports/table.ts`):

| Chỗ thay ô | Trước hay sau khi đọc ghi chú | Mất chữ? | Vì sao |
| --- | --- | --- | --- |
| `keepNoteWhole` | trước | không | đọc nguyên ô như trước NT-C3: chữ còn nguyên trong trường (bảng quét 56 ô) |
| Trạng thái cần lý do / trả lời theo dòng | trước | **có → đã sửa** | `keepingParts` mang `split` và `deposit` sang ô thay |
| `duplicate-unit` | trước | không | dòng không được tạo; Q10: chỉ dòng được tạo mang ghi chú |
| `already-listed` | trước | không | như trên |
| `contestedStatus` (đề xuất bị dòng nói khác, người trả lời dòng) | sau | chữ không mất; **bản xem trước mất nhóm tách và «đã cọc» → đã sửa** | ghi chú và đề xuất đã đọc xong, nhưng ô thay mất `split`/`deposit` nên số «đã cọc» tụt và nhóm tách biến khỏi màn; soát độc lập vòng 4 bắt, quét cũ của A chỉ xét ghi chú. Sửa: `keepingParts` ở chỗ gọi; bài «a status cell against a yes keeps its parts once the person answers the row», 3 ca, phá → 3 đỏ |

Bài: `tests/nhap-tep-tach-o-ghi.test.ts` «a status cell a row rule replaces keeps the parts of its split (S4 round 3,
t3)» — ghi chú khi «status-needs» và khi «chosen», chữ báo bán vẫn thành đề xuất, «đã cọc» vẫn đếm, và một ca đối
chứng. Phá `keepingParts` (trả ô thay nguyên): 4 đỏ, đối chứng xanh. Bên ghi: `tests/db/nhap-tep-tach-o.db.test.ts`
«a status cell a row rule replaces («%s») still writes its note part», chạy ở lượt thử luật 42.
