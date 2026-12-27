# Khi nào người nạp tệp bị hỏi thêm

So cùng một bảng thử trên bản trước hàng này (`b5722a0cc`) và bản này: 3.960 cột, 13.320 ô giá. Bảng do máy dựng để đi qua đủ kiểu viết, nên các con số cho biết **kiểu nào** đổi, không cho biết tệp thật hay gặp kiểu nào.

1.185 ô đổi, tất cả từ «máy tự ghi» sang «máy hỏi». Không ô nào đổi sang một giá khác. Chúng thuộc đúng ba kiểu:

| Kiểu viết | Ví dụ | Trước hàng này máy ghi | Nay | Bị hỏi khi nào | Số ô |
| --- | --- | --- | --- | --- | --- |
| Một nhóm ba số sau dấu phẩy | cột «Giá»: `8,000 ; 9,000 ; 12,000` | 8 tỷ, 9 tỷ, 12 tỷ | hỏi | chưa ai nói đơn vị và máy chưa nhớ đơn vị nào, máy nhớ Đồng, hoặc người nạp để trống đơn vị | 276, gồm cả dòng dưới |
| Cùng kiểu ấy, người nạp chọn «Triệu đồng» | cột «Giá»: `4,650 ; 4,700` | 4,65 triệu, 4,7 triệu | hỏi | người nạp chọn «Triệu đồng» | (trong 276) |
| Vừa có chấm vừa có phẩy | `4.650.000,500` | 4.650.000.500 đồng | hỏi | mọi tiêu đề, mọi đơn vị | 897 |
| Một ô đủ đồng lẻ loi giữa các ô nhỏ chưa rõ đơn vị | cột «Giá»: `4650 ; 4700 ; 4800 ; 4.650.000` | 4,65 triệu ở ô cuối | hỏi | máy chưa nhớ đơn vị nào cho dự án, hoặc người nạp để trống đơn vị | 12 |

## Ai bị hỏi dù đã viết đúng và rõ với họ

Đây là cái giá của hàng này.

1. **Tệp bán ghi giá theo triệu bằng dấu phẩy**, như `8,000` là 8.000 triệu. Trước đây máy ghi đúng 8 tỷ; nay khi máy chưa nhớ đơn vị nào cho dự án thì hỏi. Máy không phân biệt được với tệp thuê ghi `8,000` là 8.000 nghìn, tức 8 triệu.
   - Trả lời một lần cho cả cột bằng nút «8 tỷ».
   - Nút ấy chỉ dùng cho tệp đang nạp, nên tệp sau lại hỏi. Chọn «Tỷ đồng» ở bước Chọn tệp thì cả cột được ghi ngay, và máy nhớ đơn vị ấy cho các tệp sau của cùng dự án.
   - **Mặt trái của việc chọn «Tỷ đồng»:** sau đó, tệp thuê của cùng dự án ghi `8,000` dưới cột «Giá» sẽ bị ghi 8 tỷ mà máy không hỏi, như trước hàng này. Gặp tệp như vậy thì để trống đơn vị, hoặc đặt tiêu đề «Giá thuê».
   - **Chọn «Triệu đồng» cũng có mặt trái ấy:** tệp sau của cùng dự án ghi `8,000` dưới cột «Giá» sẽ bị ghi 8 tỷ mà máy không hỏi, trừ khi người nạp chọn lại đơn vị hoặc để trống.
   - Tiêu đề «Giá (tỷ)» thì không bị hỏi. Tiêu đề «Giá (triệu)» mà ghi `8,000` vẫn hỏi như trước.
2. **Tệp thuê ghi giá theo nghìn dưới cột «Giá», người nạp chọn «Triệu đồng»**, như `8,000` là 8 triệu. Trước đây máy ghi đúng 8 triệu, nay hỏi, vì tệp bán viết y như vậy cũng hay chọn «Triệu đồng». Trả lời bằng nút «8 triệu». Dưới tiêu đề «Giá thuê» thì máy vẫn ghi 8 triệu.
3. **Cột có vài ô đã tự ghi «tỷ»**, như `8,000 ; 9,000 ; 9,5 tỷ`. Người đọc đoán được cả cột tính theo tỷ, nhưng máy vẫn hỏi hai ô đầu. Khi quá nửa số ô ghi «tỷ» thì không hỏi.
4. **Giá đủ đồng có phần lẻ ba số**, như `4.650.000,500`. Người viết có thể hiểu rõ ý mình, nhưng người khác đọc ra giá khác, nên máy luôn hỏi từng ô.

Cột viết `4,65 ; 4,7`, cột ghi đủ `4.650.000.000`, tiêu đề «Giá thuê» và tiêu đề ghi đơn vị thì không bị hỏi thêm so với trước, trừ ô vừa chấm vừa phẩy.
