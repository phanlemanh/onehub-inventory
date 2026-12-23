# Review findings: nap-tep-trang-thai-da-giao-dich — vòng 1

## Trong hợp đồng

- **Tên người đã bị che ở một dòng vẫn vào lịch sử không sửa được khi dòng khác viết thường tên ấy kèm chữ trạng thái khác** — `src/modules/imports/column-facts.ts:212` · high · AC: AC-3
  AC-3 và quyết định 0100 nói ô viết lại tên đã bị che ở bất kỳ dòng nào của tệp thì không vào lịch sử. twinRowsOf dùng twinsOf, mà twinsOf lấy khoá là CẢ ô bị che (hoặc cả phần đã cắt), không lấy riêng tên. Đã chạy markTable với cột trạng thái gồm ba dòng: «Nguyễn Văn Mẫu đã cọc», «nguyễn văn mẫu đang thuê», «nguyễn văn mẫu đã cọc». Kết quả facts.twinRows = [0,2], dòng 1 không có trong danh sách. redactCell cũng không che chữ thường, nên theo mã, statusForHistory (store.ts:613) trả nguyên văn «nguyễn văn mẫu đang thuê» và createdEvent ghi vào listing_events (sổ chỉ thêm, bốn vai của sàn đều đọc được). Tôi chưa chạy tới bước ghi cơ sở dữ liệu. Bài E4 chỉ thử ô lặp lại y nguyên cả câu («nguyễn văn mẫu đã cọc») nên không bắt được. Giới hạn ở design.md dòng 116 nói chung về tên viết thường, không gỡ lời hứa riêng của AC-3 về ô viết lại một tên đã bị che.
- **Tên người viết thường vẫn vào lịch sử căn khi ô không lặp nguyên cả ô đã che (AC-3)** — `src/modules/imports/column-facts.ts:212` · high · AC: AC-3
  twinRowsOf dùng lại twinsOf (split-cell.ts:282). Hàm này lấy khoá là CẢ ô bị che, hay cả phần bị che, chứ không phải cái tên bên trong. Vì vậy một ô khác chỉ bị giữ lại khi nó chứa nguyên cả câu của ô bị che.  Đã chạy markTable với cột Tình trạng gồm bốn dòng: «Đã cọc chị Nguyễn Thị Mẫu», «đã cọc nguyễn thị mẫu», «nguyễn thị mẫu đặt cọc», «đã cọc - nguyễn thị mẫu». Kết quả: facts.twinRows = [0]. Ba dòng sau đều viết lại đúng cái tên ấy nhưng không bị ghim. redactCell cũng không bắt tên viết thường, nên statusForHistory trả nguyên văn và tên được ghi vào listing_events.change.statusWritten.  AC-3 nói «ô viết lại tên ấy ở bất kỳ dòng nào của tệp thì không vào lịch sử»; quyết định 0100 cũng nói vậy. Lịch sử chỉ thêm, không sửa được, và cả bốn vai trong sàn đọc được. Bài E4 chỉ thử «nguyễn văn mẫu đã cọc» đối với «Nguyễn Văn Mẫu đã cọc», tức trùng nguyên cả ô, nên không lộ lỗi. Hướng sửa: lấy khoá từ đoạn chữ mà luật che thay bằng [Tên], không phải từ cả ô.
- **Ô trạng thái viết Unicode tổ hợp (NFD) bị coi là có dữ liệu cá nhân, chữ gốc mất khỏi lịch sử mà không báo** — `src/modules/imports/store.ts:618` · medium · AC: AC-3
  statusForHistory so `redactCell(text) !== text`, nhưng redactText luôn chuẩn hoá NFC trước khi trả về. Với ô NFD như «Đã cọc» dạng tổ hợp, hai chuỗi khác nhau dù không có gì bị che, nên hàm trả null và lịch sử không có chữ gốc, trái AC-3. Không chỗ nào ở đường đọc tệp chuẩn hoá NFC trước đó. Hàm rememberable ngay bên dưới (store.ts:630) thì có `.normalize("NFC")` trước khi so.  Lỗi còn lan sang dòng khác: twinRowsOf (column-facts.ts:212) dùng cùng phép so qua holdsPersonalData, nên một ô NFD thành «ô bị che» và mọi ô chứa cùng chữ bị ghim theo. Đã chạy markTable với «Đã cọc» NFD, «Đã cọc» NFC, «Đã cọc giữ», «Đang thuê»: twinRows = [0,1,2]. Một ô NFD làm mất chữ gốc của cả các dòng «Đã cọc» viết bình thường. Hướng sửa: chuẩn hoá NFC trước khi so, ở cả statusForHistory lẫn phép tìm ô trùng.
- **Câu trả lời {Withdrawn, reason} cho dòng tệp ghi «Đang bán» mà đã nhận đề xuất bán: lý do bị bỏ, lượt ghi vi phạm ràng buộc CSDL** — `src/modules/imports/table.ts:411` · low · AC: AC-7
  personReason chỉ được đọc khi ô trạng thái của tệp đã là Withdrawn (table.ts:460). Ở nhánh tranh chấp, contestedStatus nay trả taken = false hễ câu trả lời có reason, nên không ai đặt statusTaken, còn ô thì vẫn thành Withdrawn.  Đã chạy markTable: dòng có Tình trạng «Đang bán», Pháp lý «Sổ hồng, đã bán», proposals.sold = true, cells["0:1"] = {value:"Withdrawn", reason:"owner_changed_mind"}. Kết quả: ô trạng thái {fixed, Withdrawn, chosen}, còn RowOutcome không có statusTaken. writeBatch khi đó tạo căn standardStatus = Withdrawn với withdrawnReason = null, trái ràng buộc listings_withdrawn_needs_reason (migration 013), nên cả lượt ghi hỏng và gửi lại vẫn hỏng. Bản xem trước không báo gì và vẫn tính dòng này là sẽ tạo căn.  Phạm vi: khuôn của cửa /api/v1/imports nhận câu này, nhưng màn hiện nay không cho trả lời ở hộp tranh chấp (ContestedBox), nên mới thấy tới được qua API. Phần ghi CSDL suy từ mã và ràng buộc, chưa chạy trên Postgres. Hướng sửa: khi câu trả lời là Withdrawn kèm reason và tệp không có lý do, đặt statusTaken với chính lý do ấy.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Luật nghiệp vụ mới (chữ đã giao dịch, bỏ qua từ điển, thứ tự lý do) không có trong ontology và trang wiki của thực thể**
  Người dùng thấy gì: Người dùng không thấy khác gì ngay, nhưng tài liệu nghiệp vụ chưa ghi các luật mới. Một câu đã dạy ở Cài đặt có thể vẫn hiện mà không có tác dụng khi nạp tệp, và người làm sau khó biết vì sao.
  Căn cứ: Không mất hay lộ dữ liệu và không đổi hành vi trên màn; bổ sung ghi chép sau vẫn rẻ.
  file: `src/modules/imports/deal-words.ts`
  severity: medium
  Đề xuất: known-limits

- **Danh sách chữ báo bán và báo cọc bị chép lại thay vì dùng một nguồn**
  Người dùng thấy gì: Hôm nay chưa thấy sai. Nếu sau này thêm một chữ báo bán hay báo cọc mà chỉ sửa một nơi, căn ghi chữ mới ấy vẫn có thể bị đưa lên Đang bán.
  Căn cứ: Rủi ro chỉ xuất hiện khi có người thêm chữ mới, chưa ảnh hưởng ai; ghi lại để người thêm chữ sau này nhớ.
  file: `src/modules/imports/deal-words.ts`
  severity: low
  Đề xuất: known-limits

- **Cửa HTTP viết cứng tập lý do ngừng trong khi nút trên màn lấy từ VALUE_CONCEPTS**
  Người dùng thấy gì: Hôm nay chưa thấy sai. Nếu sau này thêm một lý do ngừng mới, màn sẽ hiện nút nhưng bấm vào thì lượt gửi bị từ chối.
  Căn cứ: Chỉ xảy ra khi mở rộng danh sách lý do, chưa ảnh hưởng ai, và sửa lúc đó rẻ.
  file: `src/modules/imports/imports-http.ts`
  severity: low
  Đề xuất: known-limits

- **Câu «Chọn một trạng thái» hiện trên ô gõ không có nút**
  Người dùng thấy gì: Với ô trạng thái có tên hay số điện thoại, người nạp được bảo chọn một trạng thái nhưng bên dưới chỉ có ô để gõ, không có nút nào.
  Căn cứ: Gây bối rối nhưng không mất hay lộ dữ liệu, người dùng vẫn gõ được trạng thái, và sửa lời nhắc sau này rẻ.
  file: `src/modules/imports/ui/copy.ts`
  severity: low
  Đề xuất: known-limits

- **Ô trạng thái có tên hay số điện thoại hiện câu «Chọn một trạng thái» nhưng chỉ có ô gõ, không có nút**
  Người dùng thấy gì: Với ô trạng thái có tên hay số điện thoại, màn bảo chọn một trạng thái nhưng chỉ đưa ra một ô trống để gõ.
  Căn cứ: Gây bối rối nhưng không mất hay lộ dữ liệu, người dùng vẫn gõ được trạng thái, và sửa sau rẻ.
  file: `src/modules/imports/ui/value-questions.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp nhưng thiếu phần tử): E7 nói «chạy trọn các bài cũ của nạp tệp» nhưng bỏ sót cả nhóm tests/db/nap-tep-***
  Người dùng thấy gì: Lời hứa nạp lại tệp cũ vẫn ra kết quả như trước mới được kiểm một phần. Nếu phần chưa kiểm có sai, người nạp tệp có thể gặp kết quả khác trước mà lượt nghiệm thu không báo.
  Căn cứ: Chưa thấy hành vi nào sai; đây là thiếu sót ở phép kiểm, người ký cần biết phạm vi thật đã kiểm, và chạy bù các bài còn thiếu không tốn nhiều.
  file: `_acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (số assert không gắn với số phần tử): E5 khẳng định «số chữ đã chạy bằng số chữ của danh sách» bằng cách đếm chính mảng gõ tay, và mảng ấy thiếu «đã bán T…»**
  Người dùng thấy gì: Cách ghi đã bán kèm tháng chưa được thử trọn đường từ nạp tệp đến chặn gửi khách. Nếu dạng này có sai ở đó thì lượt nghiệm thu không phát hiện.
  Căn cứ: Chưa thấy hành vi nào sai và dạng này đã được thử ở bước nhận chữ; thêm ca thử sau này rẻ.
  file: `tests/db/nap-tep-trang-thai-da-giao-dich.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên cả lớp, không có phép đếm): E7 hứa «không bài nào bị bỏ qua thêm so với main» nhưng không lệnh nào đếm bài bị bỏ qua**
  Người dùng thấy gì: Lượt nghiệm thu không đếm số bài kiểm bị bỏ qua, nên có thể báo đạt dù một phần bài cũ không thực sự chạy.
  Căn cứ: Không tác động trực tiếp đến người dùng; người ký chỉ cần biết lời hứa này chưa được đo.
  file: `_acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (ma trận sinh từ chính mã đang đo): ca «bảy chữ lỗi công thức» của E4 lặp theo FORMULA_ERRORS của mã, không viết trước và không ghim số 7**
  Người dùng thấy gì: Hôm nay không ai thấy sai. Chỉ khi sau này có người bỏ bớt một chữ lỗi bảng tính khỏi danh sách thì chữ ấy có thể lọt vào lịch sử căn mà bài kiểm không báo.
  Căn cứ: Hậu quả rất nhẹ, chỉ là một chữ lỗi bảng tính hiện trong lịch sử, không lộ dữ liệu cá nhân, và khó xảy ra.
  file: `tests/db/nap-tep-trang-thai-da-giao-dich.db.test.ts`
  severity: low
  Đề xuất: wont-fix

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
