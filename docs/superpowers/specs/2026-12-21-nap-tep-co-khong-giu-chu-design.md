# Design — nap-tep-co-khong-giu-chu

Hồ sơ: `_acceptance/nap-tep-co-khong-giu-chu/contract.md`. Mở từ Ngoài-A của NT-C3 (sổ `nap-tep-tach-o-nhieu-nghia`, `d-20261221T133304Z-42`). Viết trên main `51ea28c0a`, sau khi NT-C3 (#391) gộp.

## Cách làm khuyên

1. **Một kiểu tách mới cho cột có/không.** Hiện `splitKindOf` (`column-facts.ts`) trả `field` cho mọi trường riêng, và
   `planSplit` (`split-cell.ts`) với `field` chỉ rút chữ báo bán. Thêm kiểu `yes-no` khi trường riêng (có sẵn hay mới
   tạo từ tệp) có `kind === "boolean"`. Mọi chỗ đọc kiểu tách đã đi qua một hàm, nên bản xem trước và lô cuối cùng nhận
   kiểu mới, không có luật ở hai nơi (bài học vòng 2 của NT-C3).
2. **Đọc phần ô của kiểu `yes-no`:**
   - Tách ô bằng `splitCell` như cũ (dấu phẩy, chấm phẩy, gạch có cách, xuống dòng, «và»). Phần đầu có từ có/không thì
     phần ấy là phần đọc; các phần sau là ghi chú, trừ chữ báo bán (thành đề xuất) và «đã cọc» (đếm như NT-C3).
   - Trong phần đọc, chữ sau từ có/không: các chữ đều có trong tên trường (đã gấp dấu) thì là chữ tên trường, đọc cùng
     giá trị như hàng 11. Còn chữ khác thì phần chữ khác vào ghi chú [Hỏi-1]. Đây là chỗ duy nhất hàng này tách ô không
     theo dấu phân cách; chỉ áp cho kiểu `yes-no`.
   - Không có từ có/không ở đầu phần nào: không tách, ô đọc cả ô như trước (câu hỏi `wrong-kind`).
3. **Không chỗ đi cho ghi chú:** dùng lại `noteRule` / `keepNoteWhole` của NT-C3. Ô đọc lại cả ô bằng `markWhole`, hỏi
   theo khoá cả ô. Riêng kiểu `yes-no`, `markWhole` không được gọi `readYesNo` trên cả ô (chính là lỗi): ô có chữ khác
   thì hỏi, `readYesNo` chỉ dùng khi ô là một từ hoặc từ + chữ tên trường.
4. **`readYesNo` giữ nguyên chữ ký** cho đường đoán cột (`guess.ts:325`). Thêm một bộ đọc thuần, ví dụ
   `readYesNoPart(raw, fieldName) → { value, rest }`, đặt ở `guess.ts` (cùng chỗ với danh sách từ), có bài thử đơn vị riêng.

## Thứ tự gộp và nhánh

- Cắt từ main sau khi #391 gộp. Không chồng lên nhánh NT-C3.
- Không migration: ghi chú của tin đã có từ NT-C3.

## Ontology

`ontology/entities/ImportRun.yaml`: luật `cell-split` thêm một câu cho trường có/không; luật `note-destination` không
đổi. Gọi tên trong mô tả PR vì đổi nghĩa nghiệp vụ.

## Rủi ro

- Ô «có ảnh» ở trường tên khác («Hình đầy đủ») sẽ đưa «ảnh» vào ghi chú. Chấp nhận theo Hỏi-1, hoặc mở rộng «chữ tên
  trường» thành danh sách từ gần nghĩa — khuyên không, giữ một luật đơn giản.
- Lô cuối (trường mới tạo từ tệp) đọc lại kiểu tách từ `fileNoteRulesOf`: phải có bài DB ở cả hai lô (E3).

## Đặc tả UX

Không có: hàng không thêm màn, thành phần hay chữ nào. Bản xem trước dùng lại cột ghi chú và câu hỏi theo cả ô của NT-C3. Sổ ghi dòng `descope` «bỏ đặc-tả-UX». Phép nhìn E6 (ui-check) vẫn chụp bản xem trước ở bốn khổ.
