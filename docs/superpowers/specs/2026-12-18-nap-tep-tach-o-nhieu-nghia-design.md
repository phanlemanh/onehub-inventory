# NT-C3 — Tách ô nhiều nghĩa ở bản xem trước (thiết kế, NHÁP)

Hồ sơ: `_acceptance/nap-tep-tach-o-nhieu-nghia/` · hạng T3 · màn `nhap-tep` · mốc Ra mắt 21/12. Nháp ngoài kho, dãy C,
18/12, đọc trên main `9e3f87bca` và nhánh NT-C2 `32e0407f9` (#362, chưa có mã). Mở khi NT-C2 và NT-K2 đã gộp.

## Vì sao

Tệp của chủ nhà hay gộp nhiều nghĩa vào một ô: «Sổ hồng, chủ k nghe máy, đã bán». Hôm nay cả ô thành một câu hỏi giá trị,
hay bị ghi nguyên vào một trường riêng. Phần chuẩn («Sổ hồng») không vào trường Pháp lý, và «đã bán» không thành gì.

## Cách làm

1. **Hàm tách thuần** `splitCell(raw, column): Split` ở `src/modules/imports/split-cell.ts`. Hàm tách theo dấu phân cách
   (Hỏi-4) thành các phần, giữ vị trí từng phần. Hàm chạy **trước** `groupKey` của NT-C2, vì khoá ấy xoá dấu phân cách.
2. **Đọc từng phần** trong `markTable` (`mark.ts`): mỗi phần đi qua `closedValue` và `groupKey` của NT-C2.
   - Cột tập đóng: phần khớp giá trị là «đọc ra».
   - Cột chữ tự do (Pháp lý, Tài chính): phần «đọc ra» khi `groupKey` của nó trùng một ô trọn vẹn khác của cột, hay trùng một
     cách viết đã nhớ của sàn. Sau đó phần ấy đi tiếp qua luật chữ tự do của NT-C2.
   - Trường riêng: chỉ rút tín hiệu bán ra.
   - Ô có câu nghi ngờ của NT-C không tách.
   - Ô có đúng một phần đọc ra và ít nhất một phần không thì thành ô nhiều nghĩa. Còn lại giữ như hôm nay.
3. **Tín hiệu bán** (Hỏi-2) thành một đề xuất trạng thái gắn với dòng, dấu «cần người». `table.ts` gom đề xuất cùng tín hiệu
   thành một câu theo nhóm (Hỏi-3), đi trong `choices` như câu trả lời giá trị của NT-C2. Đề xuất không vào từ điển của sàn.
4. **Ghi** trong `writeBatch` (`store.ts`, chỉ hàm này):
   - phần đọc ra ghi vào trường chuẩn;
   - phần còn lại ghi vào ghi chú theo Hỏi-1, nguyên chữ, giữ thứ tự;
   - trạng thái chỉ ghi khi người đã nhận đề xuất.

   Hoàn tác không đổi luật: gỡ mọi thứ lần nhập ghi, kể cả trường riêng «Ghi chú» do lần nhập tạo.

5. **Màn**: khối cách tách nằm trong bước Giá trị và mã, cạnh `ValueBox` của NT-C2. Khối cho thấy phần nào vào đâu, kèm nút
   nhận / bỏ cho đề xuất. Bản bấm được (`design-pass`) dựng ở S1 thật, trên mã NT-C2 đã gộp.

## Lựa chọn đã loại

- Gộp nhóm trước rồi mới tách: khoá nhóm xoá dấu phân cách (dòng sổ 1).
- Tách theo «+»: NT-C2 coi «+» là dấu mang nghĩa.
- Không đụng trường riêng: bỏ sót «Đã bán» trong «Tình trạng căn», cột lẫn nghĩa chính của tệp chủ nhà (Hỏi-4).
- Tự đổi trạng thái khi thấy «đã bán»: trái luật «người quyết» của câu giao.

## Rủi ro

- Phần còn lại có thể mang số người: ô nghi ngờ của NT-C không tách, giữ luật NT-C.
- Trùng năm tệp mã với NT-C2 và `store.ts` với NT-K2: mở sau khi cả hai gộp.
- Tên hàm của NT-C2 theo kế hoạch #362: chốt lại khi NT-C2 đã gộp.
