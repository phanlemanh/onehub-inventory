# Quét cả lớp trước vòng chấm 2

Quyết định 0056, luật L3: một dạng lỗi gặp hai lần thì quét mọi chỗ trước lượt sau. Vòng 1 có bốn dạng. Lệnh quét chạy từ gốc kho.

## 1. Một câu trả lời lan sang chỗ người trả lời không nhìn thấy

Lệnh: `grep -n "answers\[\|a\.kinds\|a\.blank\|a\.stories\|about\.notes" src/modules/imports/*.ts src/modules/imports/ui/*.tsx`

| Câu trả lời | Trả lời cho | Kết luận |
| --- | --- | --- |
| Dòng của khối «Tệp này nói về đâu?» | đúng một dòng: cả tệp, từng trang, từng tên lạ trong cột | đúng |
| Dự án chưa ai chốt của một trang hay một tên trong cột | trang ấy, tên ấy | **đã sửa**: trước đây rơi về dự án của tệp |
| Các dòng chữ không phải căn | mọi dòng chữ của tệp | đúng hợp đồng: một câu cho cả tệp |
| «Để trống» của khối «Máy bổ sung» | một thông tin, cả tệp | đúng hợp đồng: một câu cho mỗi thông tin |
| «Đổi thành…» của loại hình | loại hình được đề xuất và chữ của ô | **đã sửa**: trước đây chỉ theo chữ của ô |
| «Lấy» số tầng | cả tệp | đúng hợp đồng: một câu cho cả tệp |

6 chỗ, sửa 2.

## 2. Điều máy chốt ở bước 1 mà bước 2 đổi được cột

Lệnh: `grep -n "columnOf(\|columnNamed(\|finishColumnOf(" src/modules/imports/*.ts`

| Điều đã chốt | Đọc từ cột nào | Kết luận |
| --- | --- | --- |
| Dự án, phân khu theo cột | cột có tiêu đề «Dự án», «Khu»; ghép lại cột không đổi | đúng |
| Dự án theo mã căn | cột mã căn; đổi cột thì căn thuộc dự án khác vẫn bị hỏi từng dòng | đúng |
| Loại hình của tệp | cột loại hình; ô của sàn khác đề xuất thì được hỏi | đúng |
| Đơn vị giá | cột giá | **đã sửa**: xét lại theo cột giá đã ghép, trừ khi người đã chọn đơn vị |
| Cột mức hoàn thiện (số tầng) | đọc lại ở mỗi lần xem trước | **đã sửa** cách chọn cột: bỏ cột hỏi ngày |

5 chỗ, sửa 2.

## 3. Cửa máy chủ từ chối điều chính máy đoán

Lệnh: `grep -n "\.max(" src/modules/imports/imports-http.ts`

| Giới hạn ở cửa | Máy sinh ra nhiều nhất | Kết luận |
| --- | --- | --- |
| Tên phân khu 200 ký tự | chữ của ô, tới 2.000 | **đã sửa**: cắt bằng cùng một luật với lúc ghi |
| Số bối cảnh | 10.504: hai cột × 5.000 dòng, 500 trang, bốn dòng của tệp | **đã sửa**: trước đây 2.000 |
| Khoá câu hỏi loại hình | loại hình và chữ của ô | **đã sửa**: 2.100 |
| Dòng trên tiêu đề: 10 dòng, 200 ký tự | cắt sẵn ở `shape.ts` | đúng |
| Dòng của trang: 0 đến 5.000 | tệp quá 5.000 dòng đã bị chặn khi đọc | đúng |
| Tên dự án 200 ký tự | tên lấy từ danh mục và dự án của sàn, không lấy từ ô | đúng |

6 chỗ, sửa 3. Bối cảnh nhiều hơn năm lần nên đọc theo chỉ mục: 5.000 dòng × 10.000 bối cảnh từ gần 4 giây còn dưới 0,1 giây.

## 4. Một chữ nằm trong từ ghép bị đọc thành nghĩa khác

Lệnh: `grep -n "wordsIn(\|_HEADERS = \|ASKS_WHEN\|NO_UNIT" src/modules/imports/*.ts`

| Chỗ đọc tiêu đề | Cách đọc | Kết luận |
| --- | --- | --- |
| Đơn vị giá | tìm chữ «tỷ», «triệu», «đồng» trong tiêu đề | **đã sửa**: bỏ từ ghép (hợp đồng, công ty, bất động sản…) trước khi tìm |
| Mức hoàn thiện | tìm «hoàn thiện», «bàn giao» | **đã sửa**: tên nói hoàn thiện đứng trước, bỏ cột hỏi ngày |
| Dự án, phân khu | cả tiêu đề phải bằng tên | đúng |

3 chỗ, sửa 2.

## 5. Người nói lại đúng dự án mà lần nạp đã cho, rồi lần nạp bị hoàn tác

Lệnh: `grep -rn "setUnitProject(" src --include='*.ts'`

| Cửa người dùng nói dự án | Trước khi sửa | Kết luận |
| --- | --- | --- |
| Thêm căn, căn chờ khớp đã có đúng dự án ấy | nguồn vẫn là của tệp, hoàn tác xoá mất dự án người chọn | **đã sửa**: nguồn thành «sàn gõ» |
| Thêm căn, căn ấy đã khớp danh mục | như trên, mất cả lần khớp | **đã sửa**: như trên, giữ lần khớp |
| Gán ở Cài đặt | luôn ghi nguồn «sàn gõ»; căn đã khớp không nằm trong danh sách để gán | đúng |
| Sửa hồ sơ căn | cửa ghi nguồn «sàn gõ»; màn không gửi khi chọn lại đúng dự án đang có, theo luật đã ký của DT-5 | đúng |

4 chỗ, sửa 2. Lần thêm bị từ chối thì không đổi gì, và thêm căn mà không nói dự án thì nguồn vẫn là của tệp.

## 6. Hoàn tác một lần nạp làm mất điều lần nạp khác hay người đã nói

Lỗi cùng hình đã gặp bốn lần, nên lớp này đóng bằng một luật, không bằng từng ca: sau hoàn tác X, căn đứng như X chưa từng chạy.
Lệnh: `bash _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh E6` (nhóm «an undo as if the import had never run»).

| Mã được đo | Chuỗi sai trên 282 chuỗi |
| --- | --- |
| `158ee6355`, đỉnh của vòng chấm 2 | 37 |
| `e673520ad`, sau khi sửa từng ca | 45, theo mốc so ban đầu còn chặt hơn |
| bản tính lại từ lời của mọi lần nạp | 0; bài bản cuối có 170 chuỗi, và 0 khi thử rộng 290 chuỗi với ba hạt giống |

## 7. Bỏ dấu làm hai chữ thành một

Quét mọi chữ của 103 tệp mẫu, khoảng 29.000 chữ khác nhau, với từng từ khoá mà hàng này tìm trên chữ đã bỏ dấu.

| Từ khoá | Chữ khác rơi vào cùng dạng | Kết luận |
| --- | --- | --- |
| «quý» ở cột hỏi ngày | quy cách, quy chuẩn, quỹ | **đã sửa**: đọc theo dấu |
| «tháng» ở cột hỏi ngày | thang máy, thắng | **đã sửa**: đọc theo dấu |
| «tầng» ở ô mức hoàn thiện | tặng, tăng: «Mua 1 tặng 1» thành 1 tầng | **đã sửa** |
| «thuê» ở tiêu đề cột giá | thuế: «Giá gồm thuế (triệu)» mất đơn vị | **đã sửa** |
| «tỷ», «đồng» ở tiêu đề cột giá | tỷ lệ, công ty, hợp đồng | đúng: bỏ từ ghép trước khi tìm (mục 4) |
| «hoàn thiện», «bàn giao» | không có trong bộ mẫu | đúng |
| «đất» trong tên tệp và tên trang | đặt | đúng: chữ này không dùng để đoán loại hình |

7 từ khoá, sửa 4. Chữ gõ không dấu thì vẫn hai nghĩa: máy hỏi hoặc để trống, không tự ghi.

## 8. Đọc đơn vị giá từ tiêu đề có từ máy chưa biết

Dạng lỗi này đã gặp ba lần: «thuế» đọc thành «thuê» (mục 7), «Giá (triệu đô)» thành tỷ, rồi «Giá mướn» lọt vì trùng «mong muốn» khi bỏ dấu.
Hai lần đầu sửa bằng cách thêm từ phải tránh, nên sót từ nào là sai ở từ ấy. Nay đóng cả lớp bằng một luật ngược lại: có một từ chưa biết thì hỏi.
Lệnh: `grep -rn "readPriceHeader(" src --include='*.ts'`

| Chỗ đọc tiêu đề cột giá | Trước khi sửa | Kết luận |
| --- | --- | --- |
| Khối «Tệp này nói về đâu?» (`file-context.ts`, `priceOfColumn`) | tìm chữ «tỷ», «triệu», «đồng» sau khi bỏ một số từ ghép | **đã sửa**: `readPriceHeader` |
| Đọc từng cột giá (`column-facts.ts`, `priceFacts`) | tránh vài từ như «thuê», «m²» | **đã sửa**: cùng hàm ấy |
| Đơn vị của lần nạp trước (`column-facts.ts`, `unitFor`) | dùng cho mọi cột giá | **đã sửa**: chỉ khi tiêu đề đã biết hết và không nói đơn vị khác |
| Đơn vị đoán từ cột giá chào | dùng cả cho cột giá chốt | **đã sửa**: chỉ cho cột giá chào |

4 chỗ, sửa 4. Bảng viết tay ở `tests/nap-tep-boi-canh-gia.test.ts`: 78 tiêu đề phải đọc, 68 ca phải hỏi. Dãy A soát độc lập 547 ca và ba bảng
tiêu đề, trong đó 60 tiêu đề viết sau bản sửa. So với bản đang chạy trên 108 bảng mẫu, 124.011 ô: không ô nào khác.
