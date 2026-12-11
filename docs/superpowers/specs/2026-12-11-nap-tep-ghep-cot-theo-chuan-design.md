# Nạp tệp ghép cột theo chuẩn (hàng NT-B) — thiết kế

Hồ sơ: `_acceptance/nap-tep-ghep-cot-theo-chuan/` · hàng NT-B của `docs/plan/lo-trinh.json` (mã GH1–GH6, và HD4 dời từ NT-A)

## Vấn đề

Ngày 09/12/2026 chủ kho nạp thử bảng hàng thật của một sàn (19 cột). Sau NT-A máy đọc đúng trang và đúng dòng tiêu đề, nhưng
bước Ghép cột vẫn chỉ nhận ra 3 trên 19 cột: nó đọc tên cột, không đọc giá trị, và bày mỗi cột lạ một câu «Tên cột lạ» —
16 câu cho lần đầu. Chủ kho chọn lối C của mẫu bấm được («Chốt như mẫu», 09/12): bước này hỏi theo thứ sản phẩm cần biết,
không theo cột của tệp, và máy điền sẵn. Hai chỗ sót chủ kho nhận («Nhận cả hai»): một thứ nằm ở nhiều cột (toà, tầng, căn),
và lần sau sàn đổi vài cột. Ở Cổng Phạm vi NT-A (10/12) chủ kho dời phần màu tô, chữ gạch ngang và dòng ẩn (HD4) sang hàng này.

## Phạm vi

- GH1 — bước Ghép cột theo lối C: mỗi dòng một thứ sản phẩm cần biết, cột lấy từ, ba giá trị ví dụ, dấu máy đoán thế nào.
- GH2 — đoán cột theo giá trị khi tên cột không ra.
- GH3 — cột hỏng tên lấy tên ở trang khác cùng dạng trong cùng tệp.
- GH4 — cột lõi không có tự thành trường riêng của sàn, kiểu máy đoán, trong rào ADR-0018.
- GH5 — toà, tầng, căn ở ba cột ghép thành mã căn.
- GH6 — mẫu nhập khớp một phần thì chỉ hỏi cột mới.
- HD4 — màu tô, chữ gạch ngang, dòng ẩn là dữ liệu: gom theo dấu, hỏi nghĩa một lần mỗi dấu, nhớ vào mẫu nhập (Hỏi-1).
- Bộ tệp thử có đáp án theo hình dạng tệp thật, ngưỡng trình ở Cổng Phạm vi (Hỏi-3).

Không AI ở hàng này. Không đối chiếu luật, không thêm bước cho người dùng (lời 09/12).

## Cách làm

### Một hàm thuần quyết nghĩa mỗi cột, màn và máy chủ dùng chung

`matchColumns` hôm nay chỉ đọc tên cột. Hàng này thêm một tầng đọc giá trị, chạy sau mọi tầng theo tên (mẫu nhập, nhãn của
sàn, nhãn chuẩn, từ điển tên cột) và trước khi bày câu hỏi:

1. **Cột chủ nhà và số thứ tự.** Cột tên hay số điện thoại chủ nhà (bộ nhận ra của hàng 11, Hỏi-12, không thêm cụm nào)
   thì tự bỏ, không hỏi; máy chủ vẫn chặn mọi lời gọi đưa cột ấy vào tin. Cột «Ngân hàng» không phải dữ liệu người, đi luật cột lạ
   thành trường riêng. Cột «Xác nhận chủ nhà» có chữ «chủ nhà» nên luật hàng 11 gói nó; nới hay không là Hỏi-4. Cột không tên
   (hay tên «STT», «#») mà giá trị là dãy 1, 2, 3… tăng đều thì là số thứ tự, tự bỏ. Hai thứ gói chung một dòng gập.
2. **Tên cột hỏng lấy ở trang khác cùng dạng (GH3).** Tên hỏng là: rỗng, chỉ là số («11.5»), hay tên máy đặt («Column1»,
   «Cột 3»). Trang khác của cùng tệp được coi là cùng dạng khi cùng số cột và ít nhất một nửa số cột còn lại trùng tên ở cùng
   vị trí; tên hỏng lấy tên ở cùng vị trí của trang ấy, dấu «tên lấy từ trang <tên trang>».
3. **Đoán theo giá trị (GH2).** Trên tối đa 200 ô có chữ đầu của cột:
   - phần lớn ô là phần đầu của mã căn cùng dòng → «phần của mã căn» (phân khu hay dãy, theo độ dài phần đầu — Hỏi-2);
   - phần lớn ô là số trong 0,5–200 hay số tiền đồng lớn, và chưa có cột giá → Giá bán (đơn vị theo NT-C, hôm nay giữ luật cũ);
   - phần lớn ô từ điển giá trị chung nhận ra cho một trường chọn sẵn (phí, pháp lý, loại hình, hướng, trạng thái…) → trường ấy;
   - phần lớn ô là ngày → trường riêng kiểu ngày (lõi chưa có ngày nhận hàng);
   - phần lớn ô là có/không (có, không, k, c, x, rỗng) → trường riêng kiểu có/không;
   - không quá 30 giá trị khác nhau và lặp lại → trường riêng kiểu chọn một;
   - còn lại: số → kiểu số; chữ → kiểu chữ.
     Hai trường chuẩn cùng ngang điểm → một câu «Cần người» với lựa chọn máy khuyên. Một trường chuẩn đã có cột theo tên thì
     cột đoán theo giá trị không giành nó.
4. **Ghép mã căn từ ba cột (GH5).** Không cột nào là mã căn, mà có ba cột toà, tầng, căn (theo tên hay theo giá trị) → máy thử
   nối ba phần bằng «-» và «.» trên mười dòng đầu và nhận cách nối mà đúng một trong tám khuôn mã của danh mục đọc lại ra đúng
   ba phần ấy ở mọi dòng thử. Dòng «Mã căn» nói «ghép từ Toà · Tầng · Căn», ví dụ là mã đã ghép. Không cách nối nào qua → một
   câu ở dòng «Mã căn».
5. **Mẫu nhập khớp một phần (GH6).** Mẫu của sàn được dùng khi chung ít nhất một nửa tên cột đã gấp với tệp; lấy mẫu chung
   nhiều tên nhất. Cột có tên trong mẫu dùng lựa chọn cũ, dấu «theo mẫu nhập», không hỏi; cột mới đi các tầng trên. Cuối lần
   nhập mẫu được ghi cho đúng dòng tiêu đề này (như hôm nay).

Mọi cột còn lại không có trường chuẩn thì là **trường riêng mới** (GH4) — tên theo cột (tên đã lấy ở bước 2 nếu có), kiểu theo
bước 3. Trần 20 trường tính cả trường đang dùng của sàn; cột vượt trần giữ chữ gốc ở mọi ô với lý do «vượt trần trường riêng»,
màn nói «N cột vượt trần 20 trường riêng — giữ chữ gốc». Cột chọn một mà hơn 30 giá trị khác nhau thì đã thành kiểu chữ ở bước 3.
Trường riêng được tạo lúc Áp qua cửa `/api/v1` sẵn có (đường «Trường riêng: <tên cột>» của hàng 11).

Màn và máy chủ gọi cùng một hàm; máy chủ không tin màn: lời gọi Áp mang lựa chọn của người, máy chủ chạy lại hàm trên bảng.

### Bước Ghép cột theo lối C

Bước 2 đổi từ «danh sách cột của tệp» sang bảng bốn cột: Sản phẩm cần biết · Lấy từ cột · Ví dụ trong tệp · Máy đoán thế nào.

- Dòng là mọi trường chuẩn có cột (theo tên, giá trị, mẫu hay ghép), cộng «Mã căn» và «Giá bán» luôn có mặt; cột lõi
  «phần của mã căn» hiện tại đây theo Hỏi-2. Thường khoảng tám dòng.
- «Lấy từ cột» là ô chọn các cột của tệp (và «Tệp không có»). Đổi cột ở một dòng thì cột cũ của dòng ấy trở về nhóm trường riêng.
- «Ví dụ trong tệp»: ba giá trị khác nhau đầu tiên của cột.
- «Máy đoán thế nào»: dấu **Máy sửa** (nguồn: từ điển · đọc giá trị · mẫu nhập · trang khác) hay **Cần người** (dòng vàng, nút
  trả lời một chạm) và một câu lý do.
- Dưới bảng: dòng gập «N thông tin khác tệp không có» (các trường chuẩn còn lại, chọn cột nếu có); dòng gập «N cột giữ làm trường
  riêng của sàn — tên lấy theo cột, kiểu máy đoán» (mở ra thì đổi kiểu hay bỏ cột); dòng gập «N cột hồ sơ chủ nhà · N cột số thứ tự
  — không nhập ở bước này».
- Câu đầu bước: «Máy đã điền sẵn. Chỉ dòng vàng cần trả lời; cột còn lại tự giữ làm trường riêng ở dưới.»

### Màu tô, gạch ngang, dòng ẩn (HD4) — chủ kho bỏ ở Cổng Phạm vi 11/12

Chủ kho trả lời Hỏi-1 ở Cổng Phạm vi 11/12: «Bỏ màu tô chữ gạch ngang và dòng ẩn». Phần dưới giữ làm lịch sử thiết kế, không làm ở hàng này.

Bộ đọc của NT-A đã đọc XML của trang (ô lỗi, ô gộp); hàng này đọc thêm `styles.xml` (màu nền của ô, chữ gạch ngang) và thuộc
tính ẩn của dòng. Một dòng mang dấu khi ô mã căn (hay ô đầu có chữ) có màu nền, khi mọi ô có chữ của dòng gạch ngang, hay khi
dòng ẩn. Bước Giá trị và mã có nhóm «Màu tô trong tệp» như mẫu: mỗi dấu một dòng (ô màu · số dòng), chọn nghĩa — «Không mang
nghĩa» (mặc định khi người không trả lời), một trạng thái tin (Đã bán, Tạm dừng…), hay «Ghi thành nhãn: <chữ>» vào một trường
riêng chọn một «Đánh dấu trong tệp». Ô trạng thái tin của dòng có chữ thì chữ thắng màu. Nghĩa được nhớ vào mẫu nhập (cột mới
`row_marks` của bảng mẫu nhập — migration mới); lần sau cùng dạng không hỏi. Tệp .csv không có dấu.

### Không ô nào mất

Mọi ô có chữ của vùng dữ liệu, sau Xem trước, hoặc thành giá trị (của trường chuẩn hay trường riêng), hoặc được giữ chữ gốc
trong bản ghi lần nhập với một lý do — trừ cột chủ nhà và cột số thứ tự (bỏ có chủ ý, như cột người bỏ ở hàng 11).

### Bộ tệp thử có đáp án

`tests/fixtures/nhap-excel/ghep-cot/` — tệp do `tao.mjs` sinh, dữ liệu `[Tên]` và `0900 000 0xx`, mỗi tệp kèm đáp án (cột → trường
đúng, câu được phép): (1) dạng tệp thật 19 cột: hai trang, trang phụ tên hỏng, cột phân khu và dãy theo mã, cột phí N/BP, cột
pháp lý chữ tắt, cột có ảnh có/không, cột ngày, cột chọn một 1–4, bốn cột chủ nhà, một cột số thứ tự không tên, dòng tô bốn màu,
dòng gạch ngang, dòng ẩn; (2) cùng tệp lần hai; (3) cùng tệp đổi tên hai cột và thêm một cột; (4) toà, tầng, căn ba cột;
(5) 24 cột lạ (vượt trần); (6) tên cột chuẩn sạch (đối chứng: không đổi so với hôm nay). Phép đo tính: tỉ lệ cột đúng, số cột
máy tự quyết sai, số câu ở bước Ghép cột lần đầu và lần sau, và số ô mất.

<!-- <<<UX-SPEC-TEMPLATE -->

## Đặc tả UX

### 1. Luồng

- Suôn sẻ: Nạp tệp → chọn tệp → (bước 1 của NT-A) → Tiếp → Ghép cột: bảng «sản phẩm cần biết» điền sẵn, vài dòng vàng → trả lời
  từng dòng một chạm → Tiếp → Giá trị và mã (thêm nhóm «Màu tô trong tệp») → Xem trước → Áp (điểm ra: Xong như hôm nay).
- Biên: tệp mẫu nhập khớp trọn (0 dòng vàng, Tiếp đi ngay); tệp không cột nào ra (mọi dòng lõi «Tệp không có», «Mã căn» vàng);
  sàn đã đủ 20 trường riêng (mọi cột lạ giữ chữ gốc, câu nói rõ); tệp .csv (không có nhóm màu).
- Lỗi & quay lại: chọn nhầm cột → đổi ô chọn ở dòng ấy; cột số thứ tự chọn lại được ở ô «Lấy từ cột»; cột tên và số điện thoại chủ nhà không lấy lại được (Hỏi-12 của hàng 11, máy chủ chặn); quay lại bước 1 bằng thanh bước.

### 2. Kiểm kê màn

| Màn                     | MỘT việc của màn                                                  | Vào từ / ra tới                 |
| ----------------------- | ----------------------------------------------------------------- | ------------------------------- |
| ImportScreen (nhap-tep) | Đưa tệp hàng của sàn vào Bảng hàng, xem trước từng ô trước khi áp | Thanh bên «Nạp tệp» / Bảng hàng |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->

| Trạng thái                 | Màn      | Hiển thị gì                                                                         | Người làm gì tiếp           |
| -------------------------- | -------- | ----------------------------------------------------------------------------------- | --------------------------- |
| ST-nhap-tep-ghep-san       | nhap-tep | Bước 2: bảng bốn cột điền sẵn, không dòng vàng, «Không còn câu nào»                 | Tiếp                        |
| ST-nhap-tep-ghep-can-nguoi | nhap-tep | Bước 2: dòng vàng với câu lý do và nút trả lời một chạm; «Còn N câu»                | Trả lời rồi Tiếp            |
| ST-nhap-tep-ghep-vuot-tran | nhap-tep | Bước 2: «N cột vượt trần 20 trường riêng — giữ chữ gốc» trong dòng gập trường riêng | Tiếp, hoặc bỏ bớt cột       |
| ST-nhap-tep-ghep-khong-ma  | nhap-tep | Bước 2: dòng «Mã căn» vàng «Tệp không có cột mã căn», Tiếp tắt                      | Chọn cột hay ba cột để ghép |
| ST-nhap-tep-mau-to         | nhap-tep | Bước 3: nhóm «Màu tô trong tệp», mỗi dấu một dòng (ô màu · N dòng) và ô chọn nghĩa  | Chọn nghĩa hay để mặc định  |

<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- Đổi cột ở một dòng: dòng ấy thành «người chốt», cột cũ trở về nhóm trường riêng, xem trước gọi máy chủ một lần.
- Trả lời dòng vàng: nút «Đúng» nhận đề xuất; nút thứ hai làm theo câu của dòng (thường «Không phải» → cột về trường riêng).
- Dòng gập dùng nút có chữ, mở ra tại chỗ; Tab tới được, Enter hay Space để mở.
- Dưới 768 px màn vẫn nói «Màn này dùng trên máy tính» như hôm nay.

### 5. Xuất xứ component

| Component               | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng)                                           |
| ----------------------- | --------------------------------- | --------------------------------------------------------- |
| Frame, Stepper (ReUI)   | dùng                              | Khung và thanh bước của màn mẫu luong-nhieu-buoc          |
| Select, Button (shadcn) | dùng                              | Ô «Lấy từ cột», nút trả lời một chạm                      |
| Badge (ReUI)            | dùng                              | Dấu Máy sửa / Cần người / Giữ nguyên                      |
| Collapsible (shadcn)    | dùng                              | Ba dòng gập dưới bảng                                     |
| Bảng bốn cột ghép cột   | ghép                              | Lưới CSS bốn cột như mẫu; ứng viên ReUI so ở Cổng Phạm vi |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: wizard
Căn cứ: màn đã là khuôn luong-nhieu-buoc (ReUI solution-crm-6, chủ kho chọn ở hàng 11); hàng này đổi nội dung bước 2 và thêm một
nhóm ở bước 3, không thêm bước — luồng hiển nhiên, không tra mẫu.

### 7. Thẻ việc

| Trường     | Giá trị                                                              |
| ---------- | -------------------------------------------------------------------- |
| Ai dùng    | Đầu chủ, Trưởng nhóm nhập cho Đầu chủ                                |
| Việc chính | Ghép cột của tệp hàng đang dùng vào trường của sản phẩm, ít câu nhất |
| Tần suất   | mỗi tuần                                                             |
| Số bản ghi | hàng trăm trở lên                                                    |
| Thiết bị   | máy tính                                                             |

<!-- UX-SPEC-TEMPLATE>>> -->

## Đụng việc khác

- `ontology/labels.yaml` và `src/generated/labels.ts`: PR #288 (hàng 16a) và PR #268 (NT-F, Mac Studio) cũng sửa. Hàng này chỉ
  thêm dòng; ai gộp sau ghép lại.
- `tests/e2e-db/nhap-excel.spec.ts`: PR #263 (V-2) cũng sửa. Hàng này thêm ca ở cuối tệp, báo giám sát một dòng khi chạm.
- `src/modules/imports/ui/import-wizard*`: lỗi thanh bước «5 Xong» đã sửa ở NT-A; hàng sua-loi-luot-xem-0912 không còn việc ở đây.
- `docs/plan/lo-trinh.json`: chuyển mã HD4 từ NT-A sang NT-B (PR #288 cũng sửa tệp ấy, khác dòng).
- `db/migrations/`: một migration mới thêm cột `row_marks` cho bảng mẫu nhập (chỉ khi Hỏi-1 gồm HD4).
