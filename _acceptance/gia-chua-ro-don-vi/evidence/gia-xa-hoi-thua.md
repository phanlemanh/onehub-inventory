# Câu hỏi chung đổi nhóm giá sau khi trả lời riêng các giá xa

Vòng chấm hai tìm ra mục này, thuộc AC-10 (một câu cho cả cột). Đã sửa, xem mục cuối. Trang này ghi lại lần dựng lại ngày 27/12 trên mã `ff6edbe53`. «Giá xa» là giá lệch quá 5 lần so với giá ở giữa của cột; máy hỏi riêng từng giá như vậy.

## Dựng lại trên khung câu hỏi của màn Nạp tệp

Bấm thật trên khung câu hỏi, dựng riêng trong bài thử, chưa bấm qua cả luồng nạp tệp trong trình duyệt.

**Cột nhỏ nhất gặp lỗi khi đã chọn «Triệu đồng»:** cột «Giá» có năm ô `3000 ; 3100 ; 3200 ; 25000 ; 26000`. Bảng dưới là cột bảy ô cùng dạng, thêm `3300 ; 3400`.

| Người nạp làm | Màn hiện | Giá máy giữ |
| --- | --- | --- |
| Mở bước «Giá trị và mã» | hai câu riêng cho `25000` và `26000` | 3 · 3,1 · 3,2 · 3,3 · 3,4 tỷ, hai ô chưa có giá |
| Trả lời riêng: 25 tỷ, 26 tỷ | thêm câu thừa ««25000» là 25 triệu hay 25 tỷ?», «áp cho 2 giá, từ 25000 tới 26000» | thêm 25 tỷ và 26 tỷ |
| Bấm «25 triệu» | không gì đổi, nút không sáng | như trên |
| Bấm «25 tỷ» | không gì đổi, nút không sáng | như trên |

**Cột còn giá khác chưa rõ đơn vị:** `4650 ; 4660 ; 4670 ; 4680 ; 4690 ; 4,650 ; 4,700 ; 40000 ; 41000 ; 42000`, chọn «Triệu đồng».

- Lúc mở: một câu chung cho `4,650` và `4,700`, ba câu riêng cho ba giá xa.
- Trả lời xong ba giá xa: câu chung chuyển sang nói về ba giá ấy. `4,650` và `4,700` vẫn được hỏi, nhưng thành hai câu riêng.
- Bấm nút chung trước rồi mới trả lời ba giá xa: xem mục dưới.

Cột chỉ có một giá xa thì không gặp. Khi chưa ai nói đơn vị, cột `3000 ; 25000 ; 26000` cũng ra câu thừa như trên.

## Có giá sai nào ở lại không: có, khi bấm nhầm nút chung

Vẫn cột mười giá ở trên, chọn «Triệu đồng»:

| Người nạp làm | Giá của `4,650` và `4,700` | Nút chung đang hỏi về |
| --- | --- | --- |
| Bấm nhầm «4,65 triệu» | 4,65 và 4,7 triệu | hai giá ấy, còn đổi lại được |
| Trả lời riêng 40, 41, 42 tỷ | 4,65 và 4,7 triệu | ba giá xa |
| Tìm chỗ đổi sang tỷ | **vẫn 4,65 và 4,7 triệu, thấp hơn 1.000 lần** | ba giá xa; hai giá kia không còn câu nào |

Trái vế «trả lời ấy đổi lại được» của AC-10. Lối ra duy nhất tìm thấy trên khung câu hỏi: xoá trắng câu riêng của các giá xa thì câu chung cũ hiện lại. Màn không nói điều ấy.

Người soát tìm ra ca này bằng cách đọc mã; đã chạy lại trên khung câu hỏi thật và ra đúng như vậy.

## Phép quét

Phép quét đầu (2.144 cột, 51.472 lượt) báo 0 lần sai, và **kết luận ấy sai**. Nó chỉ đối chiếu các giá còn nằm trong câu chung, và không có dáng cột ở trên.

Phép quét sau đòi mọi giá mà nút chung từng trả lời phải theo lần bấm mới, và thêm dáng cột ấy. Kết quả trên 2.288 cột, 54.896 lượt trả lời:

| | Mã đã chấm `ff6edbe53` | Bản thử có sửa |
| --- | --- | --- |
| Ô ghi khác lời người nạp | **216** | 0 |
| Câu chung đổi sang nhóm giá khác | 512 | 0 |
| Câu chung mọc ra sau khi trả lời riêng | 2.928 | 0 |

Bảng do máy dựng để tìm lỗi, nên không cho biết tệp thật hay gặp tới đâu. Phép quét gọi thẳng luật, không đi qua màn. Trong 53 bảng giá bán của bộ mẫu, không giá nào xa giá ở giữa quá 5 lần.

## Đã sửa cho vòng chấm ba

Có năm đường làm một giá đã nhận câu chung mà không còn chỗ đổi, không chỉ đường ở trên. Cả năm đỏ trên mã đã chấm. Mỗi đường có một ca riêng:

| Người nạp làm gì sau khi bấm nút chung | Ca trong bài kiểm |
| --- | --- |
| Trả lời riêng các giá xa | `gia-chua-ro-don-vi-man`: «takes back a wrong press after the far prices were answered one by one» |
| Chọn đơn vị khác, câu chung còn đúng một giá | `gia-chua-ro-don-vi-cau-chung`: «keeps its question for one price left alone in it» |
| Chọn đơn vị khác, giá ấy thành giá xa | `…-cau-chung`: «keeps its question for a price that turns far from the others…» |
| Chọn «Triệu/m²», hoặc cột vốn là giá mỗi m² | `…-cau-chung`: «lets go of the column's answer when the file turns out to say a price per square metre» và «offers no answer for a column of closing prices per square metre…» |
| Bỏ bớt dòng, bấm nút kia, rồi lấy dòng lại | `…-cau-chung`: «asks a row again that comes back after the other button was pressed»; trên màn: `gia-chua-ro-don-vi-man`: «asks a row again that was left out when the other button was pressed» |

Đường cuối do phép quét tìm ra, bốn đường trước do người soát chỉ ra.

**Cách sửa** (`src/modules/imports/price-question.ts`, `cell-value.ts`): ô đã trả lời nhớ lý do nó từng hỏi; giá đang giữ câu chung luôn còn trong câu ấy; câu chung không áp cho giá hỏi vì lý do khác; lần bấm mới xoá câu chung cũ của cột. Tiêu đề nói mỗi m² hay ngoại tệ thì không có câu chung. Khi mọi giá đã có câu riêng, hai nút ẩn đi.

**Trường mới `asked`** giữ lý do ấy. Nó có trong phản hồi xem trước vì màn dựng câu hỏi từ đó; giá trị là mã cố định như `price-unread`, không chứa chữ của tệp. Nó không có trong phản hồi của hai lệnh ghi và không có ở bảng nào; bài Postgres trong `gia-chua-ro-don-vi.db.test.ts` giữ điều này.

**Hai phép quét trong kho, bù cho nhau.** Cả hai gọi thẳng các hàm mà màn dùng, không vẽ màn; phần vẽ và bấm do các ca ở `gia-chua-ro-don-vi-man` giữ. Số đúng được tính trong bài thử, không lấy từ hàm trả lời của sản phẩm.

*Quét có hệ thống* (`gia-chua-ro-don-vi-quet-cau`) là phép quét 2.288 cột ở trên, đưa vào kho: 2.144 cột khác nhau, 54.896 lượt trả lời, bốn thứ tự bấm nút và trả lời riêng. Cột «Giá» của giá chào được lấy dày; các cột còn lại lấy 1 trong 61.

- Trên mã đã chấm: 2.196 lượt câu chung mọc ra, 384 lượt đổi nhóm giá, 104 lượt có giá kẹt và ghi sai. Trên bản sửa: 0.
- Bản gốc lấy số đúng từ chính hàm trả lời của sản phẩm; bản này tính riêng.
- Bảng ở trên đếm theo ô nên ra 216; bản này đếm theo lượt nên ra 104.

*Đi ngẫu nhiên* (`gia-chua-ro-don-vi-cau-chung`) đi xa hơn trên từng cột: sáu thao tác, kiểm sáu luật sau mỗi bước. Mỗi hạt giống rút 8.000 tệp:

| | Tệp khác nhau | Trạng thái khác nhau | Vi phạm |
| --- | --- | --- | --- |
| Mã đã chấm, hạt giống 7 | 5.439 | 30.101 | 4.634 lượt, trong đó 1.093 lượt giá kẹt |
| Bản sửa, hạt giống 7 | 5.500 | 30.142 | 0 |
| Bản sửa, hạt giống 11 | 5.484 | 30.169 | 0 |
| Bản sửa, hạt giống 2027 | 5.439 | 30.084 | 0 |

Bài chạy ở mỗi vòng chấm rút 1.500 tệp từ hạt giống 7.
