# Trang đầu quá dài không chặn cả tệp (hàng NT-I) — thiết kế

Ngày 22/12/2026 · hồ sơ `_acceptance/nap-tep-trang-dau-qua-dai/` · dãy P đợt macbook · gốc: mục Ngoài-14 của hàng NT-A
(`_acceptance/nap-tep-doc-dung-hinh-dang/`).

## Vấn đề

Đầu chủ nạp một bảng tính có trang «Lưu trữ» rất dài đứng trước trang «Đang bán». Hôm nay cả tệp bị từ chối, dù trang có căn chỉ
vài trăm dòng:

- Máy đếm sớm theo thứ tự trang và trả lời ngay khi trang đầu có dữ liệu vượt 50.000 dòng (`countValueRows`, gọi ở `readBook` của
  `src/modules/imports/read-file.ts`). Hàng NT-A cho chọn trang khác, nhưng phép đếm sớm chạy trước bước ấy nên người không tới
  được danh sách trang.
- Câu báo «Tệp có hơn 5.000 dòng. Tách tệp rồi nạp từng phần.» nói về cả tệp; mức 5.000 thật ra tính cho từng trang.
- Khi trang dài từ 5.001 tới 50.000 dòng, tệp đọc được và nút trang ấy mờ, nhưng lý do nằm ở chữ chú khi rê chuột của một nút đã
  tắt. Nút của kho tắt thì không nhận chuột (`disabled:pointer-events-none`, `src/components/ui/button.tsx`), bàn phím cũng không
  tới, nên không ai đọc được lý do ấy.

## Phạm vi

Gồm: đếm từng trang; trang quá dài hiện trong danh sách trang với tên, số dòng và lý do; câu từ chối nêu trang và mức; giữ tốc độ và
cách từ chối tệp lớn của hàng 11b.

Không làm: đổi mức 5.000 dòng mỗi trang hay 10 MB mỗi tệp; tự cắt trang dài ra nhiều lần nạp; csv có dòng tên tài liệu và đúng 5.000
dòng (Ngoài-15 của NT-A, chủ kho nhận không sửa); đổi khối chọn tệp, bảng xem nhanh hay bước 2–5.

## Cách làm

### Bộ đọc (`read-file.ts`)

- Đếm **từng trang** thay vì dừng ở trang đầu: mỗi trang đếm số dòng có giá trị trong lúc giải nén, dừng giải nén trang ấy khi qua
  50.000. `countValueRows` giữ tên và kết quả hôm nay (bài cũ của hàng 11b còn gọi), chạy trên cùng phép đếm.
- Trang vượt 50.000 dòng không bao giờ tới bộ đọc đầy đủ: phần của trang ấy trong tệp được thay bằng một trang rỗng trước khi đọc,
  rồi trang vào sổ với tên thật và dấu «quá dài, hơn 50.000 dòng». Các trang còn lại đọc y như hôm nay.
- Không trang nào còn lại có giá trị thì từ chối ngay, không gọi bộ đọc đầy đủ.
- Tệp máy không đếm được (gói lạ) đi đường cũ.
- Kết quả từ chối «quá nhiều dòng» mang thêm danh sách trang quá dài: tên, số dòng đếm được, và đếm đủ hay dừng sớm. Tệp .csv không
  có tên trang nên không mang danh sách.

Đã đo trên bản nháp ngoài kho, máy MacBook Pro, trang có căn 3.001 dòng đọc đúng ở cả bốn tệp:

| Trang đầu                  | Cỡ tệp | Đếm   | Bỏ trang dài | Đọc phần còn lại |
| -------------------------- | ------ | ----- | ------------ | ---------------- |
| 200.000 dòng số            | 1,2 MB | 87 ms | 2 ms         | 7 ms             |
| 1.600.000 dòng số          | 9,6 MB | 40 ms | 0 ms         | 5 ms             |
| 200.000 dòng chữ dùng lại  | —      | 38 ms | 46 ms        | 84 ms            |
| 900.000 dòng chữ khác nhau | 7,3 MB | 26 ms | 86 ms        | 336 ms           |

Lối khác đã bỏ: đọc trọn tệp rồi mới lọc trang (làm màn đứng, đúng lỗi hàng 11b đã sửa); viết bộ đọc bảng tính riêng (thừa, thêm chỗ sai).

### Luật trang (`shape.ts`)

- Một trang là quá dài khi mang dấu ở trên, hoặc có hơn 5.000 dòng dưới tiêu đề (như hôm nay). Trang quá dài không được chọn mặc
  định, không vào gợi ý «Gộp N trang», và không làm mất gợi ý gộp của các trang còn lại.
- Tệp chỉ có trang quá dài và những trang trống hay chỉ có dòng tiêu đề thì báo quá dài, không báo «không có dòng nào dưới tiêu đề».

### Màn bước 1 (`read-from-file.tsx`, `import-wizard.tsx`, chữ ở `copy.ts`)

- Nhãn trang quá dài: tên và số dòng. Đếm đủ thì ghi đúng số («Lưu trữ · 6.000 dòng»); dừng sớm thì «Lưu trữ · hơn 50.000 dòng».
- Lý do hiện sẵn dưới danh sách trang, nối với nút bằng `aria-describedby` để trình đọc màn hình đọc được. Một dòng chung cho mọi
  trang quá dài. Chỗ đặt: Hỏi-1.
- Cùng câu từ chối ở hai chỗ báo: lúc đọc tệp, và lúc người đổi dòng tiêu đề làm trang vượt 5.000 dòng. Csv giữ câu hôm nay.

Nguyên văn (E2 so đúng từng chữ; tên trang chỉ là ví dụ):

| Chỗ                  | Trang quá dài | Câu                                                                                                                                                    |
| -------------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Lý do dưới danh sách | một           | Trang «Lưu trữ» không chọn được: mỗi trang tối đa 5.000 dòng. Tách trang này rồi nạp từng phần.                                                        |
| Lý do dưới danh sách | hai, ba       | Trang «Lưu trữ», «Đã bán» không chọn được: mỗi trang tối đa 5.000 dòng. Tách các trang này rồi nạp từng phần.                                          |
| Lý do dưới danh sách | năm           | Trang «A», «B», «C» và 2 trang khác không chọn được: mỗi trang tối đa 5.000 dòng. Tách các trang này rồi nạp từng phần.                                |
| Câu từ chối          | một           | Trang «Lưu trữ» có hơn 50.000 dòng, mỗi trang tối đa 5.000 dòng. Tách trang này rồi nạp từng phần.                                                     |
| Câu từ chối          | hai, ba       | Trang «Lưu trữ» có hơn 50.000 dòng, «Đã bán» có 6.000 dòng, mỗi trang tối đa 5.000 dòng. Tách các trang này rồi nạp từng phần.                         |
| Câu từ chối          | năm           | Trang «A» có hơn 50.000 dòng, «B» có 6.000 dòng, «C» có 7.000 dòng và 2 trang khác, mỗi trang tối đa 5.000 dòng. Tách các trang này rồi nạp từng phần. |

## Viết trên mã của NT-D

Hàng NT-D đã xong mã và vào main trước hàng này (thứ tự giám sát chốt 22/12: NT-D → NT-I → NT-H). NT-D sửa bốn tệp của hàng này:
`read-file.ts` khoảng 10 dòng, `shape.ts` 30, `copy.ts` thêm 114, `import-wizard.tsx` 358 dòng (gần như viết lại). Vì vậy:

- Phần này chỉ chốt điều người dùng thấy và điều bộ đọc phải giữ. Chỗ đặt mã trong `onFile`, `applyShape` và `shape.ts` chọn sau khi
  đọc mã của NT-D; các hàm nêu ở trên là tên trên main ngày 22/12.
- Nếu NT-D đổi luật chọn trang hay câu báo «quá nhiều dòng» thì hợp đồng này phải trình lại, không tự sửa.
- Ảnh trên thẻ chụp từ main trước NT-D; màn cuối theo bố cục của NT-D. `read-from-file.tsx`, nơi có danh sách trang, NT-D không sửa.

## Rủi ro đã biết

- Trang quá dài lại chính là trang có căn, và tệp còn một trang ngắn («Ghi chú», 12 dòng): máy mở trang ngắn, theo luật đã ký ở NT-A
  (AC-1: trang nhiều dòng nhất trong mức). Hôm nay với trang trên 50.000 dòng cả tệp bị từ chối, nên đây là đổi hành vi. Lý do hiện
  sẵn nêu tên trang bị bỏ; bước Ghép cột và Xem trước vẫn đứng giữa người và lần ghi.
- Mười hai điều khẳng định của bài kiểm thuộc hai hàng đã ký phải đổi theo thiết kế này: Hỏi-2.

<!-- <<<UX-SPEC-TEMPLATE -->

## Đặc tả UX

### 1. Luồng

- Suôn sẻ: Nạp tệp, bước 1 → chọn tệp có trang «Lưu trữ» quá dài đứng trước → máy mở trang «Đang bán», danh sách trang có cả «Lưu
  trữ» không chọn được kèm lý do (điểm ra: «Tiếp» sang Ghép cột).
- Biên: còn hai trang vừa mức cùng tiêu đề → gợi ý gộp vẫn hiện cho hai trang ấy.
- Lỗi & quay lại: không trang nào vừa mức → câu từ chối nêu trang và mức, nút «Chọn tệp khác».

### 2. Kiểm kê màn

| Màn                     | MỘT việc của màn                                                                             | Vào từ / ra tới                        |
| ----------------------- | -------------------------------------------------------------------------------------------- | -------------------------------------- |
| ImportScreen (nhap-tep) | Đưa tệp hàng đang dùng vào Bảng hàng qua năm bước; bước 1 chọn tệp và cho thấy máy sẽ đọc gì | Từ App Shell «Nạp tệp» / tới Bảng hàng |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->

| Trạng thái                 | Màn      | Hiển thị gì                                                                                                       | Người làm gì tiếp                                |
| -------------------------- | -------- | ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| ST-nhap-tep-chua-chon      | nhap-tep | Không đổi                                                                                                         | Chọn tệp                                         |
| ST-nhap-tep-dang-doc       | nhap-tep | Không đổi: «Đang đọc tệp…»; tệp lớn nhất cũng xong trong 5 giây                                                   | Chờ                                              |
| ST-nhap-tep-da-doc         | nhap-tep | Không đổi khi mọi trang vừa mức                                                                                   | Tiếp, đổi trang, đổi dòng tiêu đề, hay «Đổi tệp» |
| ST-nhap-tep-goi-y-gop      | nhap-tep | Như NT-A; trang quá dài không có trong câu gợi ý                                                                  | Gộp hay bỏ qua                                   |
| ST-nhap-tep-trang-qua-tran | nhap-tep | Trang quá dài trong danh sách trang: tên, số dòng, không chọn được; lý do hiện sẵn dưới danh sách                 | Chọn trang khác, hoặc tách trang ấy rồi nạp lại  |
| ST-nhap-tep-tep-loi        | nhap-tep | Không trang nào vừa mức: câu nêu trang, số dòng và mức 5.000 dòng mỗi trang; các lỗi khác của tệp giữ câu hôm nay | «Chọn tệp khác»                                  |
| ST-nhap-tep-o-loi          | nhap-tep | Không đổi                                                                                                         | —                                                |
| ST-nhap-tep-may-doan       | nhap-tep | Không đổi (bước 2)                                                                                                | —                                                |
| ST-nhap-tep-may-doan-hong  | nhap-tep | Không đổi (bước 2)                                                                                                | —                                                |

<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- Trang quá dài không nhận bấm, không nhận tiêu điểm; lý do là chữ thường, đọc được bằng mắt và trình đọc màn hình.
- Lý do chỉ hiện khi tệp có trang quá dài.
- Dưới 768 px màn nói dùng trên máy tính (họ Luồng nhiều bước, không đổi).

### 5. Xuất xứ component

| Component           | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng)                                                   |
| ------------------- | --------------------------------- | ----------------------------------------------------------------- |
| Nút trang (Button)  | dùng                              | danh sách trang của NT-A, không đổi khối                          |
| Dòng lý do          | dùng                              | chữ thường `text-sm text-muted-foreground`, như câu chỉ dẫn đã có |
| Câu từ chối (alert) | dùng                              | chỗ báo lỗi tệp của bước 1, chỉ đổi chữ                           |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: wizard
Căn cứ: màn đã là luồng năm bước của họ `luong-nhieu-buoc` (khối solution-crm-6, chủ kho chọn 17/11); hàng này chỉ đổi một dòng chữ
trong thân bước 1.

### 7. Thẻ việc

| Trường     | Giá trị                                                                          |
| ---------- | -------------------------------------------------------------------------------- |
| Ai dùng    | Đầu chủ (vai có quyền nạp tệp)                                                   |
| Việc chính | Đưa tệp hàng đang dùng vào Bảng hàng, kể cả khi tệp có một trang lưu trữ rất dài |
| Tần suất   | mỗi tuần                                                                         |
| Số bản ghi | hàng trăm trở lên                                                                |
| Thiết bị   | máy tính                                                                         |

<!-- UX-SPEC-TEMPLATE>>> -->

## Câu hỏi cho chủ kho (Cổng Phạm vi)

- Hỏi-1 (gu nhìn): trang quá dài đứng ở đâu — lối A: ở nguyên chỗ trong dãy trang, mờ đi, lý do một dòng ngay dưới; lối B: rời khỏi
  dãy nút, thành một dòng chữ dưới dãy, gồm tên, số dòng và lý do. Khuyên A: thứ tự trang giống trong Excel nên người đối chiếu
  được, và giữ cách vẽ đã duyệt ở NT-A.
- Hỏi-2 (bài của hàng đã ký): cho đổi mười hai điều khẳng định cũ theo thiết kế này. Khuyên: cho. Bảng cũ và mới ở hợp đồng, mục «Bài cũ
  phải đổi».

## Màn cùng khối

Không chạm khối dùng chung nào: danh sách trang, dòng lý do và câu báo chỉ có ở màn Nạp tệp.
