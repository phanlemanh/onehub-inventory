# NT-S `nap-tep-trang-thai-da-giao-dich` — thiết kế

Đọc trên main `d2639df8a` ngày 22/12/2026. Hành vi hôm nay lấy từ mã, phép chạy thử của dãy U và phép đếm ở `do/`.

## Hôm nay máy làm gì

| Ô trạng thái | Câu hiện | Trả lời bằng | Căn tạo ra | Chữ gốc ở đâu |
|---|---|---|---|---|
| «Đã bán», «Đang giao dịch» | «Máy chưa hiểu chữ này — gõ cách viết đúng» | ô gõ | Chưa đủ để rao | bản ghi lần nhập, không màn nào hiện |
| «Đã cọc», «Sold», «Đang thuê» | như trên | bốn nút và «Giữ chữ gốc» | theo nút; chưa bấm thì Chưa đủ để rao | như trên; đã bấm một trạng thái thì không giữ |
| Ngừng hẳn, dòng không có lý do | như trên | ô gõ, một câu mỗi dòng | Chưa đủ để rao | bản ghi lần nhập |

Trên 55 tệp thử, 31 tệp có cột trạng thái và cả 31 có chữ đã giao dịch: 49 nhóm, 53 ô. Bấm «Ngừng hẳn» cho cả 49 nhóm thì còn 53 câu, không câu nào trả lời xong được.

## Làm gì

### 1. Hỏi lý do một lần cho mỗi cách viết

- Một hộp cho mỗi cách viết, có số ô, ba nút lý do, rồi các nút trạng thái khác cho người mà «Ngừng hẳn» trong tệp có nghĩa khác. Bấm xong hộp ở lại, nút đã chọn sáng, đổi được.
- Dưới hộp là phần đóng sẵn «Trả lời từng dòng», giữ nguyên các câu theo dòng của NT-C3 (Q11). Bài đã ký của Q11 vì vậy không phải sửa.
- Chỉ gom ở màn, bằng một hàm thuần mà phép đếm E9 cũng gọi. Luật đọc vẫn trả một câu mỗi dòng: mỗi lượt ghi 200 dòng lấy đúng câu của dòng mình.
- `choices.cells[…]` nhận thêm `reason`, tuỳ chọn. Dòng có lý do đi vào `statusTaken`, đường `store.ts` đang ghi trạng thái cùng lý do.
- Thứ tự lý do: tệp ghi, người chọn, đề xuất bán. Dòng có chữ lý do chưa đọc được, và dòng đã lấy lý do từ đề xuất, không vào hộp.

### 2. Câu nói đúng điều máy làm

| | Trước | Sau |
|---|---|---|
| «Đã bán», «Đang giao dịch» | Máy chưa hiểu chữ này — gõ cách viết đúng | Căn mới nạp chưa đặt được trạng thái này. Chọn trạng thái khác; chưa chọn thì căn ở «Chưa đủ để rao». |
| «Đã cọc», «Đang thuê» và chữ trạng thái khác đã có nút | Máy chưa hiểu chữ này — gõ cách viết đúng | Máy chưa biết chữ này. Chọn một trạng thái; chưa chọn thì căn ở «Chưa đủ để rao». |
| Dòng đếm ô đã cọc | 2 ô ghi đã cọc — giữ nguyên chữ trong ghi chú, không thành đề xuất. | 2 ô ghi đã cọc — giữ nguyên chữ, không thành đề xuất. |
| Ngừng hẳn thiếu lý do | Máy chưa hiểu chữ này — gõ cách viết đúng | Cần lý do ngừng. Chưa chọn thì căn ở «Chưa đủ để rao». |

Dòng đếm bỏ chữ «trong ghi chú» vì ô chỉ ghi «Đã cọc» không tách, nên chữ ấy không vào ghi chú (AC-1 của NT-C3); ô nhiều phần thì có.

«Đã bán», «đã bán.» và «ĐÃ BÁN» vào một hộp có bốn nút trạng thái như nhóm «Đã cọc», thay cho ô gõ. Gom cũng ở màn, nên luật đọc và bài cũ giữ nguyên. Tên trạng thái lấy từ nhãn.

### 3. Chữ gốc hiện lại ở căn

- Dòng «Tạo lần chào» trong lịch sử căn thêm: `Trạng thái gốc: «Đã cọc»`. Câu này đúng cho cả căn nạp từ tệp và căn dán vào.
- Chỉ khi chữ trong ô khác tên trạng thái căn nhận. Ô luật che thấy có số điện thoại hay tên người thì không ghi; chữ vẫn ở bản ghi lần nhập như hôm nay.
- Ô viết thường trùng tên với một ô bị che ở dòng khác cũng không ghi: dùng lại luật cặp trùng của NT-C3, tính trên cả tệp rồi mang theo cột, không tính theo từng lượt 200 dòng.
- Quyết định 0057 chỉ cho lịch sử giữ «đã đổi» với chữ tự do. Một trang quyết định mới ghi ngoại lệ này và nối với 0057.
- Hoàn tác lần nhập xoá căn cùng lịch sử, như hôm nay.

### 4. Từ điển không tự đưa chữ đã giao dịch lên Đang bán

- Lúc đọc: câu «Đang bán» cho chữ đã giao dịch có sẵn trong từ điển, từ trước hay thêm ở Cài đặt, không được dùng; ô ấy hỏi. Lọc một lần ở `markTable`, nên bản xem trước, mọi lượt ghi và
  hộp dán đọc như nhau. Câu ấy còn hiện ở Cài đặt mà không có tác dụng khi nạp.
- Lúc học: máy chủ bỏ qua đúng câu ấy khi học ở lượt ghi cuối. Màn gửi gì cũng vậy, nên không lách được từ trình duyệt.
- Danh sách chữ ở một tệp mới, dùng lại chữ báo bán của NT-C3. Câu trả lời khác («Tạm ngừng», «Ngừng hẳn», «Chưa đủ để rao») vẫn nhớ.

## Câu ở Cổng Phạm vi

**Hỏi-1. Một người bấm «Đang bán» cho «Đã cọc» một lần thì tệp sau có tự làm vậy không?**

| Lối | Được | Giá |
|---|---|---|
| (a) **Không nhớ và không dùng câu ấy, tệp nào cũng hỏi — khuyến nghị** | Căn đã cọc chỉ lên Đang bán, tức gửi được cho khách, khi có người bấm cho chính tệp đó | Sàn dùng «cọc» theo nghĩa khác phải bấm lại một lần mỗi tệp, cho mỗi cách viết, kể cả khi đã dạy từ ấy ở Cài đặt |
| (b) Giữ nguyên | Không bấm lại | Một lần bấm nhầm đưa căn đã cọc của mọi tệp sau tới khách mà không ai được hỏi |

Chọn (a) vì hai giá chênh nhau: một lần bấm mỗi tệp, so với gửi cho khách căn không còn bán.

**Hỏi-2. Nạp thẳng thành Đang giao dịch hay Đã bán không? Khuyến nghị: không.**

| Lối | Được | Giá |
|---|---|---|
| (a) **Không; chọn trong bốn trạng thái, chữ gốc hiện ở lịch sử** | Không số nào bịa ra | «Đã cọc» trên Bảng hàng là Tạm ngừng hay Chưa đủ để rao; phải mở căn mới thấy chữ gốc |
| (b) Cho Đang giao dịch | Bảng hàng khớp sổ của sàn | Thiếu ngày cọc và bên mua; nhắc cọc 7 ngày đếm từ ngày nạp nên nhắc sai; ngược lựa chọn «đã cọc» ở Cổng Kế hoạch NT-C3 (20/12) |
| (c) Cho cả Đã bán | Như (b), thêm căn đã bán | Cơ sở dữ liệu bắt buộc giá và ngày chốt, phải nới luật hoặc bịa số; căn Đã bán khoá, nạp nhầm rất khó chữa |

**Hỏi-3. Tệp không có cột lý do thì ghi lý do nào? Khuyến nghị: hỏi một lần cho mỗi cách viết, ba nút, không chọn sẵn.** Lối khác: tự ghi «Chủ bán nơi khác» cho chữ báo bán;
bớt một lần bấm, nhưng căn do chính sàn bán cũng thành «Chủ bán nơi khác». Ngừng hẳn là trạng thái cuối, chào lại phải mở lần chào mới.

**Hỏi-4. Chữ gốc hiện ở đâu? Khuyến nghị: lịch sử của căn.** Mọi sàn đều có. Việc này nới quyết định 0057, vốn không cho lịch sử giữ chữ tự do.
Giá: lịch sử không sửa được, mọi người trong sàn đọc được, và luật che không bắt hết tên viết thường.
Lối khác: «Ghi chú» của sàn, thấy ngay trên Bảng hàng và hàng xuống T2; sàn chưa có trường ấy thì không thấy gì, trái điều anh mở hàng này để có.

## Trạng thái của màn

| Trạng thái | Màn | Khổ |
|---|---|---|
| nhom-da-ban: câu mới, bốn nút | Nạp tệp, bước Giá trị và mã | 1024, 1440 |
| ly-do: hộp lý do, số ô, ba nút | Nạp tệp, bước Giá trị và mã | 1024, 1440 |
| ly-do-da-chon: nút đã chọn sáng, phần từng dòng đang mở | Nạp tệp, bước Giá trị và mã | 1024, 1440 |
| lich-su-co-chu: dòng tạo lần chào có chữ gốc | Bảng hàng, hồ sơ căn | 390, 1440 |

## Tệp sẽ chạm

| Tệp | Sửa gì | Hàng khác cũng chạm |
|---|---|---|
| `src/modules/imports/table.ts` | nhánh Ngừng hẳn thiếu lý do; thứ tự lý do; lọc từ điển | NT-D |
| `src/modules/imports/mark.ts`, `imports-http.ts` | câu trả lời của dòng nhận `reason` | NT-D |
| `src/modules/imports/column-facts.ts` | cột trạng thái mang danh sách dòng trùng tên bị che | NT-D, dãy A |
| `src/modules/imports/store.ts` | chuyển chữ gốc sang căn mới; không nhớ câu ở mục 4 | NT-D, dãy A |
| `src/modules/imports/deal-words.ts`, `status-questions.ts` (mới) | danh sách chữ đã giao dịch; hàm gom câu hỏi trạng thái | không |
| `src/modules/imports/ui/copy.ts` | hai câu | NT-D |
| `src/modules/imports/ui/value-questions.tsx` | hộp lý do, nút cho «Đã bán» | không |
| `src/modules/listings/create.ts` | nhận chữ gốc, đưa vào sự kiện tạo | NT-D |
| `src/modules/listings/events.ts`, `events.test.ts` | sự kiện tạo mang chữ gốc | không |
| `src/modules/listings/ui/history-copy.ts`, `ui/record-parts/history.tsx` | một dòng chi tiết | không |
| `ontology/entities/ListingEvent.yaml`, `wiki/entities/listing-event.md` | mô tả sự kiện tạo | không |
| `wiki/decisions/` một trang mới, một dòng nối ở `0057` | ngoại lệ của 0057; số trang do giám sát cấp | không |
| `tests/nap-tep-trang-thai-da-giao-dich.test.tsx`, `tests/db/…db.test.ts`, `tests/e2e-db/…spec.ts` | bài mới | không |

Bảy tệp trùng NT-D: chỉ sửa trong hàm của mình, không sắp lại, không đổi tên. `store.ts`, `mark.ts` và `column-facts.ts` chờ `nap-tep-co-khong-giu-chu` vào main.
Từ 23/12 hàng này đứng thẳng trên main và vào trước NT-D; NT-D vào sau thì gỡ chỗ chung ở `column-facts.ts`, `store.ts` và `table.ts`.
Không chạm: migration, `edit-rules.ts`, `cell-value.ts`, `import-wizard.tsx`, phần còn lại của hồ sơ căn.

## Giới hạn đã biết trước

- Phần trả lời từng dòng chỉ nhận trạng thái khác, như hôm nay; một nhóm có một lý do. Dòng cần lý do khác thì chọn trạng thái khác rồi đổi căn ấy trên Bảng hàng.
- Tệp sau cùng cách viết được hỏi lại lý do một lần: từ điển nhớ trạng thái, không nhớ lý do.
- Trên điện thoại, căn có từ ba việc mới hơn thì phải bấm «Xem cả…» mới thấy dòng tạo lần chào.
- Chữ đã giao dịch ngoài danh sách đóng thì theo luật cũ: máy hỏi lần đầu, và nhớ câu trả lời.
- Luật che không bắt tên viết thường. Khi một ô của tệp viết tên ấy ở dạng luật che bắt được thì mọi dòng viết lại nó
  đều bị giữ khỏi lịch sử, dù phần chữ còn lại khác; khi không dòng nào viết như vậy thì tên viết thường có thể vào lịch sử.
- Ô viết lại một phần tên mà không có họ và cũng không có tiếng xưng hô ngay trước («thử đang thuê» cạnh «Trần Văn Thử») thì
  không nhận ra. Cũng không nhận ra: họ mà luật che không có trong danh sách khi chỉ viết lại họ và tên («cao mẫu» cạnh «Cao
  Hoàng Mẫu»), tên không dấu trùng cả hai chữ với chữ trạng thái («Dang Dat»), và «anh bán». Chiều ngược lại, vài ô sạch có thể mất chữ gốc vì trùng chữ với
  một tên đã che: chữ gõ không dấu như «dat», «giao» trong ô bị che được coi là tên, nên «Lẻ, đã bán» cạnh «LE VAN MAU DA COC» không vào lịch sử.
