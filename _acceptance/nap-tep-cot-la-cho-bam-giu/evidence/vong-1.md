# Vòng một: dừng giữa chừng, tính là một vòng

- Commit chấm: `53575d179200bfee06e74d3133d3dbf6e7f4002e`, bản kit 3.10.0, Mini M6. Mở 01:04:37, dừng 01:20:00 ngày 01/01/2027.
- Vì sao dừng: người đọc mã tìm ra hai lỗi sản phẩm, và bản sửa cần máy. Giám sát quyết tính là vòng một.
- Phép đã xong, đều mã 0: E1, E4, E7, E9, E10, E11, E12, E13, E16, E17, E18, E19, `make check`, build.
- Phép chưa có kết quả: E2, E3, E5, E6, E8, E14, E15, người phản bác, và phần lớn `make e2e` (nhật ký có 486 dòng ca trong 7.396, chưa dòng nào đỏ).

## Mười hai mục người đọc mã nêu

| # | Mục | Mức | Xử lý |
|---|---|---|---|
| 1 | Cột đã ghép thành mã căn vẫn bị hỏi giữ hay bỏ; bấm bỏ thì màn ghi đã bỏ mà cột vẫn làm mã căn (`mark.ts`, `composeCode`) | nặng | sửa mã, ca mới, bản phá mới |
| 2 | Cột mẫu nhập nhớ là mã căn, lần này không ghép được: câu trả lời bị bỏ qua, cột biến khỏi màn mà vẫn chặn Áp (`mark.ts`) | vừa | sửa mã, ca mới, bản phá mới |
| 3 | Ma trận tên cột của AC-1 không khẳng định cột phải chờ | vừa | mỗi ca nay khẳng định chờ, hoặc máy tự bỏ với bốn tên chủ nhà |
| 4 | Đối chứng «ghi các ô» chỉ đếm số tin | vừa | so đúng giá trị từng ô |
| 5 | Cửa ghi chưa được gọi với cột còn chờ | vừa | ca mới ở cửa ghi, bản phá mới |
| 6 | `paths` của các phép đo thiếu tệp mà bài đọc | vừa | khai đủ |
| 7 | Bản ghi lần nạp của mã cũ dựng từ bản ghi mã mới | nhẹ | thêm hai lý do mã cũ thật sự ghi (`new-field`, `code-part`) |
| 8 | Phép tìm chữ còn sót chỉ đọc bốn bảng | nhẹ | đọc mọi bảng có `company_id`, hỏi từ cơ sở dữ liệu |
| 9 | Chú thích của `cell-out.ts` nói là cửa duy nhất, còn hai đường khác | nhẹ | nêu tên hai đường ấy |
| 10 | Trang wiki giữ luật cũ về cột số tăng đều | nhẹ | viết lại |
| 11 | Một luật viết hai lần (`withoutPeople`, `mayBeChoices`) | nhẹ | dùng chung một hàm |
| 12 | `mark.ts` dài quá 800 dòng | nhẹ | để lại, ghi trên thẻ ký |

Dãy A gửi thêm ba lối vào của mục 1 và 2; cả ba đã thành ca trong `tests/nap-tep-cot-la.test.ts`.

## Lỗi tìm ra sau khi dừng vòng

Dãy A nêu ca hai tệp cùng tiêu đề Tòa, Tầng, Căn, mỗi tệp có một ô tầng không đọc được, người nạp chọn tay cột Căn làm mã căn. Căn `01` tầng 14 rơi vào căn `01` tầng 12, không câu hỏi nào.

| Người nạp làm ở tệp hai | main `514cce87d` | vòng một `53575d179` | bản sửa đầu, chưa commit | nay |
|---|---|---|---|---|
| Chọn thẳng cột Căn | chặn | chặn | cho qua | chặn |
| Lấy cột ra rồi chọn lại | chặn | cho qua | cho qua | chặn |

Vòng một không bắt được lối thứ hai. Vì vậy hàng có thêm phép so với main (`tests/nap-tep-cot-la-so-main.test.ts`): tám bảng dựng, mỗi cột lần lượt được nhớ là mã căn, và mọi cách bấm. Phép ấy tìm ra thêm ba lối mà `53575d179` hay bản sửa đầu đã mở:

- lấy cột Toà hay Tầng ra, cột Căn vào thành mã trần;
- chọn một cột khác với cột đã nhớ, ô chỉ có số trần hay số phòng;
- chọn chính cột Toà hay Tầng làm mã căn.

Nay tệp main chặn chỉ được vào theo hai lối có tên: mã ghi đủ toà và tầng, hoặc tệp không có cột Toà, Tầng. Bài đỏ trên `53575d179`.
