# Nạp tệp đọc đúng hình dạng của bảng tính (hàng NT-A) — thiết kế

Ngày 10/12/2026 · hồ sơ `_acceptance/nap-tep-doc-dung-hinh-dang/` · đợt `nap-tep-1`, mã HD1, HD2, HD3 · dãy P đợt macbook.

## Vấn đề

Ngày 09/12 chủ kho nạp thử bảng hàng thật của một sàn: ba trang tính, khoảng 1.500 căn thấp tầng, 19 cột, trang có căn không
phải trang đầu. Màn Nạp tệp hôm nay lấy trang đầu có chữ (`src/modules/imports/read-file.ts`, cuối hàm `readTable`) và coi
dòng không trống đầu tiên là dòng tiêu đề (`tableOf`). Trang đầu là trang phụ, dòng đầu là tên tài liệu, nên màn nhận ra 3/19
cột và hỏi 16 câu «Tên cột lạ». Chủ kho: «nếu một người bình thường tôi nghĩ sẽ dừng lại tại bước này».

Thêm hai chỗ hở đo được tại máy (bản `read-excel-file` 9.3.14 đang cài):

- Ô lỗi công thức (`t="e"`: `#REF!`, `#N/A`, `#VALUE!`…) bộ đọc trả `null` — ô mất không dấu vết, cột chỉ có ô lỗi ở cuối dòng
  còn bị cắt khỏi bề rộng bảng.
- Bộ đọc không trả vùng ô gộp; ô gộp ở dòng tiêu đề chỉ có chữ ở ô trái trên, các cột còn lại thành cột không tên.

## Phạm vi

Gồm: HD1 (đọc mọi trang, chọn sẵn trang nhiều căn nhất, hiện tên và số dòng mỗi trang, trang cùng tiêu đề thì đề xuất gộp),
HD2 (tìm dòng tiêu đề trong mười dòng đầu, người đổi bằng cách bấm dòng khác, chữ ô gộp ở tiêu đề phủ các cột bên dưới), HD3
(ô lỗi công thức thành ô trống mang dấu «Giữ nguyên — ô lỗi trong tệp», không chặn), và việc sửa thanh bước của màn
(`sua-loi-luot-xem-0912`: bước cuối «5 Xong» giãn, hở 45 px bên phải) vì cùng tệp `import-wizard.tsx`.

Dời sang NT-B (chờ chủ kho xác nhận ở Cổng Phạm vi — Hỏi-1): HD4 «màu tô, chữ gạch ngang, dòng ẩn là dữ liệu; gom dòng theo
màu, hỏi một lần mỗi màu, nhớ vào mẫu nhập». HD4 cần đọc kiểu ô (`styles.xml`) và chỗ nhớ trong mẫu nhập của sàn
(`company-config`), ngoài vùng của hàng này.

Không làm (ghi ở hợp đồng): dòng phía trên tiêu đề (tên tài liệu, dòng nhóm) không thành căn và không thành bối cảnh — bối
cảnh là BC1, BC3; nhiều bảng trong một trang (DS4); tệp .xls cũ (DS5); bảng không có dòng tiêu đề (DS7); trang ẩn vẫn được
liệt như trang thường.

## Cách làm

### Một lần đọc cả sổ, một hàm thuần dựng bảng

- `read-file.ts` thêm `readBook(file, name)`: trả mọi trang theo thứ tự sổ, mỗi trang là các dòng thô (chuỗi, giữ cả dòng trống
  để vị trí dòng đúng với tệp) và các vùng ô gộp. `readTable` giữ nguyên chữ ký và kết quả — nó là `readBook` rồi dựng bảng
  theo hình dạng máy chọn — nên mọi bài cũ của hàng 11, 11b đọc ra y như trước.
- Ô lỗi và ô gộp đọc thẳng từ XML của trang (`fflate`, đã dùng cho bộ đếm sớm của hàng 11b): ô `t="e"` đặt lại đúng chữ lỗi
  (`#REF!`) vào vị trí của nó; `<mergeCell ref>` thành vùng gộp. Không đổi bộ đọc `read-excel-file` (#226 nâng bản đang giữ tới
  khi hàng này gộp).
- Tệp mới `src/modules/imports/shape.ts` (thuần, chạy được ở trình duyệt và máy chủ):
  - `headerRowOf(rows)` — trong mười dòng có chữ đầu tiên, chọn dòng có nhiều ô chữ nhất (chữ không phải số, ngày hay phần
    trăm, không lặp trong dòng); hoà thì lấy dòng trên.
  - `shapeTable(book, shape)` — dựng `{headers, rows}` từ một hay nhiều trang và dòng tiêu đề: ô gộp ở dòng tiêu đề phủ chữ
    sang mọi cột của vùng gộp; ô gộp nằm ở dòng ngay trên tiêu đề và trùm nhiều cột (dòng nhóm) thì chữ của nó ghép trước
    tên cột bên dưới («Giá · Gốc»), cột bên dưới không tên thì lấy chữ nhóm; dòng phía trên tiêu đề không thành dòng dữ liệu;
    phần còn lại theo `tableOf` cũ (bỏ dòng trống, bỏ cột không tên không chữ, hai cột cùng tên vẫn là hai cột).
  - `sheetsOf(book)` — mỗi trang: tên, dòng tiêu đề máy tìm, số dòng dữ liệu, quá trần 5.000 dòng hay không.
  - `defaultShape(book)` — trang có nhiều dòng dữ liệu nhất trong trần (hoà thì trang đứng trước), dòng tiêu đề máy tìm.
  - `sameHeaderOf(book, sheet)` — các trang có danh sách tiêu đề trùng (gập hoa thường, dấu cách) với trang đang chọn.
- Gộp trang: dòng các trang nối theo thứ tự sổ, tiêu đề của trang đứng đầu; tên trang ghi vào `sheet_name` của lần nhập dạng
  «A + B» (cột sẵn có, tối đa 200 ký tự — không cần migration).

### Ô lỗi công thức là một luật của bảng, máy chủ và màn chấm như nhau

- `mark.ts` thêm `isFormulaError(text)`: đúng một trong `#REF!`, `#N/A`, `#VALUE!`, `#DIV/0!`, `#NAME?`, `#NULL!`, `#NUM!`
  (kể cả từ tệp .csv, nơi Google Sheet và Excel ghi chữ lỗi ra như chữ thường).
- `table.ts markTable`: ô lỗi ở bất kỳ cột nào thành `{mark: "keep", value: null, why: "formula-error"}` — không câu hỏi, không
  chặn. Ở cột mã căn, dòng ấy không thành tin (như mã trỏ nhiều căn chưa chọn) và được đếm riêng với lý do của nó.
- `keptCellsOf`: ô lỗi của cột không bị bỏ luôn được giữ chữ gốc với lý do `formula-error` — số «ô giữ chữ gốc» của màn vẫn
  đúng bằng bản ghi (một luật, quyết định nhap-excel#d-20261128T080422Z-107).
- Màn: ô lỗi hiện trống trong lưới xem trước, dấu «Giữ nguyên — ô lỗi trong tệp»; bước Xem trước có một dòng đếm «N ô lỗi
  trong tệp — để trống, giữ chữ gốc».

### Màn Nạp tệp, bước 1

Sau khi đọc xong, dưới ô chọn tệp hiện khối «Đọc từ tệp» (lối khuyên — Hỏi-2 trình bằng ảnh):

1. Trang tính: mỗi trang một nút «Tên · N dòng», trang máy chọn đang bật; trang quá trần mờ kèm lý do. Bấm trang khác thì bảng
   dựng lại từ trang ấy, các lựa chọn ghép cột trở về như mới.
2. Trang cùng tiêu đề với trang đang chọn: một câu «Trang «A» cùng tiêu đề» và nút «Gộp 2 trang · 1.540 dòng»; đã gộp thì
   nút «Bỏ gộp». Mặc định không gộp — «đề xuất gộp» theo chữ của bản phạm vi.
3. Bản xem nhanh: mười dòng có chữ đầu tiên của trang, mỗi dòng bấm được; dòng tiêu đề mang huy hiệu «Dòng tiêu đề», dòng phía
   trên mờ đi («không nhập»). Bấm một dòng khác thì dòng ấy thành tiêu đề.

Không thêm bước, không thêm lần bấm khi máy chọn đúng: «Tiếp» đi thẳng sang Ghép cột như hôm nay.

### Thanh bước

Bước cuối không giãn (`flex-1` chỉ cho bốn bước đầu, bước cuối `flex-none`), nên mép phải của bước «5 Xong» trùng mép phải của
hàng và bốn đường nối dài bằng nhau. Phép kiểm đỏ được ở bài trình duyệt: |mép phải bước 5 − mép phải hàng| ≤ 1 px ở 1024 và 1440.

<!-- <<<UX-SPEC-TEMPLATE -->

## Đặc tả UX

### 1. Luồng

- Suôn sẻ: Nạp tệp → chọn tệp nhiều trang → khối «Đọc từ tệp» hiện trang máy chọn và dòng tiêu đề máy tìm → Tiếp → Ghép cột
  với 19 cột của trang đúng (điểm ra: Xem trước rồi Áp như hôm nay)
- Biên: tệp một trang tiêu đề ở dòng đầu (khối vẫn hiện, không cần bấm gì); mọi trang quá 5.000 dòng (báo «Tệp có hơn 5.000
  dòng» như hôm nay); trang chọn không có dòng dưới tiêu đề (báo «không có dòng nào dưới dòng tiêu đề» ngay dưới khối, Tiếp
  chưa đi).
- Lỗi & quay lại: chọn nhầm trang hay dòng tiêu đề → bấm lại ở bước 1 (quay lại từ bước 2 bằng thanh bước); ô lỗi công thức
  không chặn, chỉ đếm ở Xem trước.

### 2. Kiểm kê màn

| Màn                     | MỘT việc của màn                                                  | Vào từ / ra tới                 |
| ----------------------- | ----------------------------------------------------------------- | ------------------------------- |
| ImportScreen (nhap-tep) | Đưa tệp hàng của sàn vào Bảng hàng, xem trước từng ô trước khi áp | Thanh bên «Nạp tệp» / Bảng hàng |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->

| Trạng thái                 | Màn      | Hiển thị gì                                                                                    | Người làm gì tiếp                  |
| -------------------------- | -------- | ---------------------------------------------------------------------------------------------- | ---------------------------------- |
| ST-nhap-tep-chua-chon      | nhap-tep | Ô chọn tệp «Kéo tệp vào đây hoặc bấm để chọn», chưa có khối «Đọc từ tệp»                       | Chọn tệp                           |
| ST-nhap-tep-dang-doc       | nhap-tep | «Đang đọc tệp…» và bảng chờ dựng như bảng ghép cột                                             | Chờ                                |
| ST-nhap-tep-da-doc         | nhap-tep | Khối «Đọc từ tệp»: nút trang «Tên · N dòng», bản xem nhanh mười dòng, dòng tiêu đề có huy hiệu | Tiếp, hoặc bấm trang hay dòng khác |
| ST-nhap-tep-goi-y-gop      | nhap-tep | Câu «Trang «A» cùng tiêu đề» và nút «Gộp 2 trang · N dòng»                                     | Bấm gộp hoặc bỏ qua                |
| ST-nhap-tep-trang-qua-tran | nhap-tep | Nút trang mờ «Tên · hơn 5.000 dòng»                                                            | Chọn trang khác hoặc tách tệp      |
| ST-nhap-tep-tep-loi        | nhap-tep | Câu báo của tệp không đọc được và nút «Chọn tệp khác» (như hôm nay)                            | Chọn tệp khác                      |
| ST-nhap-tep-o-loi          | nhap-tep | Bước Xem trước: «N ô lỗi trong tệp — để trống, giữ chữ gốc»; ô lỗi trống, dấu Giữ nguyên       | Áp như thường                      |

<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- Bấm trang hay dòng tiêu đề khác: bảng dựng lại tại trình duyệt, xem trước gọi máy chủ một lần, lựa chọn ghép cột trở về như
  mới (tiêu đề đã khác).
- Bản xem nhanh: mỗi dòng có chữ là một mục của danh sách; dòng tiêu đề mang huy hiệu «Dòng tiêu đề», mọi dòng khác có nút nhỏ «Lấy làm tiêu đề» (Tab tới nút, Enter hay Space để bấm). Luật kho cấm nút tự dựng, nên cả dòng không phải là một nút.
- Dưới 768 px màn vẫn nói «Màn này dùng trên máy tính» như hôm nay.

### 5. Xuất xứ component

| Component                    | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng)                                  |
| ---------------------------- | --------------------------------- | ------------------------------------------------ |
| Frame, Stepper (ReUI)        | dùng                              | Khung và thanh bước của màn mẫu luong-nhieu-buoc |
| Button, ButtonGroup (shadcn) | ghép                              | Nút trang «Tên · N dòng» và nút gộp              |
| Badge (ReUI)                 | dùng                              | Huy hiệu «Dòng tiêu đề», dấu của ô               |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: wizard
Căn cứ: màn đã là khuôn luong-nhieu-buoc (ReUI solution-crm-6, chủ kho chọn lối A ở hàng 11); hàng này chỉ thêm vào bước 1, không
thêm bước — luồng hiển nhiên, không tra mẫu.

### 7. Thẻ việc

| Trường     | Giá trị                                                                      |
| ---------- | ---------------------------------------------------------------------------- |
| Ai dùng    | Đầu chủ, Trưởng nhóm nhập cho Đầu chủ                                        |
| Việc chính | Đưa tệp hàng đang dùng (nhiều trang, tiêu đề không ở dòng đầu) vào Bảng hàng |
| Tần suất   | mỗi tuần                                                                     |
| Số bản ghi | hàng trăm trở lên                                                            |
| Thiết bị   | máy tính                                                                     |

<!-- UX-SPEC-TEMPLATE>>> -->

## Đụng việc khác

- `tests/fixtures/nhap-excel/xlsx-sinh.ts` đang được Mac Studio sửa (PR `fix/xlsx-sinh-lenh-con-treo`): hàng này không sửa tệp
  ấy; tệp thử mới do `tao.mjs` sinh. Trước S3 hỏi giám sát nhánh ấy đã vào main chưa rồi lấy main.
- `tests/e2e-db/nhap-excel.spec.ts` cũng sửa ở #263 (V-2): thêm ca mới ở cuối tệp; ai gộp sau lấy main.
- Không chạm `ontology/`: chữ mới của màn là chữ của màn, nằm ở `ui/copy.ts` như mọi chữ của màn Nạp tệp.
- NT-B dựng tiếp trên `shape.ts` (đọc kiểu ô cho HD4) và khối «Đọc từ tệp».
