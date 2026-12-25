# Tệp trên 200 dòng: một dòng được hứa tạo mà không có tin

Đo ngày 24/12/2026 trên Mini M6-01, sau vòng chấm 3, để kiểm phát hiện t1. Cùng một bài đo chạy trên hai cây; bài đo không nằm trong kho.

Danh mục có căn LK09-01, mã khác của chính căn ấy là GOC-1. Sàn đã nạp LK09-01, căn đã khớp, tin của nó đã đóng. Rồi nạp một tệp có
GOC-1 ở dòng đầu và LK09-01 ở dòng cuối. «Lô sau» là tệp 201 dòng; «cùng lô» là tệp 200 dòng.

| GOC-1 trước khi nạp tệp | LK09-01 ở | Xem trước hứa | Hàng này, `dd0cd1df6` | Nhánh chính, `6173efabe` |
| --- | --- | --- | --- | --- |
| Chưa có, tệp tạo ra | lô sau | 201 tin | **200 tin, LK09-01 không có tin** | 201 tin |
| Chưa có, tệp tạo ra | cùng lô | 200 tin | 200 tin | 200 tin |
| Đã chờ, chưa có dự án | lô sau | 201 tin | **200 tin, LK09-01 không có tin** | **200 tin, LK09-01 không có tin** |
| Đã chờ, chưa có dự án | cùng lô | 200 tin | 200 tin | 200 tin |

Ở mọi ô, lần nạp kết thúc với trạng thái «done». Ở các ô mất dòng, GOC-1 giữ căn danh mục.

Vì sao: mỗi lô 200 dòng tự khớp ngay khi ghi xong (`placeUnits` ở `src/modules/imports/store.ts`). Lô sau được đánh dấu lại, thấy căn
danh mục đã có tin mở nên bỏ dòng LK09-01. Hàng thứ nhất do hàng này gây ra. Hàng thứ ba có từ trước.

## Ba đường nữa, dãy A soát ngày 24/12 và đã sửa

Chạy trên Mini M6-01, cây `f229c0dfa` (có giữ chỗ cho lô sau, chưa có bản sửa này). Nhánh chính không mất dòng ở đường thứ nhất và thứ ba, vì
căn của tệp ở đó phải chờ người bấm nút.

| Đường | Xem trước hứa | Trước khi sửa |
| --- | --- | --- |
| Dòng ở lô sau rơi vào căn đang chờ lúc mở tệp, danh mục có thêm căn ấy sau đó | 201 tin | **200 tin** |
| Hai căn đang chờ cùng lô, danh mục có thêm căn chung của chúng sau khi mở tệp | 11 tin | **10 tin** |
| Một lần nạp khác cùng sàn ghi trước hay chen giữa hai lô | 201 tin | **căn bị lấy, dòng cuối không có tin** |

Sau khi sửa: dòng đã hứa trên căn đang chờ vẫn được ghi, căn ấy chờ tiếp; các lần nạp cùng sàn chừa căn cho nhau tới khi xong hoặc bị
hoàn tác.

## Sáu đường nữa ở phép khớp lúc đọc tệp, dãy A soát lần hai và lần ba

Đọc tệp cũng khớp căn: lúc xem trước, lúc mở và ở đầu mỗi lô. Đo ngày 24/12 lúc 12:36 trên Mini M6-01, mỗi cây một tên cơ sở dữ liệu
riêng. Nền là `f4a51b376`, chưa có hàng này. Hai đường cuối chỉ suy từ mã, chưa đo trên bản cũ.

| Đường | Xem trước hứa | Nền | Hàng này, `e8c057876` |
| --- | --- | --- | --- |
| Một mã lặp lại ở lô sau | 201 tin | **200 tin** | **200 tin** |
| Người khác xem trước một tệp giữa hai lô | 201 tin | **200 tin** | **200 tin** |
| Cùng lô, một mã đang có tin | 10 tin | **9 tin** | **9 tin** |
| Người khác xem trước đúng căn đã hứa | 201 tin | 201 tin | **200 tin** |
| Một căn chờ được hứa ở lần nạp này lấy căn đã hứa cho lần nạp kia | 201 tin | chưa đo | chưa đo |
| Người khác xem trước làm khớp một căn đã hứa ở lô sau, rồi lô trước lấy mất căn | 201 tin | chưa đo | chưa đo |

Gốc chung: căn được khớp trước khi dòng của nó có tin, nên phép kiểm «đang có tin» không thấy dòng ấy. Nay căn đã hứa chỉ được khớp
sau khi dòng của nó ghi xong, và đọc tệp không lấy căn đã hứa cho dòng khác.

## Năm cửa ngoài lần nạp, đo chen giữa hai lô

Đo ngày 24/12 trên Mini M6-01, tệp 201 dòng có một nhà ghi bằng hai mã. «Khớp»: người dùng làm khớp căn thứ hai sau khi lô đầu đã lấy
nhà ấy. «Lấy»: người dùng khớp căn thứ hai vào nhà ấy trước khi dòng của mã kia được ghi. Mỗi ô là số tin có trên 201 tin đã hứa.

| Cửa | Cảnh | Nhánh chính `c7b63049f` | Nền `f4a51b376` | Hàng này, `a31396589` |
| --- | --- | --- | --- | --- |
| Gán dự án | khớp | 201 | 201 | 201 (Quản trị sàn: **200**) |
| Hoàn tác lần nạp khác, trả căn về dự án cũ | khớp | 201 | 201 | 201 |
| Nối dự án (hàng DT-11) | khớp | chưa có cửa này | 201 | 201 |
| Bấm «Khớp với danh mục» | khớp | **200** | **200** | **200** |
| Nạp danh mục | khớp | **200** | **200** | **200** |
| Cả năm cửa | lấy | **200** (nối: chưa có) | **200** | **200** |

Cột nhánh chính và nền đo lúc 12:55, cột hàng này lúc 13:30. Gán dự án và hoàn tác ở cảnh «khớp» từng còn 200 vì chính hàng này
(`dde84e361` và các bản trước nó). Nay căn mà một lần nạp đang mở còn dòng thì chờ dòng ấy khi nhà đang có tin, còn trống thì khớp
ngay. Quản trị sàn được gán dự án (046) nhưng không được xem các lần nạp (015), nên máy không biết căn ấy đã được hứa. Chủ kho nhận cảnh này làm hạn chế
ngày 24/12: «Nhận hạn chế».

Đính chính tối 24/12: bản đầu của bảng ghi «Hoàn tác lần nạp khác: 201» cho mọi lần hoàn tác. Số ấy chỉ đúng cho đường đã đo, là hoàn tác
trả căn về dự án cũ. Hoàn tác một lần nạp bỏ dở mà căn đang chờ nó là đường khác, lúc ấy chưa đo. Vòng chấm 4 tìm ra đường này mất dòng;
đo lại trên Mini M6-01 lúc 19:25: hứa 201 tin, bản đã chấm `5d2fd1329` có 200.

## Quét cảnh ngẫu nhiên

1.244 cảnh, cùng hạt giống trên hai cây, 13:35 ngày 24/12: trạng thái hai mã trước khi nạp, cách chia dòng, lúc nhà vào danh mục, việc
chen giữa hai lô, và hoàn tác ở cuối. Lô rút còn hai dòng để chạy nhanh. Nền là `d2c1fa9f4`.

| Nền | `a31396589` | Số cảnh |
| --- | --- | --- |
| đủ | đủ | 852 |
| thiếu | đủ | 96 |
| thiếu | thiếu | 296 |
| đủ | thiếu | 0 |

296 cảnh thiếu ở cả hai cây, tách theo cách dựng cảnh, chưa mở dữ liệu từng cảnh: 234 một tệp khác cũng chào nhà ấy, 34 chính tệp ấy
chào một nhà hai lần, 16 nhà ấy đã có tin mở từ trước, 12 một tệp khác chào nhà ấy rồi được hoàn tác. Không cảnh nào có đúng một lời
chào cho nhà ấy. Bộ quét là dụng cụ dò, không phải phép đo của hợp đồng; các cảnh nó tìm ra là ca của E3.

Còn lại, có sẵn trên nhánh chính và không do hàng này: giữa lúc xem trước và lúc ghi, người khác tự đăng tin lên đúng căn ấy, hay bấm nút
làm căn khác khớp vào nó, thì dòng bị bỏ và màn kết không nói.
