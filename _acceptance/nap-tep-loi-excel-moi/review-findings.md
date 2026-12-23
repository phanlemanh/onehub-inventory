# Review findings: nap-tep-loi-excel-moi (round 1)

## Trong hợp đồng

- **Ô lỗi ở cột trạng thái vẫn bị hỏi và mất chữ gốc khi mâu thuẫn đến từ cột lý do ngừng** — `src/modules/imports/table.ts:600` · medium · AC: AC-1
  Bản sửa chỉ đặt `written = undefined` khi ô trạng thái là lỗi công thức. `against` (dòng 590) vẫn đúng nếu cột lý do ngừng ghi một lý do khác `sold_elsewhere`. Khi đó dòng 600 gọi `contestedStatus(r, written ?? row[statusAt]!)`, tức đưa chính FORMULA_ERROR_MARK vào và ghi đè dấu của ô lỗi.  Đã chạy markTable thật với dòng [TT-1, «Sổ hồng, đã bán», «#SPILL!», «Chủ đổi ý»], proposals.sold = true, cột 4 ghép vào Listing.withdrawnReason: - Chưa có câu trả lời riêng cho dòng: ô trạng thái thành ask/proposal-against và sinh câu hỏi có raw «#SPILL!». - Trả lời Withdrawn: ô thành fixed/chosen, keptCellsOf trả về [] nên bản ghi lần nạp mất «#SPILL!».  Hành vi này trái AC-1 (ô lỗi không sinh câu hỏi, bản ghi giữ nguyên chữ lỗi) và trái chú thích ngay tại dòng 550-551 («it asks nothing and stays on the record as written»). Lỗi có từ trước diff, nhưng diff nhận đóng nó mà chỉ đóng một nửa. E1 ca (12) và E3 ca (6) không có cột lý do nên không bắt được.
- **Ô trạng thái mang chữ lỗi vẫn bị hỏi, và bản ghi mất chữ lỗi, khi cột lý do ngừng nêu lý do khác** — `src/modules/imports/table.ts:600` · medium · AC: AC-1
  Bản sửa chỉ đặt `written = undefined` khi ô trạng thái là lỗi công thức (dòng 553). `against` còn một vế thứ hai: `reason !== null && reason !== SOLD_ELSEWHERE.withdrawnReason`. Khi vế này đúng, dòng 600 gọi `contestedStatus(r, written ?? row[statusAt]!)` với chính FORMULA_ERROR_MARK, nên ô lỗi bị đổi thành `ask / proposal-against`.  Đã chạy thử markTable với cột Mã căn, Pháp lý, Trạng thái, Lý do ngừng; dòng `TT-1 | Sổ hồng, đã bán | #SPILL! | Chủ đổi ý`; `proposals.sold = true`. Kết quả: - `questions` có {kind:'value', key:'0:2', raw:'#SPILL!', why:'proposal-against'}, tức là máy hỏi người dùng về chữ lỗi. - Lý do giữ chữ của ô là 'proposal-against', không còn là 'formula-error'. - Khi người dùng trả lời câu hỏi bằng một giá trị (thử với cells['0:2'] = Active; lý do ngừng đặt qua lựa chọn giá trị là owner_withdrew), ô thành fixed/chosen và keptCellsOf trả []. Bản ghi lần nạp mất hẳn chữ #SPILL! mà không báo gì.  Trái AC-1 (không sinh câu hỏi, bản ghi giữ nguyên chữ lỗi), trái chú thích ở dòng 550-551 («it asks nothing and stays on the record as written») và quyết định d-20261223T121528Z-19. E1 ca (12) và E3 ca (6) không có cột lý do nên không bắt được. Bảy chữ lỗi cũ cũng bị.
- **Cột số thứ tự có một ô lỗi thành trường mới của sàn, khác với khi ô ấy để trống** — `src/modules/imports/guess.ts:402` · low · AC: AC-5
  AC-5 đòi «cột được đoán y như khi các ô lỗi ấy để trống». Cờ hasErrors lại tắt nhánh `sequence` (và nhánh `empty` ở dòng 395-396), nên kết quả khác nhau.  Đã chạy matchColumns với cột «STT» giá trị 1..14, một ô ở giữa: - Ô ấy để trống: target {skip:true}, why 'sequence', cột bị bỏ. - Ô ấy là #REF!: target {newField:{name:'STT', kind:'number'}}, mark 'fixed', why 'new-field'.  Cột «No» cho kết quả y hệt. Vì mark là 'fixed' nên không có câu hỏi: Áp sẽ tạo trường số «STT» của sàn, chiếm một trong 20 chỗ, và ghi số thứ tự vào mọi tin. Tương tự, cột toàn ô lỗi tạo một trường chữ mới không có giá trị nào.  Đây là lựa chọn có chủ ý trong mã (chú thích ở GuessContext và ca «a running number with an error in it is not dropped» của E1 (7)) để giữ được chữ lỗi. Nhưng nó trái câu chữ AC-5, và hợp đồng cùng sổ quyết định không nêu ngoại lệ này.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Số ô giữ chữ gốc ở Xem trước lệch với số ô ghi thật khi dòng ghép mã có lỗi ở Toà/Tầng mà ô Căn trống**
  Người dùng thấy gì: Khi Toà hoặc Tầng là ô lỗi mà ô Căn để trống, màn Xem trước báo số ô giữ chữ gốc nhiều hơn một ô cho mỗi dòng như vậy so với bản ghi sau khi Áp.
  Căn cứ: Chỉ sai con số hiển thị ở một trường hợp hẹp, không mất hay lộ dữ liệu, và sửa sau không phải đổi dữ liệu đã nạp.
  file: `src/modules/imports/compose.ts`
  severity: low
  Đề xuất: known-limits

- **Số ô giữ chữ gốc ở Xem trước lệch với bản ghi khi Toà hoặc Tầng lỗi mà ô Căn trống**
  Người dùng thấy gì: Màn Xem trước có thể báo số ô giữ chữ gốc dư so với bản ghi lần nạp khi Toà hoặc Tầng bị lỗi mà ô Căn để trống.
  Căn cứ: Hậu quả nhẹ vì chỉ lệch con số ở trường hợp hẹp, không mất hay lộ dữ liệu, và sửa sau không tốn thêm.
  file: `src/modules/imports/compose.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 — assertion âm tính một mình: «mẫu gửi AI không chứa chữ lỗi» chạy trên mảng rỗng, không bao giờ đỏ được**
  Người dùng thấy gì: Chưa có phép thử thật nào chứng minh chữ lỗi không bị gửi kèm cho trợ lý AI khi đoán cột; nếu sau này hỏng ở chỗ đó, bộ kiểm sẽ không báo.
  Căn cứ: Người dùng hiện chưa gặp hậu quả nào được chỉ ra và thứ có thể gửi đi chỉ là chữ lỗi đã che, nhưng phép đo đang báo đạt cho một điều chưa đo nên người ký cần biết.
  file: `tests/nhap-tep-loi-excel-moi.test.ts`
  severity: high
  Đề xuất: known-limits

- **Hình dạng 2 — fixture viết tay đúng khuôn bên đọc: mọi tệp «theo cách Excel 365 lưu» do bài tự dựng, không tệp nào đi ra từ Excel**
  Người dùng thấy gì: Tính năng đọc đúng tên lỗi trong tệp Excel 365 chưa được thử với tệp do chính Excel lưu; nếu Excel ghi khác đặc tả, người dùng vẫn thấy lỗi chung #VALUE!.
  Căn cứ: Hợp đồng đã ghi nhận giới hạn này, trường hợp xấu nhất theo mô tả là vẫn như hôm nay, và thử lại rẻ khi có tệp thật.
  file: `tests/nhap-tep-loi-excel-moi.test.ts`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
