# Review findings: nap-tep-co-khong-doc-dung-nghia (round 1)

## Trong hợp đồng

- **Chữ tên trường nối bằng «và» hay «–» vẫn rơi vào ghi chú; ô phủ định cho ghi chú ngược nghĩa (trái AC-5 và luật ontology của chính hàng này)** — `src/modules/imports/guess.ts:149` · high · AC: AC-5
  readYesNoPart so chữ của ô với tên trường bằng YES_NO_CUT (guess.ts:80, chỉ gồm khoảng trắng và , . ; : / -). Hàm splitCell lại cắt ô theo danh sách khác: CUTS, DASHES gồm «–» «—», và chữ «và» (split-cell.ts:20-24). Hai danh sách dấu tách lệch nhau. Khi ô nối bằng «và» hay «–» mà tên trường không có đúng chữ ấy, `left.every(names)` sai. Nhánh đọc trọn ô ở planYesNo vì thế không khớp, ô bị cắt, và chữ của tên trường thành ghi chú.  Đã chạy markTable thật trên HEAD, trường có sẵn và có trường Ghi chú: - «không điện và nước» ở trường «Điện/nước»: giá trị false, ghi chú «nước». - «chưa có ảnh và video» ở «Có ảnh/video»: giá trị false, ghi chú «video». - «có điện – nước» ở «Điện và nước»: giá trị true, ghi chú «nước».  Hai ca đầu có ghi chú nói ngược ô gốc, đúng lỗi mà hàng này mở ra để sửa, và không có câu hỏi nào cho người nạp. Kết quả trái AC-5 («mọi chữ của ô sau từ có/không đều có trong tên trường, dù ô có dấu tách … không cắt, không ghi chú»). Nó cũng trái câu mới trong ontology/entities/ImportRun.yaml («the note never says the opposite of the cell») và câu mới trong wiki/entities/import-run.md («kể cả khi tên trường có «/», «,» hay «và»»).  Ma trận E1 không thấy lỗi vì mỗi ô AC-5 dùng cùng dấu nối với tên trường («có điện và nước» chỉ thử ở «Điện và nước»). Kho yêu cầu mỗi luật nằm ở đúng một chỗ (AGENTS.md); luật dấu tách nên dùng chung với splitCell.
- **«đã – cọc» (gạch dài) vẫn đọc thành có, ghi chú chỉ còn «cọc»** — `src/modules/imports/guess.ts:144` · medium · AC: AC-3
  Cùng gốc với phát hiện trên: wordsOfCell và YES_NO_CUT không coi «–» «—» là dấu tách, trong khi DASHES của split-cell.ts có, vì Word và Excel tự đổi «-» thành gạch dài. Với «đã – cọc», chữ đứng sau «đã» là «–», nên dealWordsAt trả 0 và nhánh noAnswer không chạy. Sau đó splitCell cắt ô thành «đã» và «cọc».  Đã chạy markTable ở trường «Chính chủ»: «đã – cọc» ra giá trị true và ghi chú «cọc». Còn «đã - cọc» với gạch ngắn ra trường trống và ghi chú cả ô (đo bằng planSplit). Ma trận E1 đã ký đáp án cho vị trí «đã × deal × mark» là null và ghi chú cả ô, nhưng chỉ thử dấu phẩy. Vì vậy trường vẫn nhận «có» mà người nạp không viết, trái AC-3.
- **A word that only folds to «có/rồi/đã» («có đá», «có cỏ», «không cổ») is swallowed as a repeated answer and lost silently (regression, AC-7)** — `src/modules/imports/guess.ts:117` · high · AC: AC-7
  againAfter compares fold(w.text) with YES_AGAIN {co, roi, da} / NO_AGAIN {co}. fold strips every accent, so different Vietnamese words count as «the same answer again»: đá, cỏ, cổ, cô, cờ, rơi. They go into `read`, `rest` loses them, and the cell gives no note, no question and no box on step 3.  Reproduced with the real markTable (company has a «Ghi chú» field), HEAD against base 6d751a4f5: - «có đá» in «Mặt bếp»: base value=true, note «đá»; HEAD value=true, no note. - «có cỏ» in «Sân vườn»: base note «cỏ»; HEAD no note. - «không cổ» in «Chính chủ»: base note «cổ»; HEAD no note. - «có cô giữ chìa» in «Chính chủ»: base note «cô giữ chìa»; HEAD note «giữ chìa», so who holds the key is lost.  This breaks AC-7 (every word of the cell must land somewhere; only real same-answer words are exempt). The E2 word counter cannot see it, because its own AGAIN list also compares folded words (tests/nhap-tep-co-khong-doc-dung-nghia.test.ts, wordsWrong). The same diff already handles this kind of collision for deal words with NO_DEAL_WORDS («bàn», «thuế»), but not here. Fix: accept a word as a repeat only when it is written «có»/«rồi»/«đã» or has no accents at all («co», «roi», «da»).
- **The «đã» + deal word guard compares the field name without accents, so «Ban công», «Đã bàn giao» and «Đã đóng thuế» still read a sold or rented unit as «có» (AC-3)** — `src/modules/imports/guess.ts:144` · medium · AC: AC-3
  The new guard returns «no answer» only when some deal word is not in the field's name, but `inName` tests named.has(fold(bareWord(w.text))). «bán» then matches «Ban» or «bàn», and «thuê» matches «thuế», so the guard is skipped although the field's name does not hold the deal word.  Reproduced with markTable at HEAD: - «đã bán cho khách quen» in «Đã bàn giao»: value=true, note «bán cho khách quen». - «đã bán cho khách quen» in «Ban công»: value=true, note «bán cho khách quen». - «đã thuê» in «Đã đóng thuế»: value=true, no note and no question. - «đã thuê đến T12» in «Đã đóng thuế»: value=true, note «thuê đến T12». - Control, «đã bán cho khách quen» in «Chính chủ»: value=null, whole cell in the note, as AC-3 asks.  AC-3 requires an empty field and the whole cell in the note when the name does not have that word. These cells gave the same wrong yes at the base commit; the new rule was meant to stop it and misses these common yes-or-no field names. dealWordsAt already treats «bàn» and «thuế» as different words on the cell side (NO_DEAL_WORDS), but the name side does not. No test covers a field name that collides this way. Fix: compare the deal words with the name's words accent-aware, falling back to folded text only when one side is written without accents.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **readYesNo giữ luật cũ, lệch với readYesNoPart; chú thích «same rule» nay sai**
  Người dùng thấy gì: Một cột chỉ gồm các ô như «đã cọc», «đã thuê», «N/A» vẫn có thể được gợi ý là cột có/không, dù khi nạp thì các ô ấy để trống trường.
  Căn cứ: Hậu quả nhẹ vì chỉ là gợi ý kiểu cột người nạp đổi được, chữ của ô vẫn giữ ở ghi chú và không lộ dữ liệu.
  file: `src/modules/imports/guess.ts`
  severity: low
  Đề xuất: known-limits

- **Hình 5 (tuyên quét lớp, chỉ chạy một phần): E5 đếm 15 tệp bài đã ký nhưng không chạy lại hai tệp tests/db**
  Người dùng thấy gì: Phần kiểm lại các đáp án đã ký không chạy hai nhóm bài ghi vào tin thật, nên một sai lệch ở đó có thể không bị phát hiện trong đợt nghiệm thu này dù báo cáo đếm đủ.
  Căn cứ: Người dùng chưa gặp lỗi nào từ việc này và không có dữ liệu bị lộ, nhưng người ký nên biết con số đã đếm lớn hơn số đã thật sự chạy lại.
  file: `_acceptance/nap-tep-co-khong-doc-dung-nghia/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **Hình 3 (ghim chuỗi có mặt, lời hứa là quan hệ ô với lô): chiều đỏ của E3 không chứng minh lô cuối**
  Người dùng thấy gì: Chưa có bằng chứng rằng phép kiểm sẽ báo động nếu riêng đợt nạp cuối đọc sai ô có/không.
  Căn cứ: Đây là điểm yếu của phép đo chứ chưa phải lỗi người dùng gặp, không lộ dữ liệu và bổ sung sau không tốn nhiều.
  file: `_acceptance/nap-tep-co-khong-doc-dung-nghia/rang/pha-thu.sh`
  severity: medium
  Đề xuất: known-limits

- **Hình 5 (tuyên quét lớp nhưng chỉ có điểm-case): ma trận E1 tự kiểm 3 trục, trục tên trường và chữ «bán» chỉ có vài ô lẻ**
  Người dùng thấy gì: Một vài tổ hợp tên trường và chữ «bán» chưa được kiểm, dù hiện chạy đúng; sau này nếu hỏng thì có thể không ai được báo.
  Căn cứ: Người dùng hiện không gặp sai gì, không có dữ liệu bị ảnh hưởng và thêm ca kiểm sau này rẻ.
  file: `tests/nhap-tep-co-khong-doc-dung-nghia.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình 4 (assertion âm tính một mình): «never read whole» xanh cả khi hàm trả null hoặc trả sai giá trị**
  Người dùng thấy gì: Một phép kiểm cho ô mang hai câu trả lời còn lỏng, nên vài sai lệch ở loại ô này có thể không bị phát hiện sau này.
  Căn cứ: Theo chính phát hiện, kết quả cuối người dùng thấy không đổi, không lộ dữ liệu và siết lại sau này rẻ.
  file: `tests/nhap-tep-co-khong-doc-dung-nghia.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hình 4 (assertion âm tính một mình): «status changed without a person» chỉ loại trừ «Closed», không có đối chứng dương**
  Người dùng thấy gì: Phép kiểm chỉ bảo đảm tin không tự chuyển sang đã đóng; nếu nạp tệp tự đổi tin sang một trạng thái khác thì phép này không báo.
  Căn cứ: Chưa thấy người dùng gặp việc tin tự đổi trạng thái, không lộ dữ liệu và siết phép kiểm sau này rẻ.
  file: `tests/db/nhap-tep-co-khong-doc-dung-nghia.db.test.ts`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
