# Rà gốc: lời hứa hàng 11 ở bước Ghép cột, nay nằm đâu trên bảng mới

Ngày 12/12/2026, sau khi làn ghim lại hồ sơ hàng nhập Excel (hàng 11) trên 39fc38c9 bắt hai lỗi mà lượt chấm 2 của NT-B
không thấy. Giám sát yêu cầu (G-1212-57 mục b): đọc phần bước Ghép cột cũ mà NT-B thay, kê từng điều khiển và hành vi hàng 11
đã ký, ghi mỗi thứ nay nằm đâu.

Bước Ghép cột cũ (trên main, `import-wizard.tsx` bước 2) có ba thứ trên mỗi dòng cột: ô chọn đích (mọi trường chuẩn, «Trường
riêng: <cột>», «Bỏ cột»; cột chủ nhà chỉ có «Bỏ cột»), dấu kèm lý do, và ô «Gọi cột này là … trên bảng».

| # | Hàng 11 hứa (nguồn) | Trên bảng mới | Bằng chứng | Tình trạng |
| --- | --- | --- | --- | --- |
| 1 | Chọn trường chuẩn nào cũng được cho một cột (bước Ghép cột; E18) | Ô «Lấy từ cột» trên mỗi dòng trường chuẩn, kể cả trong nhóm «thông tin khác tệp không có» | `tests/nhap-tep-ghep-cot-man.test.tsx` «moving Giá bán…»; ca trình duyệt «ghep cot theo chuan» đi bàn phím tới Áp | Giữ |
| 2 | Đưa một cột vào trường riêng («Trường riêng: <cột>») | Cột lạ tự thành trường riêng (NT-B AC-4); cột đang ở trường chuẩn bị thay hay chọn «Tệp không có» thì về trường riêng; dòng vàng có «Giữ làm trường riêng» | `nhap-tep-ghep-cot-man.test.tsx` «…sends the old column back to the custom fields»; `nhap-tep-ghep-cot-chua-ro.test.tsx` | Giữ, cách làm đổi theo AC-4 đã ký |
| 3 | Bỏ một cột («Bỏ cột») | Nút «Bỏ cột» ở dòng trường riêng, dòng vàng, dòng cột chủ nhà | `nhap-tep-ghep-cot-chua-ro.test.tsx` | Giữ |
| 4 | Cột chủ nhà chỉ bỏ được, chặn Áp tới khi người bỏ (Hỏi-12 hàng 11; E18 «SĐT chủ mang dấu Chặn kèm lý do») | Tự bỏ, không hỏi, gói ở dòng «không nhập ở bước này»; máy chủ vẫn từ chối mọi lời Áp đưa cột chủ nhà vào trường; mẫu cũ đưa cột chủ nhà vào trường thì có dòng vàng chỉ một nút «Bỏ cột» | Sổ NT-B d-20261211T090245Z-10, d-20261211T094758Z-17, chủ kho duyệt ở Cổng Phạm vi d-20261211T124623Z-21; NT-B AC-7; `nhap-tep-ghep-cot-chua-ro.test.tsx` | Đổi có chữ ký ở Cổng Phạm vi NT-B. Câu hỏi ảnh E18 của hàng 11 còn tả cách cũ (đề xuất trên thẻ) |
| 5 | Mỗi cột có dấu và lý do; ảnh E18: «View» mang dấu Cần người | Cột «Máy đoán thế nào» mỗi dòng: dấu, nguồn, lý do; «View» nay tự thành trường riêng kiểu chọn một | NT-B AC-1, AC-4; `nhap-tep-ghep-cot-man.test.tsx` «four heads…» | Đổi có chữ ký (AC-4). Câu hỏi ảnh E18 còn tả cách cũ (đề xuất trên thẻ) |
| 6 | Ô «Gọi cột này là … trên bảng», bật sẵn, bỏ được (E4, E12, E21) | **Bảng mới đã làm mất ô này.** Nay vẽ lại trên dòng trường chuẩn khi máy định học tên cột | `tests/nhap-tep-ghep-cot-nhan-rieng.test.tsx` (đỏ trên mã trước khi sửa, xanh sau); ca trình duyệt «nhan rieng tren bang hang» xanh | Đã sửa trong lượt này |
| 7 | Số câu còn hỏi hiện trên thanh bước | Giữ «(n)» ở nhãn bước, thêm huy hiệu «Còn n câu» | `nhap-tep-ghep-cot-man.test.tsx` «…the count of questions drops by one» | Giữ |
| 8 | Hai cột vào cùng một đích thì chặn | Dòng vàng «cùng đích»; ba cột cùng tên trở lên có lỗ đã ghi (Ngoài-2) | `nhap-tep-mau-trung-ten.test.ts`; review-findings t2 | Giữ, lỗ đã ghi |
| 9 | Lần nhập thứ hai cùng dạng: 0 câu hỏi lại (E13) | Giữ; hai cột đổi chỗ nhận theo tên (lời chủ kho 12/12 «Nhận theo tên cột») | `tests/db/nhap-excel.db.test.ts` khối «lan hai» | Giữ, vế đổi chỗ đổi có lời chủ kho |
| 10 | Bài trình duyệt hàng 11 tìm cột theo dòng danh sách cũ | Chỉ bài «hinh dang: nhieu-trang» còn dò kiểu ấy, NT-B viết lại sai (tìm tên cột như chữ của dòng); nay mở ô chọn của dòng Căn | `tests/e2e-db/nhap-excel.spec.ts`; không bài nào khác dùng cách tìm cũ | Đã sửa trong lượt này |
| 11 | Trạng thái màn ở hai khổ máy tính (E16), số trên màn bằng số máy chủ (E20), bàn phím đi hết (ban phim) | Không đổi cách tìm | Chạy trọn tệp bài trình duyệt hàng 11 ở mọi khổ trước lượt chấm 3 | Chờ chạy |

## Vì sao lượt chấm 2 không bắt

Phép kiểm E7 của NT-B chỉ chạy các ca «ghep cot theo chuan» trong tệp bài trình duyệt của hàng 11, không chạy cả tệp. Làn ghim
lại của hàng 11 chạy cả tệp và bắt hai lỗi (6 và 10) sau khi lượt chấm 2 đạt. Đổi E7 sau Cổng Phạm vi là quyền chủ kho: nêu
thành đề xuất trên thẻ, không sửa trong hàng này.

## Gốc lỗi 10, một câu

Phép kiểm cuối của bài nhiều-trang tìm «Q-0001» như chữ của một dòng bảng, nhưng sau khi đổi dòng tiêu đề «Q-0001» là tên
cột, mà bảng mới chỉ hiện tên cột trong ô chọn «Lấy từ cột» hay trong nhóm trường riêng gập; chạy riêng thì đỏ ở cả 1024 và
1440, trong làn 1440 xanh vì dữ liệu của sàn thử do bài trước để lại (chưa xác định mục nào); bài nay tự dọn nhãn và mẫu nhập
trước khi chạy.
