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

Còn lại, có sẵn trên nhánh chính và không do hàng này: giữa lúc xem trước và lúc ghi, người khác tự đăng tin lên đúng căn ấy, hay bấm nút
làm căn khác khớp vào nó, thì dòng bị bỏ và màn kết không nói.
