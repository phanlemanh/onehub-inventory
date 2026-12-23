# Review findings: nap-tep-trang-thai-da-giao-dich (round 3)

## Trong hợp đồng

- **Dòng tiêu đề nhóm hay ghi chú nằm ở cột trạng thái («ĐÃ BÁN») sinh một hộp «chưa đặt được trạng thái này» không trả lời xong được** — `src/modules/imports/status-questions.ts:111` · medium · AC: AC-2
  Lỗi ở chỗ ghép NT-S với NT-D (vòng này mới đứng trên 7d37d3381). markTable của NT-D bỏ các dòng chữ ra ngoài (fate skipped, ô có why = "context-row", mark keep). LEFT_OUT ở status-questions.ts:52 chỉ có row-skipped, already-listed và formula-error. Vì vậy statusGroupsOf vẫn đọc chữ thô của dòng ấy; nếu chữ trùng tên một trạng thái không nạp được thì hàm thêm nhóm «unreachable».  Đã chạy markTable + aboutOf + statusGroupsOf với cột [Mã căn, Trạng thái, Giá bán]: - Dòng ["", "ĐÃ BÁN", ""] trên hai căn «Đang bán»: rows = skipped, create, create; marked.questions không có câu nào ở cột trạng thái. Nhưng statusGroupsOf trả {kind: unreachable, spelling: "ĐÃ BÁN", rows: [0]}. - Có thêm một căn thật ghi «Đã bán»: nhóm gồm rows [1, 2], nên hộp nói 2 ô trong khi chỉ có 1 căn.  Hậu quả: người nạp thấy một câu hỏi về một dòng không tạo căn nào. Bấm nút nào cũng không đổi gì và hộp không mất. Số ô trong hộp cũng sai, trái AC-1/AC-2. Cách sửa: coi "context-row" là dòng bị bỏ, hoặc bỏ mọi dòng có fate "skipped".
- **Sàn đã có câu «Đã cọc → Đang bán» trong từ điển thì câu trả lời khác («Tạm ngừng») không bao giờ được nhớ, tệp nào cũng hỏi lại mà không báo** — `src/modules/imports/table.ts:382` · medium · AC: AC-5
  withoutDealtOnSale chỉ lọc câu Active của chữ đã giao dịch lúc đọc; bản ghi trong company_value_aliases vẫn còn hiệu lực. Khi người bấm «Tạm ngừng» cho «Đã cọc» (remember: true), learnAtEnd gọi learnFromImport → addAlias, là một lệnh insert. Chỉ mục duy nhất company_value_aliases_one_live (company_id, field, raw_fold) where retired_at is null (migration 010, dòng 71) từ chối vì câu Active cũ còn đó. refusal() đổi lỗi 23505 thành fail("taken"), và learnFromImport bỏ qua kết quả không ok.  Kết quả: câu cũ bị lọc khi đọc, câu mới không ghi được, nên mọi tệp sau hỏi lại «Đã cọc» dù người đã trả lời. AC-5 hứa «câu trả lời khác cho chữ đã giao dịch, vẫn được nhớ như trước». Đây lại đúng là sàn mà hợp đồng nêu ở phần Context: đã từng bấm «Đang bán» cho «Đã cọc» một lần.  Bài E6 ở tests/db chỉ thử Hold trên sàn chưa có câu Active nào, nên không bắt được. Kết luận này đọc từ mã và chỉ mục; chưa chạy trên cơ sở dữ liệu.
- **Chữ sàn đã dạy là «Đã bán» hay «Đang giao dịch» ở Cài đặt (ví dụ «Sold» → Closed) vẫn hỏi bằng ô gõ và nằm hộp riêng, không có nút** — `src/modules/imports/status-questions.ts:114` · medium · AC: AC-2
  Nhóm «unreachable» chỉ được nhận bằng statusNamed(text), tức là chữ phải trùng nhãn của trạng thái. Nhưng markTable trả why = "status-not-reachable" cả khi câu trong từ điển của sàn trỏ tới Closed hay Pending. Cài đặt cho thêm câu như vậy, vì STANDARD_VALUE_SETS["Listing.standardStatus"] gồm đủ sáu trạng thái.  Đã chạy với aliases «Sold» → Closed và «BQ» → Pending, ba dòng Sold / Đã bán / BQ: cả ba ô đều có why status-not-reachable, nhưng statusGroupsOf chỉ trả nhóm «Đã bán». «Sold» và «BQ» còn lại trong marked.questions, không có options, vì GROUPED_WHY không chứa status-not-reachable. Màn vì thế vẽ ValueBox với TypedAnswer.  Hậu quả: người nạp đọc câu «Chọn trạng thái khác» trên một ô chỉ gõ được, và cùng trạng thái Đã bán lại có hai hộp. AC-2 đòi mỗi trạng thái đúng một hộp, dù viết nhiều cách, và trả lời bằng nút, không phải ô gõ. Nên gom theo giá trị mà ô đọc ra, không theo nhãn.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Chú thích ở cửa ghi lịch sử của listings còn mô tả luật cũ (luật che tên, số), trái với luật danh sách đóng của quyết định 0100**
  Người dùng thấy gì: Người dùng không thấy khác gì. Rủi ro nằm ở lần sửa sau: người làm có thể hiểu sai điều kiện cho chữ trong tệp vào lịch sử căn và vô tình để lọt tên người.
  Căn cứ: Hiện không mất và không lộ dữ liệu, sửa sau rất rẻ, nhưng nên ghi lại vì chỗ mô tả này liên quan đến việc bảo vệ dữ liệu cá nhân.
  file: `src/modules/listings/events.ts`
  severity: low
  Đề xuất: known-limits

- **Số câu hỏi trên nút «Tiếp» ở bước Giá trị và mã không khớp số hộp đang hiện**
  Người dùng thấy gì: Nút «Tiếp» có thể báo còn nhiều câu hỏi, ví dụ 200, trong khi màn chỉ có một hộp hoặc không có hộp nào ứng với số đó. Người nạp có thể đi tìm câu hỏi không tồn tại.
  Căn cứ: Gây bối rối thật nhưng không làm mất hay lộ dữ liệu và không đổi kết quả nạp, nên có thể ghi là hạn chế đã biết và chỉnh sau.
  file: `src/modules/imports/ui/value-questions.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp nhưng danh sách gõ tay thiếu phần tử): PICTURES của E7 thiếu ca chụp ảnh của NT-D vừa ghép vào, nên E7 đỏ giả**
  Người dùng thấy gì: Người dùng sản phẩm không gặp gì. Một phép kiểm nghiệm thu sẽ báo trượt dù sản phẩm đúng, nên người duyệt có thể thấy kết quả đỏ giả.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu, nhưng người ký cần biết rằng phép kiểm này còn báo trượt cho tới khi được xử lý, nên ghi nhận không có nghĩa là phép kiểm đã đạt.
  file: `_acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh`
  severity: high
  Đề xuất: known-limits

- **Hình dạng 4 (thông điệp ghim không thuộc về lời khẳng định cần chứng minh): câu đỏ «a row lost its reason» của E2 gắn vào mã HTTP của hàm preview dùng chung**
  Người dùng thấy gì: Người dùng không gặp gì ngay. Chưa có bằng chứng rằng bộ kiểm sẽ phát hiện nếu sau này một dòng bị mất lý do ngừng bán khi nạp nhiều dòng.
  Căn cứ: Không có lỗi sản phẩm nào được chỉ ra và bổ sung sau tương đối rẻ, nhưng cho tới lúc đó lời hứa mỗi dòng giữ đúng lý do được bảo vệ yếu hơn.
  file: `tests/db/nap-tep-trang-thai-da-giao-dich.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Mô tả của ListingEvent và quyết định 0100 không theo kịp luật giữ chữ gốc đã sửa sau vòng 1 (r2 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng không thấy gì khác. Người đọc tài liệu sau này có thể hiểu sai vì sao một căn không có chữ trạng thái gốc trong lịch sử.
  Căn cứ: Không mất hay lộ dữ liệu và sản phẩm chạy đúng, chỉ phần giải thích còn thiếu; sửa sau rẻ.
  file: `ontology/entities/ListingEvent.yaml`
  severity: low
  Đề xuất: known-limits

- **Số tài khoản ngắn đã bị che ở cột khác vẫn vào lịch sử khi ô trạng thái viết lại với cách ngắt nhóm khác (r2 · tệp đã đổi)**
  Người dùng thấy gì: Một số tài khoản ngắn đã được che ở cột ghi chú vẫn có thể hiện trong lịch sử căn, nếu ô trạng thái viết lại số ấy với cách ngắt nhóm khác. Mọi vai trong sàn đọc được lịch sử này.
  Căn cứ: Đây là lộ dữ liệu tài chính trong nội bộ sàn nên đáng làm thành việc riêng, dù chỉ xảy ra với số 6 đến 8 chữ số bị viết lại khác cách; khách và sàn khác không được finding nêu là đọc được.
  file: `src/modules/imports/status-written.ts`
  severity: low
  Đề xuất: new-contract

- **Hình dạng 2 (không có bên đối chiếu độc lập): bài «the parts of a cell put together are the cell as it may leave» so redactedParts với chính nó (r2 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng chưa gặp gì ngay. Nếu sau này luật che thông tin người bị làm hỏng, bài kiểm tra này sẽ không báo.
  Căn cứ: Hiện chưa thấy dữ liệu nào bị lộ vì điểm này, đây là chỗ hở của việc kiểm tra và bổ sung sau rẻ.
  file: `tests/nap-tep-trang-thai-da-giao-dich.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính không đối chứng dương): kỳ vọng của bài «holds back no status typed with its marks» tính từ chính holdsMasked và chấp nhận cả trường hợp không che gì (r2 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng không gặp gì hôm nay. Nếu sau này máy thôi che một tên trong các ví dụ này, bài kiểm tra vẫn báo đạt.
  Căn cứ: Không mất hay lộ dữ liệu ở hiện tại, chỉ là bài kiểm tra lỏng hơn mức nên có và sửa sau rất rẻ.
  file: `tests/nap-tep-trang-thai-da-giao-dich.test.tsx`
  severity: low
  Đề xuất: known-limits

- **Luật nghiệp vụ mới (chữ đã giao dịch, bỏ qua từ điển, thứ tự lý do) không có trong ontology và trang wiki của thực thể (r1 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng không thấy khác gì ngay, nhưng tài liệu nghiệp vụ chưa ghi các luật mới. Một câu đã dạy ở Cài đặt có thể vẫn hiện mà không có tác dụng khi nạp tệp, và người làm sau khó biết vì sao.
  Căn cứ: Không mất hay lộ dữ liệu và không đổi hành vi trên màn; bổ sung ghi chép sau vẫn rẻ.
  file: `src/modules/imports/deal-words.ts`
  severity: medium
  Đề xuất: known-limits

- **Danh sách chữ báo bán và báo cọc bị chép lại thay vì dùng một nguồn (r1 · tệp đã đổi)**
  Người dùng thấy gì: Hôm nay chưa thấy sai. Nếu sau này thêm một chữ báo bán hay báo cọc mà chỉ sửa một nơi, căn ghi chữ mới ấy vẫn có thể bị đưa lên Đang bán.
  Căn cứ: Rủi ro chỉ xuất hiện khi có người thêm chữ mới, chưa ảnh hưởng ai; ghi lại để người thêm chữ sau này nhớ.
  file: `src/modules/imports/deal-words.ts`
  severity: low
  Đề xuất: known-limits

- **Cửa HTTP viết cứng tập lý do ngừng trong khi nút trên màn lấy từ VALUE_CONCEPTS (r1 · tệp đã đổi)**
  Người dùng thấy gì: Hôm nay chưa thấy sai. Nếu sau này thêm một lý do ngừng mới, màn sẽ hiện nút nhưng bấm vào thì lượt gửi bị từ chối.
  Căn cứ: Chỉ xảy ra khi mở rộng danh sách lý do, chưa ảnh hưởng ai, và sửa lúc đó rẻ.
  file: `src/modules/imports/imports-http.ts`
  severity: low
  Đề xuất: known-limits

- **Câu «Chọn một trạng thái» hiện trên ô gõ không có nút (r1 · tệp đã đổi)**
  Người dùng thấy gì: Với ô trạng thái có tên hay số điện thoại, người nạp được bảo chọn một trạng thái nhưng bên dưới chỉ có ô để gõ, không có nút nào.
  Căn cứ: Gây bối rối nhưng không mất hay lộ dữ liệu, người dùng vẫn gõ được trạng thái, và sửa lời nhắc sau này rẻ.
  file: `src/modules/imports/ui/copy.ts`
  severity: low
  Đề xuất: known-limits

- **Ô trạng thái có tên hay số điện thoại hiện câu «Chọn một trạng thái» nhưng chỉ có ô gõ, không có nút (r1 · tệp đã đổi)**
  Người dùng thấy gì: Với ô trạng thái có tên hay số điện thoại, màn bảo chọn một trạng thái nhưng chỉ đưa ra một ô trống để gõ.
  Căn cứ: Gây bối rối nhưng không mất hay lộ dữ liệu, người dùng vẫn gõ được trạng thái, và sửa sau rẻ.
  file: `src/modules/imports/ui/value-questions.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp nhưng thiếu phần tử): E7 nói «chạy trọn các bài cũ của nạp tệp» nhưng bỏ sót cả nhóm tests/db/nap-tep-* (r1 · tệp đã đổi)**
  Người dùng thấy gì: Lời hứa nạp lại tệp cũ vẫn ra kết quả như trước mới được kiểm một phần. Nếu phần chưa kiểm có sai, người nạp tệp có thể gặp kết quả khác trước mà lượt nghiệm thu không báo.
  Căn cứ: Chưa thấy hành vi nào sai; đây là thiếu sót ở phép kiểm, người ký cần biết phạm vi thật đã kiểm, và chạy bù các bài còn thiếu không tốn nhiều.
  file: `_acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (số assert không gắn với số phần tử): E5 khẳng định «số chữ đã chạy bằng số chữ của danh sách» bằng cách đếm chính mảng gõ tay, và mảng ấy thiếu «đã bán T…» (r1 · tệp đã đổi)**
  Người dùng thấy gì: Cách ghi đã bán kèm tháng chưa được thử trọn đường từ nạp tệp đến chặn gửi khách. Nếu dạng này có sai ở đó thì lượt nghiệm thu không phát hiện.
  Căn cứ: Chưa thấy hành vi nào sai và dạng này đã được thử ở bước nhận chữ; thêm ca thử sau này rẻ.
  file: `tests/db/nap-tep-trang-thai-da-giao-dich.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên cả lớp, không có phép đếm): E7 hứa «không bài nào bị bỏ qua thêm so với main» nhưng không lệnh nào đếm bài bị bỏ qua (r1 · tệp đã đổi)**
  Người dùng thấy gì: Lượt nghiệm thu không đếm số bài kiểm bị bỏ qua, nên có thể báo đạt dù một phần bài cũ không thực sự chạy.
  Căn cứ: Không tác động trực tiếp đến người dùng; người ký chỉ cần biết lời hứa này chưa được đo.
  file: `_acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (ma trận sinh từ chính mã đang đo): ca «bảy chữ lỗi công thức» của E4 lặp theo FORMULA_ERRORS của mã, không viết trước và không ghim số 7 (r1 · tệp đã đổi)**
  Người dùng thấy gì: Hôm nay không ai thấy sai. Chỉ khi sau này có người bỏ bớt một chữ lỗi bảng tính khỏi danh sách thì chữ ấy có thể lọt vào lịch sử căn mà bài kiểm không báo.
  Căn cứ: Hậu quả rất nhẹ, chỉ là một chữ lỗi bảng tính hiện trong lịch sử, không lộ dữ liệu cá nhân, và khó xảy ra.
  file: `tests/db/nap-tep-trang-thai-da-giao-dich.db.test.ts`
  severity: low
  Đề xuất: wont-fix

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
