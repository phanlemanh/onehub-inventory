# Bước Chọn tệp nói rõ (hàng NT-P) — thiết kế

Ngày 21/12/2026 · hồ sơ `_acceptance/nap-tep-chon-tep-ro/` · đợt `thu-nap-tep-2112`, mã CF1, CF2, CF3 · dãy Q đợt macbook.

## Vấn đề

Sáng 21/12 chủ kho tự đi năm bước Nạp tệp trên bản main 847db93a (trích nhật ký: `docs/tri-thuc/raw/2026-12-21-thu-nap-tep/trich-nhat-ky.md`
ở nhánh `docs/cat-luot-nap-tep-2112`, PR #386). Ba chỗ ở bước 1 «Chọn tệp» làm người đoán sai:

- Ô thả tệp không trông như nút tải lên: chủ kho «hình dung một nút upload nhưng không thấy». Hôm nay ô là một khung nét đứt
  với chữ «Kéo tệp vào đây hoặc bấm để chọn» (`src/modules/imports/ui/import-wizard.tsx`, khối `data-slot="file-drop"`); chọn xong
  khung vẫn to như cũ, tên tệp không hiện ở đâu trong thân bước.
- Bản xem nhanh mười dòng nối các ô của một dòng bằng dấu « · » (`read-from-file.tsx`): cột không thẳng, ô trống biến mất, nên
  không nhìn ra ô nào thuộc cột nào.
- Ô lỗi của bảng tính («#VALUE!», «#REF!») bày trần trong bản xem nhanh, không một lời: chủ kho đoán đó là lỗi công thức hay lỗi
  quyền của sàn. Máy đã có luật cho ô này từ hàng NT-A (AC-7): ô lỗi đọc như ô trống, giữ chữ gốc ở bản ghi lần nạp, không sinh
  câu hỏi, không chặn Áp — nhưng màn chỉ nói điều đó ở bước 4. Ô tiêu đề hỏng (trống, chỉ là số, «Column 3») cũng không được nói,
  dù ở bước Ghép cột cột ấy hiện thành «Cột N».

## Phạm vi

Gồm CF1, CF2, CF3 của bản phạm vi `docs/plan/pham-vi-thu-nap-tep-2112.md`:

- CF1 — nút «Chọn tệp» trong khung thả; chọn xong khung thu thành một dòng tên tệp kèm «Đổi tệp».
- CF2 — bản xem nhanh mười dòng đầu thành bảng, cột thẳng.
- CF3 — ô lỗi của bảng tính và ô tiêu đề hỏng được giải thích ngay ở bước Chọn tệp, bằng đúng điều máy sẽ làm.

Không làm (ghi ở hợp đồng): đổi luật đọc ô lỗi hay luật tiêu đề (đã có ở NT-A, NT-B); sửa ô lỗi ngay trên màn; dòng ô lỗi ở bước
Xem trước (giữ như NT-A); bước 2–5 của Nạp tệp (NT-O và các hàng khác của gói); màn dưới 768 px (họ Luồng nhiều bước nói thẳng là
dùng trên máy tính).

## Cách làm

### CF1 — khối «Chọn tệp» riêng, nhúng vào bước 1

- Tệp mới `src/modules/imports/ui/file-pick.tsx`: khối `FilePick` nhận tên tệp đang đọc, cỡ tệp, trạng thái đang đọc và hàm
  `onFile`. Chưa chọn: khung thả nét đứt, biểu tượng tải lên, «Kéo tệp vào đây», giới hạn tệp, nút «Chọn tệp». Đã chọn (hoặc đang
  đọc): một dòng viền mang biểu tượng tệp, tên tệp, «.xlsx · 1,2 MB» (đang đọc: «Đang đọc tệp…»), nút «Đổi tệp» — thả tệp khác vào
  dòng ấy vẫn đọc tệp mới. Ô `input type=file` giữ như hàng VP13 (ẩn với mắt, còn cho bàn phím và trình đọc màn qua nút); chọn lại
  cùng tệp vẫn đọc lại (xoá giá trị ô sau mỗi lần chọn, như hôm nay).
- `import-wizard.tsx` chỉ đổi một chỗ: khối `<label data-slot="file-drop">…</label>` thành `<FilePick …/>` — **chỗ này ngoài vùng
  của hàng** (vùng: `read-from-file.tsx`); giám sát cho chạm đúng một khối (tin G-1912-279); NT-C3 cũng sửa tệp ấy và gộp trước, nên hàng này gộp main rồi mới chấm.
- Chữ mới nằm ở tệp chữ riêng của hai khối `src/modules/imports/ui/file-words.ts`, không sửa `copy.ts` (hàng NT-C3 đang sửa).

### CF2 — bản xem nhanh thành bảng cột thẳng

- `read-from-file.tsx` giữ dữ liệu và hành vi của NT-A (mười dòng có chữ đầu, huy hiệu «Dòng tiêu đề», nút «Lấy làm tiêu đề», dòng
  trên tiêu đề mờ) và đổi cách vẽ: một bảng có hàng đầu là chữ cột của trang tính (A, B, C…), cột đầu là số dòng của trang tính,
  mỗi ô của trang ở đúng cột của nó (ô trống giữ chỗ), ô dài cắt gọn và hiện đủ chữ khi rê chuột (`TruncatedText` của kho). Cột cuối
  dính phải giữ huy hiệu hoặc nút.
- Bảng có nhiều cột (tệp thật 19–28 cột): cuộn ngang trong khung bảng, cột số dòng dính trái (lối A) — hay chỉ tám cột đầu và một
  cột «+N cột» (lối B). Hỏi-3.
- Vẽ bằng lưới `DataGrid` của ReUI (đã có trong kho): luật lint `no-raw-table` cấm bảng tự viết, và bảng cột thẳng là đúng việc
  của nó. Cột số dòng dính trái, cột «Tiêu đề» dính phải, khổ dày, viền ô — không dòng công cụ, không lọc, không sắp.
- Không dùng `DataRegion` (lưới của Bảng hàng): nó mang dòng công cụ, lọc, góc nhìn và đẩy «Lấy làm tiêu đề» vào menu «…» — thừa
  cho mười dòng, và làm mất nút bấm thẳng đã duyệt ở NT-A (Hỏi-2 lối A của NT-A).

### CF3 — lời giải thích tại chỗ, nói đúng điều máy làm

- Hàm thuần mới trong `read-from-file.tsx` (xuất cho bài đo): `stepOneNotes(book, shape)` trả (a) các ô lỗi của trang đang đọc,
  đếm theo chữ lỗi, dùng `isFormulaError` của `cell-readers.ts` — một luật với bước 4; (b) các ô tiêu đề hỏng của cột có dữ liệu,
  dùng `isBrokenHeader` của `guess.ts` và `borrowHeaders` của `shape.ts` để nói tên cột sẽ hiện ở bước Ghép cột (tên mượn từ trang
  cùng khuôn, hoặc «Cột N»).
- Trong bảng: ô lỗi và ô tiêu đề hỏng mang dấu (huy hiệu vàng nhạt, chữ gốc giữ nguyên; ô tiêu đề trống ghi «(trống)»).
- Dưới bảng, một vùng ghi chú (`role="note"`): mỗi chữ lỗi có mặt một dòng «#VALUE! · 3 ô — công thức trong Excel gặp giá trị sai
  kiểu.» và một câu chung «Đây là lỗi trong tệp, không phải lỗi của sàn hay quyền của bạn. Máy để trống các ô này ở hàng nạp vào và
  giữ chữ gốc trong bản ghi lần nạp, không hỏi lại; muốn có giá trị thì sửa trong Excel rồi chọn lại tệp.» (đúng vế Áp của AC-7
  NT-A; lần nạp không ghi đè căn đang có tin mở). «Hàng» lấy từ nhãn của `Listing`. Mỗi cột tiêu đề hỏng một dòng: «Cột C
  chưa có tên (ô tiêu đề trống) — ở bước Ghép cột hiện là «Cột 3»; máy đoán theo chữ trong cột, bạn chọn trường cho nó.» hoặc «…
  lấy tên «Giá gốc» từ trang Lưu trữ cùng khuôn.»
- Đếm ô lỗi trên cả trang đang đọc (và các trang đã gộp), không chỉ mười dòng xem nhanh.

<!-- <<<UX-SPEC-TEMPLATE -->

## Đặc tả UX

### 1. Luồng

- Suôn sẻ: Nạp tệp, bước 1 → bấm «Chọn tệp» (hay thả tệp) → khung thu thành dòng tên tệp, khối «Đọc từ tệp» hiện bảng mười dòng
  (điểm ra: «Tiếp» sang Ghép cột).
- Biên: tệp có ô lỗi hay ô tiêu đề hỏng → dấu trong bảng và vùng ghi chú dưới bảng; đổi trang hay dòng tiêu đề → ghi chú tính lại.
- Lỗi & quay lại: tệp không đọc được → lời lỗi như hôm nay kèm «Chọn tệp khác»; chọn nhầm tệp → «Đổi tệp» trên dòng tên tệp.

### 2. Kiểm kê màn

| Màn                     | MỘT việc của màn                                                                             | Vào từ / ra tới                        |
| ----------------------- | -------------------------------------------------------------------------------------------- | -------------------------------------- |
| ImportScreen (nhap-tep) | Đưa tệp hàng đang dùng vào Bảng hàng qua năm bước; bước 1 chọn tệp và cho thấy máy sẽ đọc gì | Từ App Shell «Nạp tệp» / tới Bảng hàng |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->

| Trạng thái                 | Màn      | Hiển thị gì                                                                                                                     | Người làm gì tiếp                                   |
| -------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| ST-nhap-tep-chua-chon      | nhap-tep | Khung thả nét đứt: biểu tượng tải lên, «Kéo tệp vào đây», giới hạn tệp, nút «Chọn tệp»                                          | Bấm «Chọn tệp» hay thả tệp                          |
| ST-nhap-tep-dang-doc       | nhap-tep | Dòng tên tệp với «Đang đọc tệp…», bảng chờ như hôm nay                                                                          | Chờ                                                 |
| ST-nhap-tep-da-doc         | nhap-tep | Dòng tên tệp «tên · .xlsx · cỡ» với «Đổi tệp»; khối «Đọc từ tệp» với bảng mười dòng cột thẳng                                   | Tiếp, đổi trang, đổi dòng tiêu đề, hay «Đổi tệp»    |
| ST-nhap-tep-goi-y-gop      | nhap-tep | Như NT-A: câu cùng tiêu đề và nút «Gộp N trang · M dòng» trên bảng                                                              | Gộp hay bỏ qua                                      |
| ST-nhap-tep-trang-qua-tran | nhap-tep | Như NT-A: nút trang mờ «Tên · hơn 5.000 dòng»                                                                                   | Chọn trang khác                                     |
| ST-nhap-tep-tep-loi        | nhap-tep | Như hôm nay: lời lỗi của tệp và «Chọn tệp khác»; khung thả hiện lại                                                             | Chọn tệp khác                                       |
| ST-nhap-tep-o-loi          | nhap-tep | Bước 1: ô lỗi mang dấu trong bảng; dưới bảng mỗi chữ lỗi một dòng «#VALUE! · N ô — nghĩa» và câu máy sẽ làm gì. Bước 4 như NT-A | Tiếp như thường, hoặc sửa trong Excel rồi «Đổi tệp» |
| ST-nhap-tep-may-doan       | nhap-tep | Không đổi (bước 2)                                                                                                              | —                                                   |
| ST-nhap-tep-may-doan-hong  | nhap-tep | Không đổi (bước 2)                                                                                                              | —                                                   |

<!-- UX-STATE-TABLE>>> -->

Ô tiêu đề hỏng không thành trạng thái riêng của sổ: nó là một phần của `da-doc` (dấu ở ô tiêu đề và một dòng ghi chú).

### 4. Hành vi

- Nút «Chọn tệp» và «Đổi tệp» là nút thật (Tab tới được, Enter và Space mở hộp chọn tệp); khung thả cả khung vẫn bấm được.
- Thả tệp vào khung hay vào dòng tên tệp đều đọc tệp ấy; chọn lại đúng tệp cũ vẫn đọc lại.
- Ô dài cắt gọn, rê chuột hay tiêu điểm thấy đủ chữ; bảng không đẩy rộng khung bước.
- Ghi chú dưới bảng chỉ hiện khi có ô lỗi hay ô tiêu đề hỏng; tính lại khi đổi trang, gộp, đổi dòng tiêu đề.
- Từ 768 px trở lên như trên; dưới 768 px màn nói dùng trên máy tính (họ Luồng nhiều bước, không đổi).

### 5. Xuất xứ component

| Component                         | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng)                                                                         |
| --------------------------------- | --------------------------------- | --------------------------------------------------------------------------------------- |
| ImportWizard (solution-crm-6)     | mở rộng                           | lấy lại vùng «dòng tệp đã tải lên» của khối đã duyệt ở hàng 11 (hàng ấy bỏ vùng này)    |
| FilePick                          | ghép                              | Button, Item, biểu tượng của kho; nút trong khung theo c-file-upload-4                  |
| Bảng xem nhanh trong ReadFromFile | ghép                              | DataGrid của ReUI (cột dính hai đầu), Badge/Button của khối NT-A trong ô, TruncatedText |
| Badge (warning-light)             | dùng                              | dấu ô lỗi và ô tiêu đề hỏng                                                             |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: wizard
Căn cứ: màn đã là luồng năm bước của họ `luong-nhieu-buoc` (khối solution-crm-6, chủ kho chọn 17/11); hàng này chỉ đổi thân bước 1,
không chọn lại khuôn.

### 7. Thẻ việc

| Trường     | Giá trị                                                                             |
| ---------- | ----------------------------------------------------------------------------------- |
| Ai dùng    | Đầu chủ (vai có quyền nạp tệp)                                                      |
| Việc chính | Đưa tệp hàng đang dùng vào Bảng hàng; ở bước 1 chọn tệp và hiểu máy sẽ đọc gì từ nó |
| Tần suất   | mỗi tuần                                                                            |
| Số bản ghi | hàng trăm trở lên                                                                   |
| Thiết bị   | máy tính                                                                            |

<!-- UX-SPEC-TEMPLATE>>> -->

## Câu hỏi cho chủ kho (Cổng Phạm vi)

- Hỏi-1 (đã trả lời: giám sát cho chạm, tin G-1912-279): CF1 phải chạm một chỗ của `import-wizard.tsx`, ngoài vùng của hàng. Khuyên: chạm đúng một
  chỗ (thay khối ô thả bằng `FilePick`). Lối khác: dời CF1 sang hàng sau, hàng này chỉ làm CF2, CF3.
- Hỏi-2 (gu nhìn): khung chọn tệp lối A — khung thả to có nút «Chọn tệp» ở giữa, chọn xong thu thành dòng tên tệp; hay lối B — một
  dòng gọn «[Chọn tệp] hoặc kéo tệp vào đây», chọn xong cũng thành dòng tên tệp. Khuyên A: người lần đầu thấy ngay chỗ thả và nút,
  chọn xong khung nhường chỗ cho bảng.
- Hỏi-3 (gu nhìn): tệp nhiều cột — lối A cuộn ngang, đủ mọi cột, cột số dòng dính trái; hay lối B tám cột đầu và «+N cột». Khuyên
  A: ô lỗi và tiêu đề hỏng hay nằm ở cột sau (tệp thật: «Cột 21…28»), cắt ở cột 8 thì giấu đúng thứ CF3 muốn cho thấy.
