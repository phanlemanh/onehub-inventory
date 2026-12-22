# Quét lớp «một chữ bị đọc thành chữ khác» (sau vòng 1)

Vòng 1 nêu bốn ô sai, hai gốc: danh sách dấu nối lệch nhau giữa hai hàm, và so chữ sau khi bỏ dấu. Bảng này là mọi chỗ của
hai gốc trong `guess.ts` và `split-cell.ts`, không chỉ bốn ô ấy.

## Lệnh quét

```bash
grep -nE 'fold\(|groupKey\(|toLowerCase\(' src/modules/imports/guess.ts src/modules/imports/split-cell.ts
grep -nE '\[\^?\\s|WORD_CUT|WORDS' src/modules/imports/guess.ts src/modules/imports/split-cell.ts
npx vitest run tests/nhap-tep-co-khong-doc-dung-nghia.test.ts -t "every spelling|every mark|accents included"
```

Từ trùng không gõ tay: bài kiểm sinh mọi cách đặt dấu của mỗi chữ («da» cho 36 cách viết, «co» 18, …) và đòi chỉ đúng chữ ấy
được đọc.

## Gốc 1: dấu nối

Dấu thử: cách, «,», «/», «;», «-», «–», «—», «và» (hai cách mã hoá), xuống dòng; năm cách nối trong tên trường.

| Chỗ | Trước | Nay |
|---|---|---|
| Chữ của ô, chữ của tên trường | thiếu «–», «—», «và» | một danh sách dấu ở `split-cell.ts`, cả hai hàm dùng |
| Chữ báo bán đứng sau («có–đã bán») | thiếu «–», «—» | dùng cùng danh sách |
| Cắt ô thành phần (`splitCell`) | có đủ | không đổi |

## Gốc 2: chữ trùng nhau khi bỏ dấu

| Chỗ | Ví dụ bị đọc nhầm | Nay |
|---|---|---|
| Từ đầu của ô | «đá granite», «cổ kính», «cô chủ đi vắng» thành có | hỏi người |
| Từ đầu không dấu trong ô có dấu | «da bò», «co giãn tốt», «chua chát», «roi mây» thành có hoặc không | hỏi người |
| Từ nhắc lại câu trả lời | «có đá», «có cỏ», «không cổ» mất chữ | chữ vào ghi chú |
| Chữ của tên trường | «đã bán» ở «Ban công», «đã thuê» ở «Đã đóng thuế» thành có | trường để trống, cả ô vào ghi chú |
| Chữ giao dịch sau «đã» | «đã bẩn», «đã bận», «đã ban hành» thành chữ bán | có, phần sau vào ghi chú |
| Chữ báo bán, mọi cột | «đã bẩn», «bạn rồi», «bán rời» thành đề xuất đã bán | không đề xuất |
| Đếm ô đã cọc | «đã cóc» được đếm | không đếm |
| Từ phủ định đứng trước chữ báo bán | dùng chung cách đọc từ đầu | như hàng đầu |

## Cùng một chữ, hai dạng mã

Tệp từ macOS có thể ghi «đã» bằng chữ và dấu tách rời (NFD). `holdsPersonalData` so ô với bản đã che, mà bản đã che luôn ở
dạng dựng sẵn, nên mọi ô NFD bị coi là có dữ liệu người và không bao giờ được tách (có sẵn trên main). Nay so trên cùng một
dạng. Ô NFD có tên hay số điện thoại vẫn giữ nguyên cả ô: có ca kiểm.

Cùng phép so ấy, luật che đổi «²» thành «2», nên «80 m², đã bán» cũng bị coi là có dữ liệu người và mất đề xuất đã bán. Vế so
nay đổi «²» như `send-rule.ts` đã làm. Chỉ «²»: «½», «③» và các chữ số khác không đổi. Tên hay số điện thoại đứng cạnh diện
tích, hoặc số điện thoại viết bằng «²», vẫn giữ nguyên cả ô.

## Cố ý không đổi

| Chỗ | Vì sao |
|---|---|
| `readYesNo`, đoán kiểu cột | ngoài hợp đồng (mục t3 của vòng 1); chỉ là gợi ý, người nạp đổi được |
| `groupKey` gộp cách viết của trường chọn một, `fold` của mã căn và tên cột | luật gộp đã ký ở hàng trước, không đọc nghĩa có/không |
| `twinsOf` tìm ô giống ô bị che | bỏ dấu là chiều an toàn: che nhiều hơn |
| `noDataHeadOf` | đọc trên chữ gốc, không bỏ dấu |
