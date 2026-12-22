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

Gồm: mười một chữ lỗi mới đọc như bảy chữ cũ; tệp do Excel lưu hiện đúng tên lỗi mà Excel hiện; ô lỗi ở cột Toà, Tầng hay Căn không
ghép thành mã căn; ô lỗi không tham gia đoán cột; mỗi chữ lỗi mới có một dòng giải thích ở bước Chọn tệp.

Không làm: sửa ô lỗi ngay trên màn; đọc lại các lần nạp cũ để đổi chữ đã giữ; đổi cách đọc ô tiêu đề mang chữ lỗi.

## Cách làm

### Chữ lỗi (`cell-readers.ts`)

- Thêm vào danh sách chung: #SPILL!, #CALC!, #FIELD!, #BLOCKED!, #CONNECT!, #UNKNOWN!, #BUSY!, #PYTHON!, #GETTING_DATA, #EXTERNAL!,
  #TIMEOUT!. #ERROR! của Google Sheets: Hỏi-1.
- Đánh dấu ô, đếm, bỏ khỏi gợi ý, không gửi cho AI và ghi chú bước 1 đã hỏi qua cùng một luật `isFormulaError`, nên không có danh sách
  thứ hai. Hai chỗ chưa hỏi luật ấy, phải thêm ở hàng này:
  - **Ghép mã căn** (`compose.ts`): tệp có cột Toà, Tầng, Căn mà không có cột mã căn thì máy ghép ba ô thành mã. Ô lỗi hôm nay ghép
    thành «S02-#SPILL!-05», một căn mới mang tên ấy; nằm trong mười dòng đầu thì cả tệp không ghép được và Áp bị chặn. Sửa: dòng có ô lỗi
    ở một trong ba cột được xử như ô lỗi ở cột mã căn, và không vào mười dòng thử.
  - **Đoán cột** (`mark.ts`, `guess.ts`): ô lỗi được tính như một giá trị, nên có thể thành một lựa chọn của trường mới, hay kéo cột giá
    xuống dưới ngưỡng nhận. Sửa: ô lỗi tính như ô trống khi đoán.
    Hai chỗ này hở với cả bảy lỗi cũ; sửa một lần cho mọi chữ trong danh sách.
- Chữ chỉ giống lỗi («#SPILL! xem lại», «SPILL!») vẫn là chữ, theo luật sẵn có: phải đúng nguyên chữ lỗi, bỏ qua khoảng trắng hai đầu.

### Tệp do Excel 365 lưu (`read-file.ts`)

- Ô lỗi có dấu trỏ sang phần dữ liệu riêng (`vm`) thì máy lần theo dấu ấy: `xl/metadata.xml` → `xl/richData/rdrichvalue.xml` →
  `xl/richData/rdrichvaluestructure.xml`, lấy khoá `errorType` theo tên.
- Mã lấy từ đặc tả của Microsoft, mục Error Types (MS-XLSX 2.3.6.1.3), mỗi lỗi một trang:

| Mã  | Chữ lỗi                                                                                                                | Mã     | Chữ lỗi                                                                                                                |
| --- | ---------------------------------------------------------------------------------------------------------------------- | ------ | ---------------------------------------------------------------------------------------------------------------------- |
| 4   | [#NAME?](https://learn.microsoft.com/en-us/openspecs/office_standards/ms-xlsx/90329a0f-d8ec-4469-bee5-b79537fd0c94)    | 11     | [#UNKNOWN!](https://learn.microsoft.com/en-us/openspecs/office_standards/ms-xlsx/98d06bc5-fa31-4bcc-8425-2665aa251288) |
| 8   | [#SPILL!](https://learn.microsoft.com/en-us/openspecs/office_standards/ms-xlsx/7a27b5fb-48a8-4a1c-b67a-2ca5edc07514)   | 12     | [#FIELD!](https://learn.microsoft.com/en-us/openspecs/office_standards/ms-xlsx/d469f4db-4b6a-4cca-a770-31e1df8e9ffb)   |
| 9   | [#CONNECT!](https://learn.microsoft.com/en-us/openspecs/office_standards/ms-xlsx/1a9d45a3-918f-406f-be11-49593321d5f2) | 13     | [#CALC!](https://learn.microsoft.com/en-us/openspecs/office_standards/ms-xlsx/a4cdc4c3-45b4-45c4-be49-d244f598a538)    |
| 10  | [#BLOCKED!](https://learn.microsoft.com/en-us/openspecs/office_standards/ms-xlsx/45d97d9a-d89f-486a-adb3-b59a4061f92b) | 14, 17 | [#BUSY!](https://learn.microsoft.com/en-us/openspecs/office_standards/ms-xlsx/7b230ce4-8a82-47e5-802a-22984e56b20a)    |
|     |                                                                                                                        | 19     | [#TIMEOUT!](https://learn.microsoft.com/en-us/openspecs/office_standards/ms-xlsx/47351058-9301-4c32-a27a-222e48d0114b) |

- Mã 18 là lỗi của dịch vụ ngoài Excel; đặc tả nói chữ hiện tuỳ dịch vụ (ví dụ #PYTHON!) mà tệp không ghi chữ ấy. Máy không đoán: ô giữ
  #VALUE!. #GETTING_DATA không có trang trong mục này, cũng giữ như Excel ghi.
- Việc Excel ghi sẵn #VALUE! vào ô là theo ba báo cáo công khai ([calamine #754](https://github.com/tafia/calamine/issues/754),
  [docxy #657](https://github.com/yeroo/docxy/issues/657), [sheetrs #62](https://github.com/cosmoscalibur/sheetrs/issues/62)), không phải câu của Microsoft.
- Mã khác, thiếu phần, hay phần hỏng: giữ chữ đang có trong ô, tệp vẫn đọc được. Không đoán.

Lối khác đã bỏ: chỉ thêm chữ lỗi, không đọc phần dữ liệu riêng — rẻ hơn, nhưng tệp do chính Excel 365 lưu vẫn hiện #VALUE!, trái câu
giao «giữ nguyên chữ lỗi».

### Lời giải thích ở bước 1 (`file-words.ts`)

Khối ghi chú của hàng NT-P không đổi; mỗi chữ lỗi mới thêm một nghĩa:

| Chữ lỗi                      | Nghĩa trên màn                                                                  |
| ---------------------------- | ------------------------------------------------------------------------------- |
| #SPILL!                      | công thức ra nhiều ô, nhưng các ô ấy đang có chữ khác nên Excel không điền được |
| #CALC!                       | công thức ra một kết quả Excel không ghi được vào ô, như một danh sách rỗng     |
| #FIELD!                      | công thức hỏi một thông tin mà ô dữ liệu liên kết không có                      |
| #BLOCKED!                    | Excel bị chặn, không lấy được dữ liệu của công thức                             |
| #CONNECT!                    | Excel không nối được tới nơi giữ dữ liệu của công thức                          |
| #UNKNOWN!                    | công thức dùng một kiểu dữ liệu mà bản Excel đã lưu tệp không biết              |
| #BUSY!                       | Excel chưa tính xong công thức lúc tệp được lưu                                 |
| #PYTHON!                     | lệnh Python viết trong ô bị lỗi                                                 |
| #GETTING_DATA                | Excel đang chờ dữ liệu từ nơi khác lúc tệp được lưu                             |
| #EXTERNAL!                   | dịch vụ ngoài Excel mà công thức gọi tới bị lỗi                                 |
| #TIMEOUT!                    | công thức chạy quá lâu nên Excel dừng lại                                       |
| #ERROR! (nếu Hỏi-1 chọn gồm) | Google Sheets không đọc được công thức                                          |

Câu chung bên dưới («Đây là lỗi trong tệp…») giữ nguyên từng chữ. Riêng tệp có #ERROR! (nếu Hỏi-1 chọn gồm) thì câu cuối là «Muốn có giá
trị, bạn sửa trong Google Sheets, tải về rồi chọn lại tệp.», vì chỉ Google Sheets ghi chữ ấy.

### Một bài cũ phải thêm dòng dữ liệu

`tests/nap-tep-chon-tep-ro.test.ts` (hàng NT-P) chạy một ca cho mỗi chữ lỗi trong danh sách và rải số ô bằng thứ tự của chữ ấy trên một
tệp 12 dòng. Danh sách dài hơn 12 chữ thì tệp thử thiếu dòng và bài hỏng khi dựng dữ liệu. Tăng 12 lên 24 dòng; mọi điều khẳng định giữ
nguyên, và chính bài ấy từ đó kiểm luôn các chữ mới.

## Viết trên mã của NT-D và NT-I

Thứ tự giám sát chốt 22/12: NT-D → NT-I → NT-H. Cả hai hàng trước đều sửa `read-file.ts`, NT-D còn sửa `cell-readers.ts` (24 dòng); `compose.ts`, `mark.ts` và `guess.ts` đọc lại
trên mã của NT-D trước khi sửa.
Mã viết sau khi NT-I vào main; phần này chỉ chốt điều người thấy và luật đọc.

## Giới hạn

- Tệp thử dựng theo cấu trúc trong đặc tả và ba báo cáo công khai, chưa có tệp do chính Excel 365 lưu. Gỡ được bằng một tệp trống hai
  công thức, không cần dữ liệu của sàn.
- Lỗi #PYTHON! và các lỗi khác của dịch vụ ngoài trong tệp do Excel lưu vẫn hiện #VALUE!: ô vẫn trống đúng, chỉ lời giải thích chưa trúng.
- Ô tiêu đề mang chữ lỗi vẫn thành tên cột như chữ ấy, như bảy lỗi cũ hôm nay.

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

Khối ghi chú ô lỗi chỉ có ở màn Nạp tệp. Hộp «dán từ Excel» của Bảng hàng dùng chung luật đọc ô, nên đổi theo mà không sửa chữ hay
bố cục: dòng dán có giá #SPILL! hôm nay bị giữ lại vì không đọc được giá; sau hàng này nó được thêm với giá trống, đúng như dòng có
#REF! hôm nay.
