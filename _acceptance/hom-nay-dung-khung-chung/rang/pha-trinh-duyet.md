# Chiều đỏ chỉ trình duyệt mới thấy

Mỗi cách phá dưới đây chạy một lần, trên cây chép ở máy trình duyệt, có `node_modules` thật (`cp -cR`, vì Turbopack bỏ qua đường nối): sửa
đúng chỗ ghi ở cột hai, chạy bài, trả tệp về như cũ. Không cách nào nằm trong nhánh. Các nhóm `khung-that`, `goi-that` của `chay.sh` chỉ
chạy lại bài, không phá. Câu trong ngoặc kép là câu máy in ra. Một ô ghi «chờ chạy» là lời hứa, chưa phải số đo: `chay.sh vua` đỏ khi bảng còn
một dòng như thế, hay thiếu một dòng. Phá xong, cây chép so băm với bản đã đo: 0 tệp lệch.

Năm dòng của `cham-hai-lan-khong-doi-gia` thay cho năm cách phá `call-result.tsx` mà hồ sơ ấy khai ở 1440: ở cỡ đó nay là khung chung.

Bản đã đo: `src/` của `062778b0d` (không đổi từ `b875892aa`), cộng các bài trình duyệt của `897a38760`; dòng nào đo ở bản khác thì ghi bản ấy.

Bài cũ `ho-so-can` chạy trong `make e2e`, không trong nhóm nào của `chay.sh`, nên không có dòng ở bảng. Ca «opens full screen…», 360 và
414, đo 28/12 trên `24f1c0bd1`, máy Studio: chèn một đoạn chữ ngay trước hồ sơ ở `record-panel.tsx` (13:30) thì «record» cần
`listing-record`, có `record-panel-content`; cho lớp bọc thân khung một hộp thật, `block` thay `contents` (13:31), thì «record» có `null`.
Không phá thì cả hai khổ xanh.

| Phép | Phá gì, ở đâu | Bài phải đỏ | Câu đỏ thấy được | Chạy lúc nào, trên bản nào |
| --- | --- | --- | --- | --- |
| E2 | `call-mode-rules.ts`, `sheetCall` (ngăn đáy): gửi thay đổi giá thay vì cuộc gọi | `hom-nay-cuoc-goi`, ca «Active: every outcome» ở 360 | «owner_calls: 0 dòng, Active PriceLowered từ Hôm nay», cần 1, có 0. Ở 1440 ca ấy xanh, xem dòng dưới | 28/12 06:54 |
| E2 | `call-mode-rules.ts`, `buildCall` (khung): như trên | ca ấy ở 1440 | cùng câu, cần 1, có 0. Ở 360 ca ấy xanh | 28/12 07:07 |
| E2 | `call-mode.tsx`: lần bấm lưu thứ hai không bị chặn | `hom-nay-cuoc-goi`, ca «two presses» ở 1440 | «the page sent more than one call», cần 1, có 2 | 28/12 06:52. Đo lại 14:40 trên `24f1c0bd1`, máy Studio: cùng câu |
| E2 | `call-result.tsx`: như trên, ở ngăn đáy | ca ấy ở 360 | cùng câu, cần 1, có 2 | 28/12 07:08 |
| E2 | Câu trả lời giả của bài `mot-khoi-mot-kieu`, không phải sản phẩm: chỉ có mã căn và phiên bản, như trước khi sửa bài | `mot-khoi-mot-kieu`, ca «a status picked, a call logged» ở 360 | «locator.click: Test timeout of 30000ms exceeded», chờ nút «Ghi chủ nhà». Đỏ vì hết 30 giây, không phải vì câu đo: danh sách nhận cả câu trả lời, căn mất trạng thái, trang về màn báo lỗi. Trả lời đủ căn thì ca xanh, 13:11 | 28/12 13:10, `bc46719f4`, máy M6-01. Đo lại 13:29 trên `24f1c0bd1`, máy Studio: cùng câu |
| E4B | `account-menu.tsx`: «Đăng xuất» gọi máy chủ mà không hỏi khung | `roi-trang-doi-phien`, hai ca «Đăng xuất», Hôm nay và Bảng hàng ở 1440 | «no question came» | 28/12 19:28, `8a6f03e8d` cộng bản vá vòng hai, máy Mini M6-01 |
| E4B | `company-switch.tsx`: đổi sàn gọi máy chủ mà không hỏi khung | `roi-trang-doi-phien`, bốn ca đổi sàn: từ menu tài khoản và từ thanh trên, hai màn ở 1440 | «no question came» | 28/12 19:30, `8a6f03e8d` cộng bản vá vòng hai, máy Mini M6-01 |
| E4B | `company-switch.tsx`: bỏ `closeOnClick`, bảng chọn sàn ở thanh trên không đóng khi bấm | `roi-trang-doi-phien`, hai ca «thanh trên, tên sàn» ở 1440 | «a menu stands under the question». Menu tài khoản không có `closeOnClick` mà hai ca của nó xanh (19:32): menu tự đóng | 28/12 19:31, `8a6f03e8d` cộng bản vá vòng hai, máy Mini M6-01 |
| E4B | `unit-jump.tsx`: ô tìm đi tới Bảng hàng mà bỏ mã đã tìm | `roi-trang-hoi-truoc`, hai ca «thanh trên, ô tìm: hỏi» ở 1440 | «it went, and not to the place it was sent to» | 28/12 19:33, `8a6f03e8d` cộng bản vá vòng hai, máy Mini M6-01 |
| E7 | `bottom-sheet.tsx`: bỏ trần cao `max-h-dvh` | `hom-nay-dung-khung-chung`, AC-7 ở 667×375, 844×390 và chữ 200 % | «lower: the sheet stands from -45 to 375», «from -30 to 390». Ca chữ 200 % đỏ vì hết 30 giây, không phải vì câu đo. Ca 360×640 xanh | 28/12 06:56 |
| E7 | `record-pin.ts`: trả mốc 800 cho bề rộng vùng | cùng bài, AC-8 ở Bảng hàng: vùng 656, 688, 700, 799 và hai ca cột thứ hai | «locator('[data-slot="call-mode"]') … element(s) not found», 6 trong 11 ca. Bốn ca Hôm nay xanh: Hôm nay không hỏi mốc này | 28/12 06:57 |
| E7 | `call-result.tsx`: bỏ trống `ANSWERS_WRAP`, chữ dài không xuống dòng | cùng bài, AC-8, tám ca khung 320 của hai màn | «words, or a key's letter, out of their button», ví dụ chữ «K» của «Không nghe máy». Ca chữ 200 % xanh, xem dòng dưới | 28/12 06:58 |
| E7 | `call-result.tsx`: `PAIRS` luôn hai cột **và** `ANSWERS_WRAP` bỏ trống | cùng bài, AC-7, ca chữ 200 % | «none: the words «Không nghe máy» leave their place», cả ở «lower» và «deal». Ba ca kia xanh | 28/12 07:21, `a1292a6cc` |
| E7 | `call-calc.tsx`: bỏ phần xuống dòng của `FEE_PAIR` (đúng như mã trước khi chữa) | cùng bài, AC-8, hai ca «no button is fuller than the room it keeps» | «words, a key or a ✓ out of the room of their button», chỉ nút «Không bao phí · Alt 2», cả hai màn. Có phần ấy thì cả 13 ca của AC-8 xanh | 28/12 08:35, `a6ee1cda3` ghép thử ZL-5, cộng bài mới |
| E7 | `focus-in-place.ts`: trả tiêu điểm mà để trình duyệt tự cuộn | cùng bài, ca «keeps its place … all but gone» ở 1440 | «the row is not just clear of the bar», cần 56, có 254. Hai ca dòng còn thấy vẫn xanh, nên có thêm ca này | 28/12 07:06, ca ấy vào kho sau đó ở `a1292a6cc` |
| E7 | `ask-panel.tsx`: bỏ lề quanh ô viết | cùng bài, ca «the ring around the box one writes in is whole» ở 1024 và 1440 | «px left for a ring of 3», cần từ 3, có 0 | 28/12 06:53 |
| E7 | `call-mode.tsx`: nút lưu cao 24 | `nut-luu-dung-cho`, ca «nút lưu ở Hôm nay cao bằng nút ấy ở Bảng hàng» ở 1024 và 1440 | «lower than the frame's buttons», cần từ 28, có 24 | 28/12 06:54. Đo lại 14:41 trên `24f1c0bd1`, máy Studio: cùng câu |
| E7 | `own-press.ts`: bỏ khoá giữ lần bấm thứ hai (`early` so với 0) | `nut-luu-dung-cho`, ca «từ hồ sơ: chạm lần nữa ngay khi lưu hỏng thì không gửi lại» ở 360, 414, 1024 và 1440 | «a second tap sent the call again», cả bốn cỡ | 28/12 22:32, `eb9fbb235` cộng dòng sửa của ca ấy (chờ cả `call-failed`), máy Mini M6-01. Không phá thì cả bốn cỡ xanh |
| E7 | `call-mode.tsx`: «Lưu cuộc gọi» bấm lần nữa thì tự xác nhận giá | `cham-hai-lan-khong-doi-gia`, nhóm «call · from Today» ở 1440: bấm hai lần cách 700 ms, Enter từ nút cách 700 ms, phím cách | «bấm hai lần đã ghi giá», «phím Enter vừa hỏi đã trả lời luôn», «phím cách hai lần đã ghi giá» | 28/12 10:39, `bc46719f4` (đã ghép ZL-5), máy Studio. Trước khi ghép, 07:42 trên `a6ee1cda3` cộng bài đã sửa: cùng câu. Đo lại 14:44 trên `24f1c0bd1`, máy Studio: cùng câu |
| E7 | `call-mode.tsx`: Ctrl + Enter không qua lớp chặn, lần hai thì tự xác nhận | cùng nhóm, từ ô giá: giữ phím, cách 80 và 200 ms | «phím Enter vừa hỏi đã trả lời luôn» | 28/12 10:40, `bc46719f4` (đã ghép ZL-5), máy Studio. Trước khi ghép, 07:45 trên `a6ee1cda3` cộng bài đã sửa: cùng câu. Đo lại 14:46 trên `24f1c0bd1`, máy Studio: cùng câu |
| E7 | `call-mode.tsx`: nút xác nhận đứng trên bề ngang nút lưu | cùng nhóm, ca «the question stands clear of the button just pressed» | «nằm dưới ngón tay: Kết quả cuộc gọi, nút xác nhận» | 28/12 10:41, `bc46719f4` (đã ghép ZL-5), máy Studio. Trước khi ghép, 07:47 trên `a6ee1cda3` cộng bài đã sửa: cùng câu. Đo lại 14:47 trên `24f1c0bd1`, máy Studio: cùng câu |
| E7 | `call-mode.tsx`: câu hỏi mở thì tiêu điểm nhảy về nhóm kết quả | cùng nhóm, hai ca «opens the question on the way out» | «tiêu điểm rời chỗ vừa bấm» | 28/12 10:42, `bc46719f4` (đã ghép ZL-5), máy Studio. Trước khi ghép, 07:51 trên `a6ee1cda3` cộng bài đã sửa: cùng câu. Đo lại 14:49 trên `24f1c0bd1`, máy Studio: cùng câu |
| E7 | `call-mode.tsx`: nút xác nhận tự nhận tiêu điểm | cùng nhóm, Enter từ nút cách 700 ms | «phím Enter vừa hỏi đã trả lời luôn» | 28/12 10:43, `bc46719f4` (đã ghép ZL-5), máy Studio. Trước khi ghép, 07:54 trên `a6ee1cda3` cộng bài đã sửa: cùng câu. Đo lại 14:51 trên `24f1c0bd1`, máy Studio: cùng câu |
| E7 | `ask-panel.tsx`: chặn cuộn trong khung, `overflow-hidden` thay `overflow-y-auto` | `nhan-chu-nha-man-thap`, ca 844×390 | «out of reach», tám dòng, có «long-words: «Gửi»: -6 of 32 px». Ở 667×375 ca kia xanh, vì là ngăn đáy | 28/12 14:43, `24f1c0bd1` cộng bài này, máy Studio |
| E9 | `page.tsx`: đọc hồ sơ theo địa chỉ cho người không có Hôm nay | `hom-nay-quyen`, cả ba vai không có Hôm nay | «sent with the page» | 28/12 06:49 |
| E9 | `list-units.ts`: gửi hồ sơ của mọi căn | `hom-nay-quyen`, căn của chính môi giới | «sent with Today: a unit neither on the list nor in the address» | 28/12 06:49 |
| E9 | `list-units.ts`: hồ sơ ở Hôm nay thiếu mục giấy tờ | `hom-nay-quyen`, căn của người khác | «parts, buttons and fields» | 28/12 06:50 |
| E12 | `call-calc.tsx`: biểu phí không bao giờ tới | bài chụp ảnh `rang/anh.pw.ts`, ca «the record: a call» | «the fees of the calculator were never read» | 28/12 19:27, `8a6f03e8d` cộng bản vá vòng hai, máy Mini M6-01 |
| E13 | Bài `hom-nay-doc-lai`, không phải sản phẩm: phép tìm các phần của hồ sơ không thấy phần nào | `hom-nay-doc-lai`, hai trong ba ca ở 1440 | «the scene: no part of the record is found» | 28/12 19:33, `8a6f03e8d` cộng bản vá vòng hai, máy Mini M6-01 |
