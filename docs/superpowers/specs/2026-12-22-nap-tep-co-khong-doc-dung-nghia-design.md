# Thiết kế — nạp tệp đọc đúng nghĩa ô có/không

Hợp đồng: `_acceptance/nap-tep-co-khong-doc-dung-nghia/contract.md`. Nền: PR #405 (`nap-tep-co-khong-giu-chu`).

## Vấn đề

`readYesNoPart` lấy một từ đầu làm câu trả lời và coi mọi chữ sau là phần thừa. Ba hệ quả: từ phủ định bị tách khỏi chữ nó phủ
định («chưa cọc» để lại «cọc»); «đã» luôn là có, kể cả khi nó mở đầu một cụm khác («đã cọc»); «N» của «N/A» thành không. Lỗi
thứ tư: ô bị cắt ở dấu tách trước khi so với tên trường, nên tên có dấu tách không bao giờ khớp trọn.

## Cách làm

Giữ một cửa đọc: `readYesNoPart` (`guess.ts`) và `planYesNo` (`split-cell.ts`). Bốn luật, xét theo thứ tự:

1. Ô mở đầu bằng một cách viết «không có dữ liệu» → phần đọc rỗng, trường trống; đứng một mình thì không ghi chú, còn chữ khác thì
   cả ô vào ghi chú.
2. Cả ô đọc trọn được bằng `readYesNoWhole` → không cắt. Sửa lỗi tên có dấu tách.
3. Ô MỞ ĐẦU bằng «đã» + chữ giao dịch không có trong tên trường → phần đọc rỗng, cả ô vào ghi chú.
4. Từ đầu nuốt các từ cùng ý đứng liền sau («có», «rồi», «đã» sau từ có; «có» sau từ phủ định), trừ «đã» đứng ngay trước chữ giao
   dịch: «có đã cọc» ra có và ghi chú «đã cọc». Sau đó còn chữ khác: từ đầu là
   có thì phần còn lại vào ghi chú như #405; từ đầu là phủ định thì cả cụm vào ghi chú.

`markValue` đọc phần rỗng thành trường trống sẵn (`readValue`, nhánh `empty`), nên không cần sửa `cell-value.ts`. Đây là đọc mã, chưa
chạy; ca đầu tiên của kế hoạch phải chứng điều này trước khi làm tiếp.

Từ phủ định vì thế có mặt ở hai nơi: giá trị của trường và ghi chú. Bộ đếm chữ của #405 cấm một chữ ở hai nơi, nên hàng này khai
đúng ngoại lệ ấy cho từ phủ định.

Màn: `SplitBox` đã vẽ được ô không có phần giá trị (`value-questions.tsx`, nhánh `g.read ? … : null`), nên «đã cọc» hôm nay hiện đúng một dòng
«vào ghi chú» và không nói trường trống. Chủ kho chọn thêm dòng «<tên trường> để trống — ô không ghi có hay không», tiêu đề «Chữ của ô đi vào đâu» và
câu giải thích «Mỗi ô dưới đây ghi rõ chữ nào vào trường, chữ nào vào ghi chú. Chữ báo đã bán chỉ thành đề xuất.»: câu cũ nói «phần còn lại vào ghi chú», sai với ô «chưa cọc» giữ cả cụm. Ô «N/A» không có phần nào sẽ thành khung rỗng; `splitGroupsOf` bỏ qua ô tách không có phần nào để hiện.

## Lối đã bỏ

- Hỏi người cho mọi ô phủ định còn chữ khác: đúng nghĩa nhưng thêm một câu hỏi cho mỗi cách viết.
- «đã» + mọi chữ lạ đều không phải câu trả lời: tệp mẫu giống thật có nhiều ô «đã xác nhận», luật ấy làm trống cả nhóm.
- Dùng danh sách chữ giao dịch của NT-S: danh sách ấy cho cột trạng thái và bỏ qua cụm phủ định; dãy C khuyên không dùng chung.
