# Thiết kế: gia-chua-ro-don-vi

## Hai chỗ chữa, không phải một

1. **Bộ đọc giá chung** (`src/modules/listings/edit-rules.ts`, `readNumber`): hai dấu nghìn phải cùng loại. Một dòng. Đã thử trên `main` `9796466ff`: 9 ca đỏ ở ô bảng, hồ sơ căn và phiếu gọi
   đều xanh, 74 bài của bộ đọc vẫn xanh. Chưa chạy trên trình duyệt.
2. **Nạp tệp** (`cell-readers.ts`, `column-facts.ts`, `price-past.ts`, `file-context.ts`): cần luật riêng cho ô lẫn dấu. Chỉ chữa bộ đọc chung thì ô rơi sang lối đọc theo đơn vị: khi đơn vị là «Triệu»,
   `4.650,000` ra 4,65 tỷ và `465.000,500` ra 465 tỷ. Đo 864 tổ hợp: hôm nay 382 ghi thẳng, sau bản một dòng còn 64, hỏi thêm ngay tại ô thì 0.
   Ô lẫn dấu vẫn tính vào giá ở giữa bằng cách đọc cũ («A cell asked for its unit still counts when the others are compared»). Bản thử bỏ nó ra khỏi phép so làm ô 46,5 tỷ đang bị hỏi vì xa
   lại được ghi, nên bỏ lối ấy. Vì vậy bộ đọc chung cần giữ một cách đọc cũ chỉ dùng để so, không bao giờ để ghi.

`1.250,5` (sau dấu cuối không phải ba chữ số) vẫn đọc là một nghìn hai trăm năm mươi phẩy năm, như câu đã ký của `nap-tep-doc-dung-gia-tri`.

## Chế độ gọi: ô «thực nhận»

Ô này đổi giá chào theo từng phím (`call-calc.tsx`, `onNet`). Chỉ chữa bộ đọc thì gõ `4.650.000,500` để lại giá của mấy phím trước, 4,65 triệu, và căn chưa có giá không được hỏi lại.
Vì vậy chữ thôi đọc được thì bỏ luôn giá vừa tính. Bỏ giá chưa đủ: `buildCall` (`call-mode-rules.ts`) coi giá trống là «không đổi giá» và vẫn gửi cuộc gọi. Nên luật gửi phải nhận cả chữ của ô «thực nhận»
khi nó là ô gõ sau cùng, và trả về một lý do riêng để màn nói «Chưa hiểu «…»».

## Một câu cho cả cột

Dùng khuôn của câu «vì sao ngưng bán» đang có (`value-questions.tsx`, `ReasonBox`): một câu, hai nút, câu từng dòng gấp ở dưới. Câu trả lời đổ vào `choices.values` của từng chữ khác nhau, viết kèm đơn vị
(«8 triệu»), nên máy chủ đọc nó như câu trả lời gõ tay hôm nay: không đổi hợp đồng mạng, không đổi cơ sở dữ liệu. Chữ hỏi và chữ nút lấy từ chính ô đầu của tệp.

## Hồ sơ căn

Dùng lại câu và luật đang có: `priceAsksAgain`, «Hiểu là: …», «Giá đổi …% — đổi chứ?», «Thôi», «Đổi giá». Câu hỏi đứng ở chân hồ sơ, chỗ hai nút «Thôi» và «Lưu», như ngăn «Đổi giá» trên điện thoại.
Khi câu hỏi đang mở mà người dùng rời hồ sơ thì theo luật «Bỏ thay đổi?» đang có; không thêm lối thoát mới.

## Đặc tả UX

- **Người và việc:** Đầu chủ hay Trưởng nhóm sửa giá khi đang nghe máy hoặc nạp bảng của chủ đầu tư.
- **Khuôn:** không màn mới. Một dòng chữ dưới ô giá của hồ sơ căn, một khối hỏi ở chân hồ sơ, và một câu cho cả cột ở bước xem trước của Nạp tệp, theo khuôn câu «vì sao ngưng bán».
- **Trạng thái:** đang gõ đọc được · đang gõ không đọc được · hỏi lại · đang lưu · lưu hỏng (giữ như hôm nay).
- **Bàn phím:** mở câu hỏi thì con trỏ vào «Thôi»; «Thôi» trả con trỏ về ô giá.

## Tệp phải đụng

`edit-rules.ts`, `ui/listing-record-edit.tsx`, `ui/record-parts/call-calc.tsx`, `call-mode-rules.ts`, câu báo giá chốt ở `call-result.tsx` và `call-mode-copy.ts`; `imports/ui/value-questions.tsx`, `imports/ui/copy.ts`; bốn tệp nạp tệp ở trên; `ontology/entities/ImportRun.yaml` (`price-unit-from-column`, `doubtful-value-asks`); `design/behaviors.md` nếu câu về sửa giá phải nêu hồ sơ căn.
Không đổi cơ sở dữ liệu. Bốn tệp nạp tệp cũng do hàng giá `cot-gia-hieu-phay-nghin` sửa; hàng này đi trước và sửa thẳng trên `main` (chủ kho duyệt 27/12).
