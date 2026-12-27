# Review findings: gia-chua-ro-don-vi (round 2)

## Trong hợp đồng

- **Giá bị hỏi vì «giá xa», sau khi trả lời riêng, lọt vào câu gộp đơn vị của cột: hiện câu hỏi thừa với hai nút không có tác dụng, và có thể đẩy các ô đang hỏi đơn vị ra khỏi câu gộp** — `src/modules/imports/price-question.ts:122` · medium · AC: AC-10
  Trong `smallPrices`, một ô chưa trả lời chỉ được nhận khi `why === "price-unread"`. Ô đã trả lời thì được nhận chỉ vì `cell.why === "chosen"` (`if (!isAsked && cell.why !== "chosen") return []`), không xét trước đó ô bị hỏi vì lý do gì. `markWhole` trả `chosen` cho mọi lý do hỏi, kể cả `price-far`. Vì vậy số nhỏ bị hỏi vì xa giá ở giữa của cột sẽ gia nhập nhóm «chưa rõ đơn vị» ngay khi người nạp trả lời nó.  Đã chạy lại bằng `mark` (tests/support/doc-gia.ts) rồi `priceQuestionsOf`, tiêu đề «Giá», người nạp chọn «Triệu». Câu trả lời riêng có `raw`, như ô gõ `TypedAnswer` ghi.  1) Cột `3000;3100;3200;3300;3400;25000;26000`: hai ô cuối là `price-far`, lúc đầu không có câu gộp nào. Trả lời riêng `25000` là «25 tỷ» rồi `26000` là «26 tỷ» thì `priceQuestionsOf` trả về một câu gộp mới gồm đúng hai ô ấy, cả hai `isOwn: true`, `chosen: null`. Theo `PriceColumnBox`, màn sẽ hiện ««25000» là 25 triệu hay 25 tỷ?» cho hai giá vừa trả lời xong. Bấm nút nào cũng không đổi gì, vì `answerAll` bỏ qua mọi ô `isOwn` và trả `{}`.  2) Cột `4650;4660;4670;4680;4690;4,650;4,700;40000;41000;42000`: lúc đầu câu gộp đúng là `4,650` và `4,700`. Sau khi trả lời riêng ba giá xa (40, 41, 42 tỷ), `medianOf(all)` nhảy lên 40000, nên `isFarPrice` loại `4,650` và `4,700` khỏi nhóm. Câu gộp chỉ còn ba giá đã trả lời, với hai nút không tác dụng. Hai ô vẫn đang `ask:price-unread` mất câu gộp và phải trả lời từng ô.  Kết quả này trái AC-10: câu gộp chỉ dành cho số nhỏ đang bị hỏi đơn vị, còn giá xa phải đứng ngoài và được hỏi riêng. Giá ghi ra không sai. Hướng sửa: chỉ nhận ô `chosen` khi lý do hỏi ban đầu của nó là `price-unread`, ví dụ giữ lý do gốc trong `CellMark` hoặc đọc lại ô khi bỏ câu trả lời.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Trường mới `priceBefore` được ghi vào `import_runs.contexts` nhưng ontology và glossary chưa nói tới**
  Người dùng thấy gì: Người nạp tệp không thấy gì khác. Người đọc dữ liệu đã lưu theo từ điển thuật ngữ có thể hiểu nhầm đơn vị giá của lần nạp trước là đơn vị giá của tệp này.
  Căn cứ: Không ảnh hưởng người dùng và không mất hay lộ dữ liệu, chỉ là mô tả còn thiếu, bổ sung sau rất rẻ.
  file: `src/modules/imports/file-context.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 — Tuyên quét LỚP nhưng chỉ có điểm-case: bảng «Every order…» của ô «thực nhận» thiếu mọi thứ tự gõ ô giá của kết quả SAU «thực nhận», gỡ hẳn luật ấy mà bài vẫn xanh**
  Người dùng thấy gì: Hôm nay người dùng chưa gặp lỗi nào từ chỗ này. Nếu sau này ai sửa làm hỏng việc giữ giá gõ tay sau ô «thực nhận», bài kiểm sẽ không báo, và cuộc gọi có thể bị chặn hoặc giá gõ tay bị ghi đè.
  Căn cứ: Sản phẩm hiện không sai nên chưa có hậu quả cho người dùng, và bổ sung trường hợp kiểm sau này rẻ.
  file: `tests/gia-chua-ro-don-vi-man.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 — Tuyên quét LỚP nhưng chỉ có điểm-case: bài «every caller of the price reader is listed» chỉ nhận chữ `readPrice(` và một hàm bọc `readFloor`, bỏ lọt hàm bọc đã export `priceOf`**
  Người dùng thấy gì: Người dùng hiện không gặp gì. Nếu sau này thêm một ô giá mới đi đường vòng, bài kiểm có thể không nhắc rằng ô ấy chưa được xét.
  Căn cứ: Chỉ là lưới an toàn cho thay đổi về sau, không có giá nào đang sai hay dữ liệu bị mất, và siết lại sau rẻ.
  file: `tests/gia-chua-ro-don-vi-man.test.tsx`
  severity: medium
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
