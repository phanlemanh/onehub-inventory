# Review findings: nap-tep-trang-thai-da-giao-dich (round 6)

## Chi tiết kỹ thuật của các mục mới ở vòng 6

### 1. Số thước/vật của vòng 5 đếm cả mã của sáu hồ sơ khác vừa ghép vào

`_acceptance/nap-tep-trang-thai-da-giao-dich/so-do-vong.json:52` · low · source: bugs

so-do-vong.json ghi `thuoc_vat` là vat [6169, 644], thuoc [2127, 87], nhat 21. Vòng 4 là [1082, 181], [157, 27], nhat 0. Số này chép từ dòng `thuoc-vat` vòng 5 của run-log.jsonl, vẫn dùng `san` = 38e1cf7686c, tức điểm gốc cũ từ trước các lần ghép main và nền tạm.

`tep_thuoc` của dòng ấy có 30 tệp, chỉ 3 tệp thuộc hồ sơ này. 27 tệp còn lại thuộc ci-bai-db-ba-luong, nap-tep-ai-gia-tri, nap-tep-ai-siet-bai-canh, nap-tep-loi-excel-moi, nap-tep-trang-dau-qua-dai, noi-zalo-cua-san và them-can-theo-vi-tri.

Đã đo lại tới commit được chấm 04af6aa79, trên src, ontology, db, tools, .github và Makefile: từ 38e1cf7686c là 192 tệp, +14425/-1558; từ nền thật của hàng 1f9fa1e00 chỉ 19 tệp, +767/-94.

Hậu quả: bảng đo của hàng nói quá khối lượng sửa nhiều lần, và không có dấu nào báo số đã lẫn. `round_metrics.py kiem` vẫn thoát 0, nên không máy nào bắt. Sản phẩm không bị ảnh hưởng. Hướng sửa: đo lại với điểm gốc là nền hàng đang đứng (1f9fa1e00), hoặc ghi rõ số vòng 5 không so được với các vòng trước.

Phần còn lại của các tệp đổi ở vòng này: vết ca đỏ khớp lời kể (52 yêu cầu, 51 về 200, một yêu cầu đứt vì ERR_NETWORK_CHANGED); bốn ảnh E10 đã mở (bước 1, 7, 9, 13) đúng trạng thái khai, 12 ảnh kia chưa mở. Không thấy lỗi mới nào của mã sản phẩm ngoài các mục đã có trong sổ chạy.

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Số thước/vật của vòng 5 đếm cả mã của sáu hồ sơ khác vừa ghép vào**
  Người dùng thấy gì: Người dùng sản phẩm không gặp gì. Người đọc bảng đo của việc này sẽ thấy khối lượng sửa ở vòng 5 lớn hơn thực tế nhiều lần và không so được với các vòng trước.
  Căn cứ: Không mất hay lộ dữ liệu và không đổi gì trên màn hình người dùng; chỉ cần ghi rõ số vòng 5 bị lẫn để không ai dựa vào nó khi so sánh.
  file: `_acceptance/nap-tep-trang-thai-da-giao-dich/so-do-vong.json`
  severity: low
  Đề xuất: known-limits

- **E14 khai thiếu vùng mã nó đo (`src/modules/listings/**`) và gắn sai tiêu chí so với chính bài của nó (r5)**
  Người dùng thấy gì: Người dùng không thấy gì khác hôm nay. Nhưng nếu sau này phần lưu căn làm mất ghi chú lúc nạp, kết quả kiểm cũ vẫn có thể được coi là còn đúng.
  Căn cứ: Không lộ hay mất dữ liệu ở bản hiện tại, chỉ làm lưới kiểm về sau yếu hơn và sửa sau rẻ.
  file: `_acceptance/nap-tep-trang-thai-da-giao-dich/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **Dòng `console.log` gỡ lỗi còn sót trong bài E14 (r5)**
  Người dùng thấy gì: Người dùng không gặp gì; chỉ là một dòng thừa hiện trong kết quả khi đội chạy kiểm.
  Căn cứ: Không đụng tới sản phẩm hay dữ liệu thật, nên không đáng mở thêm một việc riêng.
  file: `tests/db/nap-tep-trang-thai-da-giao-dich.db.test.ts`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 3 (assert chuỗi có mặt trong khi lời hứa là quan hệ): E14 hứa «tệp sau ghi vào cột đã có» nhưng chỉ in đích ra console.log rồi vứt khoá trường (r5)**
  Người dùng thấy gì: Nếu sau này tệp nạp tiếp theo ghi chú sang một cột khác hay tạo thêm cột trùng, bộ kiểm sẽ không báo và người dùng có thể thấy ghi chú bị chia ra nhiều chỗ.
  Căn cứ: Chưa thấy sai ở bản hiện tại và không mất chữ ghi chú, rủi ro chỉ là không phát hiện kịp nếu về sau hỏng; bổ sung kiểm sau cũng rẻ.
  file: `tests/db/nap-tep-trang-thai-da-giao-dich.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 1 (đo chữ của mã nguồn thay vì đầu ra): vế «mọi bước đọc từ điển qua một cửa» của E14 là phép grep dòng mã, và chiều đỏ thứ hai chỉ chứng minh phép grep ấy (r5)**
  Người dùng thấy gì: Người dùng chưa gặp gì. Nếu sau này một bước nạp đọc từ điển của sàn theo đường khác, bộ kiểm có thể không thấy hậu quả thật, hoặc báo lỗi oan khi chỉ đổi cách viết.
  Căn cứ: Vế chính về việc không đưa căn đã giao dịch lên rao vẫn có phép kiểm đo kết quả thật, phần yếu chỉ là lưới phòng hồi quy.
  file: `tests/nap-tep-trang-thai-da-giao-dich.test.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (thông điệp ghim không thuộc lời khẳng định cần chứng minh): câu đỏ «a row lost its reason» của E2 vẫn nằm trên mã HTTP của hàm preview dùng chung (r5)**
  Người dùng thấy gì: Người dùng không thấy gì khác. Bộ kiểm chưa tự chứng minh được rằng nó sẽ bắt được trường hợp một dòng ghi xong bị mất lý do ngừng bán.
  Căn cứ: Lời kiểm so lý do sau khi ghi vẫn còn trong bài, nên hậu quả chỉ là bằng chứng yếu hơn; đã từng được đề xuất ghi thành hạn chế đã biết.
  file: `tests/db/nap-tep-trang-thai-da-giao-dich.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp nhưng danh sách thiếu phần tử): E7 tuyên «chạy trọn các bài cũ của nạp tệp và lịch sử căn» nhưng chọn bài theo tiền tố gõ tay (r5)**
  Người dùng thấy gì: Một lỗi mới ở hoàn tác lần nhập hay ở màn lịch sử căn có thể lọt qua lần nghiệm thu này mà không ai thấy.
  Căn cứ: Chưa có lỗi nào được chỉ ra, các bài còn thiếu có thể chạy bổ sung sau với chi phí thấp; người ký nên biết phạm vi kiểm hẹp hơn lời tuyên.
  file: `_acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): ca «a line of words in the status column asks nothing» tự gõ `about` thay vì rút từ aboutOf (r5)**
  Người dùng thấy gì: Nếu sau này máy không còn nhận ra dòng tiêu đề nhóm, người nạp tệp có thể bị hỏi thừa về dòng đó mà bộ kiểm không báo.
  Căn cứ: Hậu quả nhẹ, chỉ là một câu hỏi thừa người dùng nhìn thấy ngay, không mất hay lộ dữ liệu.
  file: `tests/nap-tep-trang-thai-da-giao-dich.test.tsx`
  severity: low
  Đề xuất: known-limits

- **Lượt ghi cuối đọc ghi chú bằng từ điển chưa lọc, lệch với bản xem trước: ghi chú đã hứa bị mất, ghi chú khác tự thêm vào (r4)**
  Người dùng thấy gì: Ở sàn từng dạy máy rằng «Đã cọc» là Đang bán, ghi chú của căn sau khi nạp có thể khác bản xem trước: phần chữ đã hứa giữ lại bị mất mà không báo, hoặc có thêm ghi chú người dùng không thấy trước.
  Căn cứ: Hậu quả nặng vì có thể mất chữ trong tệp của người dùng mà họ không biết để nạp lại, nên đáng làm thành một việc riêng có tiêu chí cho ghi chú; người ký nên cân nhắc việc này trước khi cho ra.
  file: `src/modules/imports/store.ts`
  severity: high
  Đề xuất: new-contract

- **Hành vi mới «thay câu cũ, hoàn tác thì trả lại» của từ điển không có trong trang wiki của thực thể (r4)**
  Người dùng thấy gì: Người dùng không thấy gì khác; chỉ tài liệu nội bộ chưa kể rằng một lần nhập có thể tạm thay cách viết riêng của sàn và hoàn tác thì trả lại.
  Căn cứ: Không ảnh hưởng dữ liệu hay màn hình của người dùng, bổ sung sau rất rẻ.
  file: `src/modules/company-config/import-learn.ts`
  severity: low
  Đề xuất: known-limits

- **Lượt ghi cuối đọc từ điển chưa lọc: ghi chú tách từ ô trạng thái bị mất, hoặc bị thêm khác bản xem trước, khi sàn đã có câu «Đã cọc → Đang bán» (r4)**
  Người dùng thấy gì: Khi sàn chưa có trường ghi chú riêng và từng nhớ «Đã cọc» là Đang bán, những chữ như «view sông» trong ô trạng thái có thể biến mất sau khi nạp, hoặc căn nhận ghi chú khác với bản xem trước.
  Căn cứ: Mất chữ lặng lẽ là hậu quả nặng và người dùng khó tự phát hiện; phạm vi hẹp theo điều kiện của sàn, nên xử lý thành việc riêng cùng với mục ghi chú tương tự.
  file: `src/modules/imports/store.ts`
  severity: medium
  Đề xuất: new-contract

- **Dòng «Đang bán» vừa trả lời câu đối chiếu với đề xuất bán lại hiện thành hộp «Cần lý do ngừng» (r4)**
  Người dùng thấy gì: Sau khi trả lời câu đối chiếu về một căn có dấu hiệu đã bán, màn có thể hiện thêm hộp «Cần lý do ngừng» với câu cảnh báo sai, dù căn không hề ngừng hẳn.
  Căn cứ: Chỉ xảy ra ở trường hợp hẹp và gây bối rối trên màn, theo mô tả thì căn vẫn được ghi đúng trạng thái đã chọn và không lộ dữ liệu; sửa sau được.
  file: `src/modules/imports/status-questions.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp nhưng danh sách thiếu phần tử): E7 tuyên «chạy trọn các bài cũ của nạp tệp và lịch sử căn» nhưng lọc theo tiền tố tên tệp nên bỏ sót nhiều bài cũ của đúng lớp ấy (r4)**
  Người dùng thấy gì: Người dùng chưa gặp lỗi nào; nhưng lần kiểm này không chạy hết các bài cũ, nên một chỗ hỏng ở hoàn tác, hộp dán hay màn lịch sử có thể không bị bắt ở đây.
  Căn cứ: Là khoảng trống trong việc kiểm chứ chưa phải lỗi đã thấy, không chạm dữ liệu người dùng; người ký nên biết phần nào chưa được chạy lại.
  file: `_acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (thông điệp ghim không thuộc về lời khẳng định cần chứng minh): câu đỏ «a row lost its reason» của E2 nằm trên mã HTTP của hàm preview dùng chung (r4)**
  Người dùng thấy gì: Người dùng chưa gặp lỗi nào; chỉ là bài kiểm chưa chứng minh được rằng nó sẽ báo động khi một dòng thật sự mất lý do ngừng ở lượt ghi thứ hai.
  Căn cứ: Không ảnh hưởng sản phẩm đang chạy, chỉ giảm độ tin của một bài kiểm và sửa sau rẻ.
  file: `tests/db/nap-tep-trang-thai-da-giao-dich.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): ca «a line of words in the status column asks nothing» tự gõ `about` thay vì lấy từ aboutOf (r4)**
  Người dùng thấy gì: Hôm nay người dùng không gặp gì; chỉ khi cách nhận ra dòng tiêu đề đổi về sau thì bài kiểm này có thể không báo việc máy hỏi thừa về dòng tiêu đề.
  Căn cứ: Theo mô tả dữ liệu thử đang khớp thực tế, hậu quả nếu lệch chỉ là một câu hỏi thừa, không mất hay lộ dữ liệu.
  file: `tests/nap-tep-trang-thai-da-giao-dich.test.tsx`
  severity: low
  Đề xuất: wont-fix

- **Chú thích ở cửa ghi lịch sử của listings còn mô tả luật cũ (luật che tên, số), trái với luật danh sách đóng của quyết định 0100 (r3)**
  Người dùng thấy gì: Người dùng không thấy khác gì. Rủi ro nằm ở lần sửa sau: người làm có thể hiểu sai điều kiện cho chữ trong tệp vào lịch sử căn và vô tình để lọt tên người.
  Căn cứ: Hiện không mất và không lộ dữ liệu, sửa sau rất rẻ, nhưng nên ghi lại vì chỗ mô tả này liên quan đến việc bảo vệ dữ liệu cá nhân.
  file: `src/modules/listings/events.ts`
  severity: low
  Đề xuất: known-limits

- **Số câu hỏi trên nút «Tiếp» ở bước Giá trị và mã không khớp số hộp đang hiện (r3)**
  Người dùng thấy gì: Nút «Tiếp» có thể báo còn nhiều câu hỏi, ví dụ 200, trong khi màn chỉ có một hộp hoặc không có hộp nào ứng với số đó. Người nạp có thể đi tìm câu hỏi không tồn tại.
  Căn cứ: Gây bối rối thật nhưng không làm mất hay lộ dữ liệu và không đổi kết quả nạp, nên có thể ghi là hạn chế đã biết và chỉnh sau.
  file: `src/modules/imports/ui/value-questions.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp nhưng danh sách gõ tay thiếu phần tử): PICTURES của E7 thiếu ca chụp ảnh của NT-D vừa ghép vào, nên E7 đỏ giả (r3)**
  Người dùng thấy gì: Người dùng sản phẩm không gặp gì. Một phép kiểm nghiệm thu sẽ báo trượt dù sản phẩm đúng, nên người duyệt có thể thấy kết quả đỏ giả.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu, nhưng người ký cần biết rằng phép kiểm này còn báo trượt cho tới khi được xử lý, nên ghi nhận không có nghĩa là phép kiểm đã đạt.
  file: `_acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh`
  severity: high
  Đề xuất: known-limits

- **Hình dạng 4 (thông điệp ghim không thuộc về lời khẳng định cần chứng minh): câu đỏ «a row lost its reason» của E2 gắn vào mã HTTP của hàm preview dùng chung (r3)**
  Người dùng thấy gì: Người dùng không gặp gì ngay. Chưa có bằng chứng rằng bộ kiểm sẽ phát hiện nếu sau này một dòng bị mất lý do ngừng bán khi nạp nhiều dòng.
  Căn cứ: Không có lỗi sản phẩm nào được chỉ ra và bổ sung sau tương đối rẻ, nhưng cho tới lúc đó lời hứa mỗi dòng giữ đúng lý do được bảo vệ yếu hơn.
  file: `tests/db/nap-tep-trang-thai-da-giao-dich.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Mô tả của ListingEvent và quyết định 0100 không theo kịp luật giữ chữ gốc đã sửa sau vòng 1 (r2)**
  Người dùng thấy gì: Người dùng không thấy gì khác. Người đọc tài liệu sau này có thể hiểu sai vì sao một căn không có chữ trạng thái gốc trong lịch sử.
  Căn cứ: Không mất hay lộ dữ liệu và sản phẩm chạy đúng, chỉ phần giải thích còn thiếu; sửa sau rẻ.
  file: `ontology/entities/ListingEvent.yaml`
  severity: low
  Đề xuất: known-limits

- **Số tài khoản ngắn đã bị che ở cột khác vẫn vào lịch sử khi ô trạng thái viết lại với cách ngắt nhóm khác (r2)**
  Người dùng thấy gì: Một số tài khoản ngắn đã được che ở cột ghi chú vẫn có thể hiện trong lịch sử căn, nếu ô trạng thái viết lại số ấy với cách ngắt nhóm khác. Mọi vai trong sàn đọc được lịch sử này.
  Căn cứ: Đây là lộ dữ liệu tài chính trong nội bộ sàn nên đáng làm thành việc riêng, dù chỉ xảy ra với số 6 đến 8 chữ số bị viết lại khác cách; khách và sàn khác không được finding nêu là đọc được.
  file: `src/modules/imports/status-written.ts`
  severity: low
  Đề xuất: new-contract

- **Hình dạng 2 (không có bên đối chiếu độc lập): bài «the parts of a cell put together are the cell as it may leave» so redactedParts với chính nó (r2)**
  Người dùng thấy gì: Người dùng chưa gặp gì ngay. Nếu sau này luật che thông tin người bị làm hỏng, bài kiểm tra này sẽ không báo.
  Căn cứ: Hiện chưa thấy dữ liệu nào bị lộ vì điểm này, đây là chỗ hở của việc kiểm tra và bổ sung sau rẻ.
  file: `tests/nap-tep-trang-thai-da-giao-dich.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính không đối chứng dương): kỳ vọng của bài «holds back no status typed with its marks» tính từ chính holdsMasked và chấp nhận cả trường hợp không che gì (r2)**
  Người dùng thấy gì: Người dùng không gặp gì hôm nay. Nếu sau này máy thôi che một tên trong các ví dụ này, bài kiểm tra vẫn báo đạt.
  Căn cứ: Không mất hay lộ dữ liệu ở hiện tại, chỉ là bài kiểm tra lỏng hơn mức nên có và sửa sau rất rẻ.
  file: `tests/nap-tep-trang-thai-da-giao-dich.test.tsx`
  severity: low
  Đề xuất: known-limits

- **Luật nghiệp vụ mới (chữ đã giao dịch, bỏ qua từ điển, thứ tự lý do) không có trong ontology và trang wiki của thực thể (r1)**
  Người dùng thấy gì: Người dùng không thấy khác gì ngay, nhưng tài liệu nghiệp vụ chưa ghi các luật mới. Một câu đã dạy ở Cài đặt có thể vẫn hiện mà không có tác dụng khi nạp tệp, và người làm sau khó biết vì sao.
  Căn cứ: Không mất hay lộ dữ liệu và không đổi hành vi trên màn; bổ sung ghi chép sau vẫn rẻ.
  file: `src/modules/imports/deal-words.ts`
  severity: medium
  Đề xuất: known-limits

- **Danh sách chữ báo bán và báo cọc bị chép lại thay vì dùng một nguồn (r1)**
  Người dùng thấy gì: Hôm nay chưa thấy sai. Nếu sau này thêm một chữ báo bán hay báo cọc mà chỉ sửa một nơi, căn ghi chữ mới ấy vẫn có thể bị đưa lên Đang bán.
  Căn cứ: Rủi ro chỉ xuất hiện khi có người thêm chữ mới, chưa ảnh hưởng ai; ghi lại để người thêm chữ sau này nhớ.
  file: `src/modules/imports/deal-words.ts`
  severity: low
  Đề xuất: known-limits

- **Cửa HTTP viết cứng tập lý do ngừng trong khi nút trên màn lấy từ VALUE_CONCEPTS (r1)**
  Người dùng thấy gì: Hôm nay chưa thấy sai. Nếu sau này thêm một lý do ngừng mới, màn sẽ hiện nút nhưng bấm vào thì lượt gửi bị từ chối.
  Căn cứ: Chỉ xảy ra khi mở rộng danh sách lý do, chưa ảnh hưởng ai, và sửa lúc đó rẻ.
  file: `src/modules/imports/imports-http.ts`
  severity: low
  Đề xuất: known-limits

- **Câu «Chọn một trạng thái» hiện trên ô gõ không có nút (r1)**
  Người dùng thấy gì: Với ô trạng thái có tên hay số điện thoại, người nạp được bảo chọn một trạng thái nhưng bên dưới chỉ có ô để gõ, không có nút nào.
  Căn cứ: Gây bối rối nhưng không mất hay lộ dữ liệu, người dùng vẫn gõ được trạng thái, và sửa lời nhắc sau này rẻ.
  file: `src/modules/imports/ui/copy.ts`
  severity: low
  Đề xuất: known-limits

- **Ô trạng thái có tên hay số điện thoại hiện câu «Chọn một trạng thái» nhưng chỉ có ô gõ, không có nút (r1)**
  Người dùng thấy gì: Với ô trạng thái có tên hay số điện thoại, màn bảo chọn một trạng thái nhưng chỉ đưa ra một ô trống để gõ.
  Căn cứ: Gây bối rối nhưng không mất hay lộ dữ liệu, người dùng vẫn gõ được trạng thái, và sửa sau rẻ.
  file: `src/modules/imports/ui/value-questions.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp nhưng thiếu phần tử): E7 nói «chạy trọn các bài cũ của nạp tệp» nhưng bỏ sót cả nhóm tests/db/nap-tep-* (r1)**
  Người dùng thấy gì: Lời hứa nạp lại tệp cũ vẫn ra kết quả như trước mới được kiểm một phần. Nếu phần chưa kiểm có sai, người nạp tệp có thể gặp kết quả khác trước mà lượt nghiệm thu không báo.
  Căn cứ: Chưa thấy hành vi nào sai; đây là thiếu sót ở phép kiểm, người ký cần biết phạm vi thật đã kiểm, và chạy bù các bài còn thiếu không tốn nhiều.
  file: `_acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (số assert không gắn với số phần tử): E5 khẳng định «số chữ đã chạy bằng số chữ của danh sách» bằng cách đếm chính mảng gõ tay, và mảng ấy thiếu «đã bán T…» (r1)**
  Người dùng thấy gì: Cách ghi đã bán kèm tháng chưa được thử trọn đường từ nạp tệp đến chặn gửi khách. Nếu dạng này có sai ở đó thì lượt nghiệm thu không phát hiện.
  Căn cứ: Chưa thấy hành vi nào sai và dạng này đã được thử ở bước nhận chữ; thêm ca thử sau này rẻ.
  file: `tests/db/nap-tep-trang-thai-da-giao-dich.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên cả lớp, không có phép đếm): E7 hứa «không bài nào bị bỏ qua thêm so với main» nhưng không lệnh nào đếm bài bị bỏ qua (r1)**
  Người dùng thấy gì: Lượt nghiệm thu không đếm số bài kiểm bị bỏ qua, nên có thể báo đạt dù một phần bài cũ không thực sự chạy.
  Căn cứ: Không tác động trực tiếp đến người dùng; người ký chỉ cần biết lời hứa này chưa được đo.
  file: `_acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (ma trận sinh từ chính mã đang đo): ca «bảy chữ lỗi công thức» của E4 lặp theo FORMULA_ERRORS của mã, không viết trước và không ghim số 7 (r1)**
  Người dùng thấy gì: Hôm nay không ai thấy sai. Chỉ khi sau này có người bỏ bớt một chữ lỗi bảng tính khỏi danh sách thì chữ ấy có thể lọt vào lịch sử căn mà bài kiểm không báo.
  Căn cứ: Hậu quả rất nhẹ, chỉ là một chữ lỗi bảng tính hiện trong lịch sử, không lộ dữ liệu cá nhân, và khó xảy ra.
  file: `tests/db/nap-tep-trang-thai-da-giao-dich.db.test.ts`
  severity: low
  Đề xuất: wont-fix

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
