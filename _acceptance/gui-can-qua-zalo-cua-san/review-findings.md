# Review findings — gui-can-qua-zalo-cua-san (round 3)

## Trong hợp đồng

- **Sổ màn «Đã gửi» vẫn thiếu trạng thái của bảng đã duyệt (record, forbidden); bài «every state of the table is declared by its screen» chỉ quét các dòng ST-inventory-zalo-*** — `design/screens/sent.yaml:13` · medium · AC: AC-9
  Lần sửa ở 8c4670661 khai đủ 22 trạng thái của ngăn gửi vào inventory.yaml, nhưng cùng lỗi ấy còn ở màn thứ hai của hồ sơ (`screens: [inventory, sent]`).  Bảng trạng thái đã duyệt trong _acceptance/gui-can-qua-zalo-cua-san/design.md (dòng 99-105) có bảy trạng thái của màn sent: loading, empty, ready, record, no-results, error, forbidden. design/screens/sent.yaml chỉ khai loading, empty, error, no-results.  - `forbidden` đang có trên màn thật: src/app/(app)/sent/page.tsx trả PageState kind="forbidden" khi vai không có listSentListings, và tests/e2e/gui-can-zalo-trang-thai.ts đo ST-sent-forbidden. - `record` (tin chưa đi vì căn đổi, «Soạn lại») cũng được đo ở đó. - Nếp của kho là khai các trạng thái này: admin-log, company-zalo, contacts, inbox và roles đều khai `forbidden`; contacts khai `record-draft` và `record-edit`.  AC-9 đòi sổ màn khai đủ. make check không bắt được vì design/states.json chỉ buộc bốn trạng thái chung. Bài mới ở tests/gui-can-zalo-bang.test.ts mang tên «every state of the table is declared by its screen», nhưng biểu thức của nó chỉ khớp `| ST-inventory-zalo-… | inventory |` và chỉ đọc inventory.yaml. Vì vậy bài xanh dù các dòng ST-sent-* chưa khai.  Hướng sửa: khai thêm trạng thái còn thiếu ở sent.yaml và cho bài quét mọi dòng ST-* theo cột màn.
- **Hình 5 (tuyên quét lớp, chỉ đo một phần): «every state of the table is declared by its screen» chỉ đọc các dòng của màn inventory, bỏ 7 dòng ST-sent-*** — `tests/gui-can-zalo-bang.test.ts:76` · medium · AC: AC-9
  Tên ca hứa mọi trạng thái của bảng đều được màn của nó khai. Regex ở dòng 78 chỉ lấy `ST-inventory-zalo-*`, ghim 22 dòng, rồi chỉ so với `declared("inventory", "states")`. Bảng trong design.md còn 7 dòng của màn `sent` (dòng 99-105): loading, empty, ready, record, no-results, error, forbidden. design/screens/sent.yaml chỉ khai loading, empty, error, no-results. Ba trạng thái `ready`, `record`, `forbidden` không được khai mà ca vẫn xanh. Ca đầu tệp (dòng 12) đọc đủ mọi `ST-*` của cùng bảng, nên phần thiếu nằm ở riêng ca mới này. Phép phá tương ứng trong pha.mjs cũng chỉ xoá một dòng của inventory.yaml.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Chú thích của kiểu Told nói ngược luật mới ở cùng tệp**
  Người dùng thấy gì: Người dùng không thấy gì khác. Người sửa mã sau này có thể đọc ghi chú cũ và làm ngăn gửi quay lại cách báo kết quả trước đây.
  Căn cứ: Hiện không ảnh hưởng người dùng, không mất hay lộ dữ liệu, và sửa sau rất rẻ.
  file: `src/modules/messaging/ui/send/told.ts`
  severity: low
  Đề xuất: known-limits

- **Hai tin mất câu trả lời với hai lời nhắn khác nhau: tin sau rõ là không đi thì tin trước bị quên, nút «Gửi» hiện lại không kèm cảnh báo nào**
  Người dùng thấy gì: Mất mạng hai lần với hai lời nhắn khác nhau, rồi tin sau được biết là không đi, thì ngăn không còn nhắc tin đầu có thể đã tới khách. Người gửi bấm tiếp có thể làm khách nhận trùng căn.
  Căn cứ: Hậu quả đáng kể vì khách có thể nhận hai lần, nhưng cần nhiều bước hiếm liên tiếp, không lộ dữ liệu, và người gửi còn xem lại được ở Đã gửi trước khi bấm nếu tin đầu đã tới máy chủ.
  file: `src/modules/messaging/ui/send/told.ts`
  severity: medium
  Đề xuất: known-limits

- **Bấm lại bằng bàn phím mà ra cùng một kết cục thì con trỏ rơi về body**
  Người dùng thấy gì: Người dùng bàn phím bấm gửi lại mà vẫn ra cùng kết quả thì mất vị trí đang đứng và phải dò lại để tới nút.
  Căn cứ: Chỉ gây bất tiện khi mạng chập chờn, vẫn làm tiếp được bằng bàn phím, không mất dữ liệu, và sửa sau rẻ.
  file: `src/modules/messaging/ui/send/lane.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình 5 (tuyên quét lớp, thiếu phần tử): NOTHING_WENT tuyên «mọi kết cục mà khách không nhận gì» nhưng bỏ sót `moved`**
  Người dùng thấy gì: Hôm nay người dùng không gặp gì. Nếu sau này hỏng, câu báo căn vừa đổi có thể hiện lại dù người gửi đã đọc, mà bài kiểm không phát hiện.
  Căn cứ: Hành vi hiện đúng, rủi ro chỉ là hỏng lại về sau ở một câu báo, không mất hay lộ dữ liệu, và bổ sung sau rẻ.
  file: `tests/gui-can-zalo-ngan.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình 3 (assert có mặt chuỗi thay cho quan hệ): ca «two on their way» nhận MỘT trong hai câu, dù hai tin có hai kết cục khác nhau**
  Người dùng thấy gì: Người dùng không gặp gì. Một nhóm bài kiểm về hai tin đang gửi lỏng hơn điều nó nói, nhưng chỗ khác vẫn bắt được lỗi ấy.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu, và đã có bài khác canh cùng hành vi nên công siết thêm ít đáng.
  file: `tests/gui-can-zalo-ngan.test.tsx`
  severity: low
  Đề xuất: wont-fix

- **Hình 5 (tuyên quét lớp, thiếu phần tử): «One for each law of the walks» có 5 phép phá nhưng chỉ phủ 4 trên 5 luật**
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

- **Tin còn đang đi, rời Bảng hàng rồi quay lại: ngăn mời gửi tiếp mà không nói gì về tin trước (r2 · tệp đã đổi)**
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

- **Lời nhắn đang gõ ở thẻ «Chép hoặc chia sẻ» bị xoá mất khi tin gửi trước đó báo xong (r1 · tệp đã đổi)**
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
