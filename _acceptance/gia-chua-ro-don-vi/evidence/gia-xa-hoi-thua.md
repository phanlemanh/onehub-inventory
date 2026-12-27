# Câu hỏi chung đổi nhóm giá sau khi trả lời riêng các giá xa

Vòng chấm hai tìm ra mục này, thuộc AC-10 (một câu cho cả cột). Trang này ghi lại lần dựng lại ngày 27/12 trên mã `ff6edbe53`. «Giá xa» là giá lệch quá 5 lần so với giá ở giữa của cột; máy hỏi riêng từng giá như vậy.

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

## Chỗ cần chữa

`smallPrices` (`src/modules/imports/price-question.ts:122`) nhận mọi ô đã trả lời, vì ô đã trả lời không còn giữ lý do từng bị hỏi. Bản thử giữ lại lý do ấy, nên câu chung luôn nói về đúng nhóm giá lúc đầu, dù ai trả lời gì.
