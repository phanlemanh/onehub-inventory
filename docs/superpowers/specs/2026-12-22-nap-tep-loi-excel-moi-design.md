# Ô lỗi kiểu mới của Excel 365 (hàng NT-H) — thiết kế

Ngày 22/12/2026 · hồ sơ `_acceptance/nap-tep-loi-excel-moi/` · dãy P đợt macbook · gốc: mục Ngoài-13 của hàng NT-A
(`_acceptance/nap-tep-doc-dung-hinh-dang/`). Nền: bản nháp của dãy A (Mac Studio, 22/12), đã đối chiếu lại với main `aa56d4bd`.

## Vấn đề

Máy biết bảy chữ lỗi công thức cũ của Excel (`FORMULA_ERRORS` trong `src/modules/imports/cell-readers.ts`). Excel 365 có thêm các lỗi
mới như #SPILL! và #CALC!. Lỗi mới tới màn Nạp tệp theo hai đường, mỗi đường sai một kiểu:

| Tệp                                                 | Hôm nay máy đọc thành | Người gặp gì                                                                               |
| --------------------------------------------------- | --------------------- | ------------------------------------------------------------------------------------------ |
| .csv, hoặc .xlsx do phần mềm khác ghi thẳng chữ lỗi | chữ thường            | bị hỏi «#SPILL! là gì», hoặc có một căn tên #SPILL!                                        |
| .xlsx do Excel 365 lưu                              | ô lỗi với chữ #VALUE! | ô trống đúng, nhưng chữ giữ lại và lời giải thích là của một lỗi khác lỗi thấy trong Excel |

Đường thứ hai có vì Excel ghi #VALUE! vào ô cho phần mềm cũ đọc, và cất lỗi thật ở phần dữ liệu riêng của tệp.

## Phạm vi

Gồm: mười một chữ lỗi mới đọc như bảy chữ cũ; tệp do Excel lưu hiện đúng #SPILL! và #CALC!; mỗi chữ lỗi mới có một dòng giải thích ở
bước Chọn tệp.

Không làm: đổi cách xử lý bảy lỗi cũ; sửa ô lỗi ngay trên màn; đọc lại các lần nạp cũ để đổi chữ đã giữ.

## Cách làm

### Chữ lỗi (`cell-readers.ts`)

- Thêm vào danh sách chung: #SPILL!, #CALC!, #FIELD!, #BLOCKED!, #CONNECT!, #UNKNOWN!, #BUSY!, #PYTHON!, #GETTING_DATA, #EXTERNAL!,
  #TIMEOUT!. #ERROR! của Google Sheets: Hỏi-1.
- Mọi chỗ khác (đánh dấu ô, đếm, bỏ khỏi gợi ý, không gửi cho AI, ghi chú bước 1) đã hỏi qua cùng một luật `isFormulaError`, nên
  không có danh sách thứ hai.
- Chữ chỉ giống lỗi («#SPILL! xem lại», «SPILL!») vẫn là chữ, theo luật sẵn có: phải đúng nguyên chữ lỗi, bỏ qua khoảng trắng hai đầu.

### Tệp do Excel 365 lưu (`read-file.ts`)

- Ô lỗi có dấu trỏ sang phần dữ liệu riêng (`vm`) thì máy lần theo dấu ấy: `xl/metadata.xml` → `xl/richData/rdrichvalue.xml` →
  `xl/richData/rdrichvaluestructure.xml`, lấy khoá `errorType` theo tên. Mã 8 là #SPILL!, mã 13 là #CALC!.
- Hai mã ấy có trong đặc tả của Microsoft ([Spill Error Type](https://learn.microsoft.com/en-us/openspecs/office_standards/ms-xlsx/7a27b5fb-48a8-4a1c-b67a-2ca5edc07514),
  [Calc Error Type](https://learn.microsoft.com/en-us/openspecs/office_standards/ms-xlsx/a4cdc4c3-45b4-45c4-be49-d244f598a538)). Mã của chín lỗi kia chỉ thấy
  ở một dự án cộng đồng ([XLibur #478](https://github.com/XLibur/XLibur/pull/478)), chưa đối chiếu được với đặc tả, nên máy không dùng: ô giữ #VALUE! như hôm nay.
- Mã khác, thiếu phần, hay phần hỏng: giữ #VALUE!, tệp vẫn đọc được. Không đoán.

Lối khác đã bỏ: chỉ thêm chữ lỗi, không đọc phần dữ liệu riêng — rẻ hơn, nhưng tệp do chính Excel 365 lưu vẫn hiện #VALUE!, trái câu
giao «giữ nguyên chữ lỗi».

### Lời giải thích ở bước 1 (`file-words.ts`)

Khối ghi chú của hàng NT-P không đổi; mỗi chữ lỗi mới thêm một nghĩa:

| Chữ lỗi                      | Nghĩa trên màn                                                                  |
| ---------------------------- | ------------------------------------------------------------------------------- |
| #SPILL!                      | công thức ra nhiều ô, nhưng các ô ấy đang có chữ khác nên Excel không điền được |
| #CALC!                       | công thức ra một kết quả Excel chưa tính được, như một danh sách rỗng           |
| #FIELD!                      | công thức hỏi một thông tin mà ô dữ liệu liên kết không có                      |
| #BLOCKED!                    | Excel bị chặn, không lấy được dữ liệu của công thức                             |
| #CONNECT!                    | Excel không nối được tới nơi giữ dữ liệu của công thức                          |
| #UNKNOWN!                    | công thức dùng một kiểu dữ liệu mà bản Excel này không biết                     |
| #BUSY!                       | Excel chưa tính xong công thức lúc tệp được lưu                                 |
| #PYTHON!                     | đoạn mã Python trong ô bị lỗi                                                   |
| #GETTING_DATA                | Excel đang chờ dữ liệu từ nơi khác lúc tệp được lưu                             |
| #EXTERNAL!                   | dịch vụ ngoài Excel mà công thức gọi tới bị lỗi                                 |
| #TIMEOUT!                    | công thức chạy quá lâu nên Excel dừng lại                                       |
| #ERROR! (nếu Hỏi-1 chọn gồm) | Google Sheets không đọc được công thức                                          |

Câu chung bên dưới («Đây là lỗi trong tệp…») giữ nguyên từng chữ, kể cả «sửa trong Excel»: một bài đã ký của NT-P ghim câu ấy.

### Một bài cũ phải thêm dòng dữ liệu

`tests/nap-tep-chon-tep-ro.test.ts` (hàng NT-P) chạy một ca cho mỗi chữ lỗi trong danh sách và rải số ô bằng thứ tự của chữ ấy trên một
tệp 12 dòng. Danh sách dài hơn 12 chữ thì tệp thử thiếu dòng và bài hỏng khi dựng dữ liệu. Tăng 12 lên 24 dòng; mọi điều khẳng định giữ
nguyên, và chính bài ấy từ đó kiểm luôn các chữ mới.

## Viết trên mã của NT-D và NT-I

Thứ tự giám sát chốt 22/12: NT-D → NT-I → NT-H. Cả hai hàng trước đều sửa `read-file.ts`, NT-D còn sửa `cell-readers.ts` (24 dòng).
Mã viết sau khi NT-I vào main; phần này chỉ chốt điều người thấy và luật đọc.

## Giới hạn

- Tệp thử dựng theo cấu trúc trong đặc tả và ba báo cáo công khai, chưa có tệp do chính Excel 365 lưu. Gỡ được bằng một tệp trống hai
  công thức, không cần dữ liệu của sàn.
- Chín lỗi mới còn lại trong tệp do Excel lưu vẫn hiện #VALUE!: ô vẫn trống đúng, chỉ lời giải thích chưa trúng.

<!-- <<<UX-SPEC-TEMPLATE -->

## Đặc tả UX

### 1. Luồng

- Suôn sẻ: Nạp tệp, bước 1 → chọn tệp có ô #SPILL! → ô mang dấu trong bảng xem nhanh, dưới bảng có dòng «#SPILL! · 1 ô — …» (điểm ra:
  «Tiếp»).
- Biên: tệp vừa có lỗi cũ vừa có lỗi mới → mỗi chữ một dòng, lỗi cũ trước.
- Lỗi & quay lại: không đổi.

### 2. Kiểm kê màn

| Màn                     | MỘT việc của màn                                                                             | Vào từ / ra tới                        |
| ----------------------- | -------------------------------------------------------------------------------------------- | -------------------------------------- |
| ImportScreen (nhap-tep) | Đưa tệp hàng đang dùng vào Bảng hàng qua năm bước; bước 1 chọn tệp và cho thấy máy sẽ đọc gì | Từ App Shell «Nạp tệp» / tới Bảng hàng |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->

| Trạng thái                 | Màn      | Hiển thị gì                                                                                                              | Người làm gì tiếp                                   |
| -------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------- |
| ST-nhap-tep-chua-chon      | nhap-tep | Không đổi                                                                                                                | Chọn tệp                                            |
| ST-nhap-tep-dang-doc       | nhap-tep | Không đổi                                                                                                                | Chờ                                                 |
| ST-nhap-tep-da-doc         | nhap-tep | Không đổi                                                                                                                | Tiếp                                                |
| ST-nhap-tep-goi-y-gop      | nhap-tep | Không đổi                                                                                                                | Gộp hay bỏ qua                                      |
| ST-nhap-tep-trang-qua-tran | nhap-tep | Không đổi ở hàng này                                                                                                     | Chọn trang khác                                     |
| ST-nhap-tep-tep-loi        | nhap-tep | Không đổi                                                                                                                | Chọn tệp khác                                       |
| ST-nhap-tep-o-loi          | nhap-tep | Như hôm nay, thêm các chữ lỗi mới: dấu ở ô, một dòng nghĩa và số ô cho mỗi chữ; bước Xem trước để trống ô và giữ chữ gốc | Tiếp như thường, hoặc sửa trong Excel rồi «Đổi tệp» |
| ST-nhap-tep-may-doan       | nhap-tep | Không đổi (bước 2)                                                                                                       | —                                                   |
| ST-nhap-tep-may-doan-hong  | nhap-tep | Không đổi (bước 2)                                                                                                       | —                                                   |

<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- Không có hành vi mới: khối ghi chú và dấu của ô là của NT-P và NT-A.

### 5. Xuất xứ component

| Component                                  | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng) |
| ------------------------------------------ | --------------------------------- | --------------- |
| Khối ghi chú và dấu ô lỗi của ReadFromFile | dùng                              | chỉ thêm chữ    |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: wizard
Căn cứ: màn đã là luồng năm bước của họ `luong-nhieu-buoc`; hàng này chỉ thêm chữ.

### 7. Thẻ việc

| Trường     | Giá trị                                                                                 |
| ---------- | --------------------------------------------------------------------------------------- |
| Ai dùng    | Đầu chủ (vai có quyền nạp tệp)                                                          |
| Việc chính | Đưa tệp hàng đang dùng vào Bảng hàng mà ô lỗi của Excel 365 không thành căn hay câu hỏi |
| Tần suất   | mỗi tuần                                                                                |
| Số bản ghi | hàng trăm trở lên                                                                       |
| Thiết bị   | máy tính                                                                                |

<!-- UX-SPEC-TEMPLATE>>> -->

## Câu hỏi cho chủ kho (Cổng Phạm vi)

- Hỏi-1 (phạm vi): #ERROR! của Google Sheets có đọc như ô lỗi không. Khuyên: có — màn Nạp tệp đang chỉ người tải tệp từ Google Sheet, mà
  hôm nay ô ấy thành chữ và sinh câu hỏi. Lối khác: không, đúng chữ «Excel 365» của hàng, và ô #ERROR! tiếp tục là chữ.

## Màn cùng khối

Không chạm khối dùng chung nào: ghi chú ô lỗi chỉ có ở màn Nạp tệp.
