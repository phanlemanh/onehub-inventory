# Review findings — gui-can-qua-zalo-cua-san (round 4)

## Trong hợp đồng

Không có mục nào ở vòng này.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Hai tin mất câu trả lời, lời nhắn khác nhau: câu hứa «Bấm lại vẫn chỉ tính một lần» của tin sau che mất cảnh báo về tin đầu**
  Người dùng thấy gì: Gửi hai tin lời khác nhau mà cả hai đều mất câu trả lời thì ngăn chỉ còn nói bấm lại vẫn tính một lần, không còn nhắc tin đầu chưa rõ. Nếu tin đầu thật ra đã tới, khách có thể nhận trùng các căn.
  Căn cứ: Khách có thể nhận trùng căn nhưng không lộ dữ liệu; chỉ xảy ra khi mất câu trả lời hai lần liền có đổi lời, người gửi đã thấy cảnh báo lúc đổi lời và còn xem được Zalo của sàn trước khi bấm lại, nên ghi thành hạn chế đã biết để người ký cân nhắc.
  file: `src/modules/messaging/ui/send/lane.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình 4 (assert không ghim cảnh, thiếu đối chứng): 12 ca «the first is not forgotten» không kiểm tin thứ hai đã kết thúc là «không đi», nên câu «Chưa rõ» của chính tin thứ hai cũng làm ca xanh**
  Người dùng thấy gì: Người dùng hôm nay không gặp gì khác. Chỉ là nếu về sau cảnh dựng của bài kiểm hỏng, bài có thể vẫn báo đạt và để lọt việc ngăn quên nhắc tin chưa rõ.
  Căn cứ: Không ảnh hưởng người dùng, không lộ hay mất dữ liệu, phép đo hiện vẫn còn tác dụng và siết lại sau rất rẻ.
  file: `tests/gui-can-zalo-ngan.test.tsx`
  severity: low
  Đề xuất: known-limits

- **Ngoài 6 hình, lưu ý môi trường của vòng chấm: cây đang chấm có liên kết tự trỏ node_modules/node_modules, bản chép của pha.mjs sẽ mang theo và làm phép phá đỏ sai lý do**
  Người dùng thấy gì: Người dùng sản phẩm không gặp gì. Rủi ro chỉ là vòng chấm này có thể báo không đạt oan vì máy chấm bị lẫn một liên kết thừa.
  Căn cứ: Không thuộc sản phẩm và không đụng dữ liệu; người điều phối cần biết để đọc đúng kết quả của vòng chấm, còn phía tính năng không có việc gì phải mở.
  file: `_acceptance/gui-can-qua-zalo-cua-san/rang/pha.mjs`
  severity: medium
  Đề xuất: wont-fix

- **Chú thích của kiểu Told nói ngược luật mới ở cùng tệp (r3 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng không thấy gì khác. Người sửa mã sau này có thể đọc ghi chú cũ và làm ngăn gửi quay lại cách báo kết quả trước đây.
  Căn cứ: Hiện không ảnh hưởng người dùng, không mất hay lộ dữ liệu, và sửa sau rất rẻ.
  file: `src/modules/messaging/ui/send/told.ts`
  severity: low
  Đề xuất: known-limits

- **Hai tin mất câu trả lời với hai lời nhắn khác nhau: tin sau rõ là không đi thì tin trước bị quên, nút «Gửi» hiện lại không kèm cảnh báo nào (r3 · tệp đã đổi)**
  Người dùng thấy gì: Mất mạng hai lần với hai lời nhắn khác nhau, rồi tin sau được biết là không đi, thì ngăn không còn nhắc tin đầu có thể đã tới khách. Người gửi bấm tiếp có thể làm khách nhận trùng căn.
  Căn cứ: Hậu quả đáng kể vì khách có thể nhận hai lần, nhưng cần nhiều bước hiếm liên tiếp, không lộ dữ liệu, và người gửi còn xem lại được ở Đã gửi trước khi bấm nếu tin đầu đã tới máy chủ.
  file: `src/modules/messaging/ui/send/told.ts`
  severity: medium
  Đề xuất: known-limits

- **Bấm lại bằng bàn phím mà ra cùng một kết cục thì con trỏ rơi về body (r3)**
  Người dùng thấy gì: Người dùng bàn phím bấm gửi lại mà vẫn ra cùng kết quả thì mất vị trí đang đứng và phải dò lại để tới nút.
  Căn cứ: Chỉ gây bất tiện khi mạng chập chờn, vẫn làm tiếp được bằng bàn phím, không mất dữ liệu, và sửa sau rẻ.
  file: `src/modules/messaging/ui/send/lane.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình 5 (tuyên quét lớp, thiếu phần tử): NOTHING_WENT tuyên «mọi kết cục mà khách không nhận gì» nhưng bỏ sót `moved` (r3 · tệp đã đổi)**
  Người dùng thấy gì: Hôm nay người dùng không gặp gì. Nếu sau này hỏng, câu báo căn vừa đổi có thể hiện lại dù người gửi đã đọc, mà bài kiểm không phát hiện.
  Căn cứ: Hành vi hiện đúng, rủi ro chỉ là hỏng lại về sau ở một câu báo, không mất hay lộ dữ liệu, và bổ sung sau rẻ.
  file: `tests/gui-can-zalo-ngan.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình 3 (assert có mặt chuỗi thay cho quan hệ): ca «two on their way» nhận MỘT trong hai câu, dù hai tin có hai kết cục khác nhau (r3 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng không gặp gì. Một nhóm bài kiểm về hai tin đang gửi lỏng hơn điều nó nói, nhưng chỗ khác vẫn bắt được lỗi ấy.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu, và đã có bài khác canh cùng hành vi nên công siết thêm ít đáng.
  file: `tests/gui-can-zalo-ngan.test.tsx`
  severity: low
  Đề xuất: wont-fix

- **Hình 5 (tuyên quét lớp, thiếu phần tử): «One for each law of the walks» có 5 phép phá nhưng chỉ phủ 4 trên 5 luật (r3 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng không gặp gì. Hồ sơ nghiệm thu chưa chứng minh được một trong năm luật kiểm ngẫu nhiên sẽ báo đỏ khi sản phẩm hỏng.
  Căn cứ: Đã thử thấy luật ấy vẫn bắt lỗi thật, chỉ thiếu bằng chứng được ghi lại, không mất hay lộ dữ liệu, và bổ sung sau rẻ.
  file: `_acceptance/gui-can-qua-zalo-cua-san/rang/pha.mjs`
  severity: low
  Đề xuất: known-limits

- **Mốc «30 phút giữ mã lần bấm» khai ở hai chỗ, và câu hứa «Bấm lại vẫn chỉ tính một lần» nay dựa vào cả hai (r2)**
  Người dùng thấy gì: Hôm nay người gửi không thấy gì sai. Nếu sau này chỉ một trong hai nơi được đổi mốc giữ, ngăn gửi có thể còn hứa bấm lại chỉ tính một lần khi điều đó không còn đúng.
  Căn cứ: Chưa gây hậu quả nào cho người dùng, không lộ dữ liệu, và sửa sau rất rẻ nên ghi lại để nhớ là đủ.
  file: `src/modules/messaging/ui/send/presses.ts`
  severity: low
  Đề xuất: known-limits

- **Câu «Chưa đi» cũ vẫn hiện sau khi tin đã được «Gửi lại» thành công ở Hộp thư, dễ gửi trùng cho khách (r2 · tệp đã đổi)**
  Người dùng thấy gì: Sau khi gửi lại thành công ở Hộp thư, quay về Bảng hàng chọn đúng các căn và khách ấy vẫn thấy câu nói tin chưa đi. Người gửi có thể tin vậy mà gửi thêm, khách nhận trùng căn.
  Căn cứ: Khách có thể nhận trùng tin nhưng không lộ dữ liệu; người gửi tự kiểm được ở Đã gửi hay Hộp thư trước khi gửi, và câu cũ mất khi tải lại trang.
  file: `src/modules/messaging/ui/send/told.ts`
  severity: medium
  Đề xuất: known-limits

- **Tin còn đang đi, rời Bảng hàng rồi quay lại: ngăn mời gửi tiếp mà không nói gì về tin trước (r2)**
  Người dùng thấy gì: Trong lúc tin còn đang đi, nếu rời Bảng hàng rồi quay lại và chọn một phần các căn ấy cho cùng khách, ngăn không nhắc gì về tin trước. Khách có thể nhận một căn hai lần.
  Căn cứ: Chỉ xảy ra trong khoảng ngắn khi tin chưa có kết quả và người gửi đổi bộ căn, không lộ dữ liệu, và người gửi xem được lần gửi trước ở Đã gửi.
  file: `src/modules/messaging/ui/send/lane.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình 5 (tuyên quét lớp, phần tử rỗng): dạng quan hệ «không có Zalo» của ngăn gửi không đo câu của chính nó (r2)**
  Người dùng thấy gì: Hôm nay người dùng chưa thấy gì sai. Nếu sau này câu báo số khách không có Zalo bị mất hay đổi nhầm trong ngăn gửi, việc kiểm tự động sẽ không phát hiện.
  Căn cứ: Đây là thiếu sót trong việc kiểm chứ chưa phải lỗi người dùng gặp, không lộ dữ liệu, và bổ sung sau rất rẻ.
  file: `tests/e2e/gui-can-zalo-ngan.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình 5 (tuyên quét lớp, chỉ có điểm-case): E4 tuyên «từng kết cục tìm và kết bạn so câu, nút với bảng câu của ZL-8a» nhưng chỉ đi vài kết cục (r2)**
  Người dùng thấy gì: Hôm nay chưa thấy người dùng gặp lỗi. Nếu ngăn gửi hiện sai câu hay sai nút ở một số tình huống tìm và kết bạn ít gặp, việc kiểm tự động có thể không phát hiện.
  Căn cứ: Đây là độ phủ của việc kiểm, chưa phải lỗi đã thấy và không lộ dữ liệu; có thể bổ sung sau mà không đổi sản phẩm.
  file: `_acceptance/gui-can-qua-zalo-cua-san/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **The new rule "a unit sent in a buyer message cannot be removed" is not in the Listing ontology (r1)**
  Người dùng thấy gì: Người dùng không thấy gì khác: căn đã gửi cho khách vẫn không xoá được. Chỉ tài liệu mô tả nghiệp vụ còn ghi luật cũ, chưa nhắc trường hợp gửi qua Zalo của sàn.
  Căn cứ: Không ảnh hưởng người dùng, không lộ hay mất dữ liệu, sửa sau rẻ vì chỉ là câu chữ mô tả.
  file: `ontology/entities/Listing.yaml`
  severity: medium
  Đề xuất: known-limits

- **"Soạn lại" is gated on createShareLink, not sendListings, so a list agent gets a button that does nothing (r1)**
  Người dùng thấy gì: Đầu chủ đọc được một tin gửi khách chưa đi trong Hộp thư có thể thấy nút «Soạn lại»; bấm vào chỉ về Bảng hàng, không mở ngăn và không có lời giải thích.
  Căn cứ: Chỉ xảy ra khi Trưởng nhóm đã gắn tin ấy về việc bán, không gửi nhầm và không lộ dữ liệu; người dùng chỉ gặp một nút không có tác dụng.
  file: `src/modules/messaging/ui/sent/card-lines.tsx`
  severity: medium
  Đề xuất: known-limits

- **The 2,000-character message limit is defined a second time, in the sharing module (r1)**
  Người dùng thấy gì: Hôm nay người dùng không thấy gì. Nếu sau này đổi độ dài tối đa của tin, ngăn gửi có thể vẫn chặn theo số cũ.
  Căn cứ: Chưa gây hậu quả nào, không liên quan dữ liệu, sửa sau rẻ.
  file: `src/modules/sharing/units-message.ts`
  severity: low
  Đề xuất: known-limits

- **Lời nhắn đang gõ ở thẻ «Chép hoặc chia sẻ» bị xoá mất khi tin gửi trước đó báo xong (r1)**
  Người dùng thấy gì: Trong lúc tin đang gửi, nếu chuyển sang «Chép hoặc chia sẻ» và sửa lời nhắn thì khi tin gửi xong, chữ vừa gõ bị thay bằng câu có sẵn mà không báo.
  Căn cứ: Mất vài dòng chữ gõ lại được, chỉ xảy ra trong khoảng chờ ngắn, không gửi sai cho khách và không lộ dữ liệu.
  file: `src/modules/messaging/ui/send/lane.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình 5 (tuyên quét từng cột, có phần tử rỗng): sáu cột của căn được «đổi» từ null sang null (r1)**
  Người dùng thấy gì: Chưa thấy người dùng gặp lỗi nào. Vài thông tin nội bộ của căn chưa được thử thật, nên nếu đổi chúng làm tin bị dừng oan thì hiện không bài kiểm nào báo.
  Căn cứ: Nếu có lỗi thì chỉ là tin không đi và gửi lại được, khách không nhận sai và không lộ dữ liệu; bổ sung phép thử sau rẻ.
  file: `tests/db/gui-can-zalo-so-can.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình 5 (tuyên quét lớp ở hai lúc, thiếu nửa ma trận): lúc đang chờ không thử 15 cột còn lại của danh mục (r1)**
  Người dùng thấy gì: Chưa thấy người dùng gặp lỗi nào. Chưa thử việc sửa những thông tin danh mục mà khách không thấy trong lúc tin đang chờ gửi có làm tin bị dừng oan hay không.
  Căn cứ: Khoảng chờ chỉ chừng một phút, xấu nhất là tin không đi và gửi lại được, không lộ dữ liệu.
  file: `tests/db/gui-can-zalo-so-can.db.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hình 5 (tuyên quét lớp, chỉ có điểm-case): «lọc và sắp xếp từng cột» của E7 chỉ sắp 3 trên 6 cột và lọc 1 cột (r1)**
  Người dùng thấy gì: Chưa thấy lỗi nào. Một số cột của màn «Đã gửi», như «Khách trả lời», chưa được thử lọc hay sắp xếp, nên nếu thứ tự sai thì chưa bài kiểm nào báo.
  Căn cứ: Nếu sai thì chỉ là thứ tự hiển thị, dữ liệu không mất hay lộ, người dùng xem lại bằng cột khác được, sửa và thử thêm sau rẻ.
  file: `tests/e2e-db/gui-can-zalo-da-gui.spec.ts`
  severity: medium
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
