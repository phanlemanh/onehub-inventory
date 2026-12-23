# Review findings: nap-tep-trang-thai-da-giao-dich (round 2)

## Trong hợp đồng

- **Tên đã bị che mà tên gọi gõ không dấu là «Dat» (họ + đệm khác Văn/Thị) vẫn vào lịch sử căn khi ô khác viết lại (AC-3)** — `src/modules/imports/status-written.ts:96` · medium · AC: AC-3
  nameAfter bỏ mọi chữ trùng chữ trạng thái, trừ khi chữ đứng ngay trước là họ, là «văn»/«thị», hoặc chỉ có một chữ cái. «Dat» gõ không dấu trùng «dat» của «dat coc», nên với «Nguyen Tien Dat» chỉ có «tien» được ghi vào tập tên; «dat» không vào bySurname cũng không vào names.  Đã chạy markTable: - Cột trạng thái [«Nguyen Tien Dat da coc», «anh dat dang thue»]: twinRows = [0], dòng 1 không bị giữ. - Cột «Chủ nhà» có «Nguyen Tien Dat», «Nguyen Thanh Dat» hoặc «Tran Quoc Dat», ô trạng thái «anh dat da coc» và «nguyen dat da coc»: twinRows = undefined, holdsMasked = false cho cả hai ô. - Đối chứng: «Nguyen Van Dat» và «Nguyễn Tiến Đạt» đều giữ đủ [0,1].  Theo mã, writeBatch (store.ts:568) khi đó gọi statusForHistory, hàm này trả nguyên văn, nên «anh dat dang thue» được ghi vào listing_events, sổ chỉ thêm và cả bốn vai của sàn đọc được. Chưa chạy bước ghi cơ sở dữ liệu.  AC-3 hứa ô viết lại tên đã che ở bất kỳ dòng nào thì không vào lịch sử. Giới hạn ở design.md chỉ miễn tên không dấu trùng CẢ HAI chữ với chữ trạng thái («Dang Dat»), và ô viết lại không có họ lẫn tiếng xưng hô; hai ô trên có tiếng xưng hô hoặc có họ. Bảng ca trong bài thử chỉ có «Anh Dat» và tên đệm «Văn», nên không bắt được.  Hướng sửa: khi ô bị che chỉ gồm tên, hoặc chữ trạng thái là chữ cuối của đoạn tên viết hoa đầu chữ, thì vẫn ghi chữ ấy vào tập tên.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Mô tả của ListingEvent và quyết định 0100 không theo kịp luật giữ chữ gốc đã sửa sau vòng 1**
  Người dùng thấy gì: Người dùng không thấy gì khác. Người đọc tài liệu sau này có thể hiểu sai vì sao một căn không có chữ trạng thái gốc trong lịch sử.
  Căn cứ: Không mất hay lộ dữ liệu và sản phẩm chạy đúng, chỉ phần giải thích còn thiếu; sửa sau rẻ.
  file: `ontology/entities/ListingEvent.yaml`
  severity: low
  Đề xuất: known-limits

- **Số tài khoản ngắn đã bị che ở cột khác vẫn vào lịch sử khi ô trạng thái viết lại với cách ngắt nhóm khác**
  Người dùng thấy gì: Một số tài khoản ngắn đã được che ở cột ghi chú vẫn có thể hiện trong lịch sử căn, nếu ô trạng thái viết lại số ấy với cách ngắt nhóm khác. Mọi vai trong sàn đọc được lịch sử này.
  Căn cứ: Đây là lộ dữ liệu tài chính trong nội bộ sàn nên đáng làm thành việc riêng, dù chỉ xảy ra với số 6 đến 8 chữ số bị viết lại khác cách; khách và sàn khác không được finding nêu là đọc được.
  file: `src/modules/imports/status-written.ts`
  severity: low
  Đề xuất: new-contract

- **Hình dạng 2 (không có bên đối chiếu độc lập): bài «the parts of a cell put together are the cell as it may leave» so redactedParts với chính nó**
  Người dùng thấy gì: Người dùng chưa gặp gì ngay. Nếu sau này luật che thông tin người bị làm hỏng, bài kiểm tra này sẽ không báo.
  Căn cứ: Hiện chưa thấy dữ liệu nào bị lộ vì điểm này, đây là chỗ hở của việc kiểm tra và bổ sung sau rẻ.
  file: `tests/nap-tep-trang-thai-da-giao-dich.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính không đối chứng dương): kỳ vọng của bài «holds back no status typed with its marks» tính từ chính holdsMasked và chấp nhận cả trường hợp không che gì**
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

- **Câu «Chọn một trạng thái» hiện trên ô gõ không có nút (r1)**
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
