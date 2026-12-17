# Nạp tệp đọc đúng giá trị — thiết kế

Hàng NT-C, mã GT4–GT7. Hồ sơ: `_acceptance/nap-tep-doc-dung-gia-tri/`. Không dùng AI, không migration.

## Hôm nay hỏng ở đâu

| Trong tệp                               | Máy đọc hôm nay                        | Phải là                                  |
| --------------------------------------- | -------------------------------------- | ---------------------------------------- |
| cột giá viết «12», «4,65»               | không đọc được, hỏi từng giá trị       | 12 tỷ, 4,65 tỷ                           |
| «46,5 tỷ» giữa một cột giá quanh 4–5 tỷ | nhận 46,5 tỷ                           | cần người                                |
| ô giá «8,5» bị Excel đổi thành ngày     | «không đọc được», không nói vì sao     | cần người, nói Excel đã đổi ô thành ngày |
| «07/05», «07/05/26»                     | không đọc được                         | 7 tháng 5                                |
| «1.250,5 m²»                            | không đọc được                         | 1250,5                                   |
| «0900 000 001» trong cột giá            | 900.000.001 đồng                       | cần người                                |
| số điện thoại trong ghi chú             | thành giá trị của tin, cả sàn đọc được | cần người, không chép số đi đâu          |
| cùng mã căn ở hai dòng                  | chặn cả tệp                            | một căn, hai dòng, cần người             |

## Cách làm

Dấu của ô vẫn do hàm thuần ở `mark.ts` và `table.ts` tính, chạy giống nhau ở trình duyệt và máy chủ. Thêm ba phần.

### 1. Sự thật của cả tệp, ghim một lần

Đơn vị giá, giá ở giữa cột và dòng trùng mã chỉ tính đúng khi nhìn cả tệp, còn máy chủ ghi theo lô 200 dòng. `markTable`
tính ba sự thật ấy trên cả tệp rồi đặt vào cột tương ứng (`ColumnMatch.facts`: `priceUnit`, `priceMedian`, `leftRows`); cột
ngày ghim thêm `readOn`, ngày hôm nay theo giờ Việt Nam lúc mở lần nhập, để lô ghi sau nửa đêm không đổi năm.
Lúc mở lần nhập, máy chủ đã ghim các cột vào `import_runs.columns` (migration 036), nên lô nào cũng ghi đúng theo bản xem
trước. Không cần cột mới trong cơ sở dữ liệu. `leftRows` đếm theo cả tệp; lô trừ đi vị trí đầu của mình như `skipRows`.

### 2. Thứ tự đọc một ô

Ô lỗi công thức → người đã trả lời → số điện thoại, địa chỉ → Excel đổi thành ngày → đọc theo kiểu của cột → giá lệch xa.
Người đã trả lời chỉ thắng ở ô giá trị; ô chắc có số điện thoại hay có địa chỉ không nhận câu trả lời. Ô chưa chắc chỉ nhận
đúng một câu: đưa vào tin.

- **Giá.** Ô tính là bằng chứng khi con số viết trong ô, không đơn vị hoặc đơn vị tỷ, nằm từ 1 tới 100. Quá nửa số ô có chữ
  của cột là bằng chứng thì số trần từ 1 tới 100 đọc là tỷ, dấu «Máy sửa». Số trần ngoài khoảng ấy (450; 4650) và nhỏ hơn
  một triệu đồng vẫn «cần người»; máy không chia. Tên cột nói triệu, m², thuê hay đô la thì luật không chạy.
- **Giá lệch xa.** Cột có từ 5 giá đọc được: giá lớn hơn 5 lần hoặc nhỏ hơn 1/5 giá ở giữa cột mang dấu `price-far`. Đúng 5
  lần thì không. Ô đã được người trả lời không bị hỏi lại.
- **Excel đổi thành ngày.** Chữ của ô là một ngày (`2026-05-08`, `08/05/2026`, `8-May`) trong cột giá, cột số hay cột mã
  căn mang dấu `excel-date`. Máy không đoán ngược số gốc. Ở cột mã căn, dòng ấy không tạo tin và giữ mọi ô.
- **Ngày.** Ngày trước tháng. Năm hai chữ số là 20xx. Thiếu năm: năm nay; riêng ngày chốt và ngày xác nhận không thể ở
  tương lai nên lùi một năm khi năm nay cho ra ngày sau hôm nay. «13/25» không phải ngày, vẫn hỏi.
- **Số.** Có dấu phẩy thì phẩy là thập phân và chấm là hàng nghìn. Hai nhóm chấm trở lên là hàng nghìn. Một nhóm chấm ba chữ
  số («1.250», «10.500», «75.125») đọc được hai cách nên mang dấu `number-two-ways` ở mọi cột số, không ngoại lệ. Ở cột giá
  tính theo tỷ thì hai cách cho cùng một giá: «4.650» là 4,65 tỷ hay 4.650 triệu đều là 4,65 tỷ, nên máy nhận.

### 3. Số điện thoại, địa chỉ lọt ô

Viết lại sau vòng chấm 2. Trước đó máy phải tự quyết mỗi dãy số là điện thoại hay không, và hai vòng đều sai cả hai chiều.
Nay có ba kết quả, xét trên mọi ô của cột không bị bỏ:

| Kết quả    | Khi nào                                                                                     | Lý do            | Người làm được gì                  |
| ---------- | ------------------------------------------------------------------------------------------- | ---------------- | ---------------------------------- |
| Chắc là số | đủ số 0 đầu (di động 10 chữ số, bàn 02 đủ 10–11), +84 hay 0084, viết liền hay theo cụm quen | `phone-in-cell`  | chỉ đọc; ô không vào tin           |
| Không chắc | xem từng loại cột ở dưới                                                                    | `phone-maybe`    | «Đưa vào tin», hoặc để ô ngoài tin |
| Không phải | còn lại                                                                                     | như luật của cột | như luật của cột                   |

- **Cụm quen.** Đầu 0: liền, 4-3-3, 3-3-4, 4-2-2-2, 4-6, 3-7; số bàn thêm 3-4-4, 4-3-4, 4-7, 3-8. Sau +84 hay 0084: liền,
  3-3-3, 2-3-4, 3-2-2-2, 3-6, 2-7, 2-4-4, 3-3-4, 2-8. Ngăn bằng đúng một loại dấu: cách, chấm hoặc gạch. Mọi cách viết khác là
  không chắc.
- **Dạng số điện thoại** (dùng cho phần không chắc): đầu 0, 84, 084, 0084 hay mất số 0, đủ số chữ số của di động hoặc số bàn.
- **Cột chữ.** Chỉ chữ cái cắt một dãy số; mọi dấu khác thì không. Bỏ khỏi dãy những cụm chắc là ngày, giờ, tiền; phần còn lại
  liền nhau từ 9 chữ số thì không chắc.
  - Ngày: ngày–tháng–năm và năm–tháng–ngày đủ bốn số của năm; tháng–năm khi cả dãy không có dạng số điện thoại; ngày có năm hai
    số khi dãy còn một ngày khác. Giờ: hh:mm. Các cụm nối bằng một dấu không phải dấu cách, và hai bên là hết dãy, dấu cách, dấu
    gạch của khoảng hay dấu phẩy, khác dấu nối bên trong.
  - Tiền: 1–3 chữ số rồi một tới ba nhóm ba chữ số, cùng dấu chấm hay phẩy (dấu cách khi có đơn vị tiền theo sau), tận cùng
    000; không tận cùng 000 thì chỉ khi không cụm liền nhau nào có dạng số điện thoại. Số viết liền có đơn vị theo sau: cùng
    điều kiện.
  - Đơn vị đứng sau không bao giờ loại một dãy có dạng số điện thoại không tận cùng 000. «đồng ý», «đồng chủ nhà», «Đ. [Tên]»
    không phải đơn vị tiền.
- **Cột giá, số, ngày.** Cả ô có dạng số điện thoại và không tận cùng 000 thì không chắc: Excel biến 0900000001 thành
  900000001 trong cột giá. «Đưa vào tin» nghĩa là đọc ô như khi không có luật này: ra giá trị, hoặc ra câu hỏi của chính cột.
- **Cột mã căn và cột chọn trong danh sách.** Mã tra ra căn thì không xét. Mã không tra ra căn mà có cụm dạng số điện thoại,
  hay chữ không chắc ở cột chọn, bị hỏi và không có nút: chữ ấy không thể thành mã hay lựa chọn.
- **Câu trả lời.** «Đưa vào tin» gửi một chữ cố định của máy trong trường `value` đã có, không gửi lại chữ của ô, `remember`
  false; không dùng `null`, vì rời một ô trống cũng gửi `null`. Chữ cố định ấy chỉ có nghĩa ở ô `phone-maybe`; ở mọi ô khác máy
  bỏ qua. Máy chủ xét lại chữ của tệp, bỏ qua câu trả lời ở ô chắc là số hay có địa chỉ, và không bao giờ nhớ nó cho lần sau.
  Ô đã đưa vào tin vẫn là một câu trên màn với nút đang bấm, để người đổi ý.
- Ô chưa trả lời được giữ trong bản ghi ở dạng đã che, như ô chắc là số; từ điển và lựa chọn của trường riêng không nhận chữ ấy.
- **Hộp dán** không có bước trả lời: dòng có ô bị hỏi không được thêm, hộp nêu lý do, như mọi ô bị hỏi khác hôm nay.

Địa chỉ: có chữ phường, xã, quận, huyện, tỉnh, thành phố kèm một chữ loại khác hoặc đường, phố, ngõ; hoặc mở đầu bằng số nhà
rồi ngõ, hẻm, đường, phố và một tên riêng. Cột có tên nói về địa chỉ, vị trí, đường, phố không bị xét địa chỉ.

Ô bị dò ra mang dấu `phone-in-cell` hay `address-in-cell` và:

- không thành giá trị của tin, của trường riêng, của lựa chọn trường riêng hay của căn chờ khớp;
- bản ghi lần nhập giữ ô với đúng vị trí và lý do, chữ đi qua `redactCell` (số điện thoại, tên, email thành ký hiệu); ô địa
  chỉ giữ ký hiệu `[địa chỉ]`;
- không vào từ điển của sàn, kể cả khi lời gọi gửi cờ «nhớ»;
- bước Giá trị và mã gộp thành một dòng cho mỗi cột, không liệt từng ô; riêng ô `phone-maybe` là một câu hỏi có chữ của ô.

### 4. Mã căn trùng trong tệp

Hai dòng cùng ra một căn (kể cả viết mã khác nhau) không chặn tệp nữa. Một căn chỉ được một tin đang mở
(`listing_units_one_open`), nên: một dòng thành tin, dòng kia «cần người» với lý do `duplicate-unit`, không thành tin và giữ
mọi ô trong bản ghi lần nhập. Luật che ở mục 3 đứng trước: ô có số điện thoại hay địa chỉ của dòng không lấy, cũng như của
dòng hỏng mã căn, được giữ ở dạng đã che. Mặc định lấy dòng đầu; bước Giá trị và mã cho đổi bằng một nút. Câu trả lời đi qua
`choices.values` (khoá là cột mã căn và mã, giá trị là số thứ tự dòng, không nhớ), nên cửa máy chủ không đổi khuôn. Dòng người
đã bỏ không tính là trùng. Căn đã có tin đang mở thì mọi dòng của nó đi đường `already-listed` như hôm nay. Hộp dán vào lưới
giữ nguyên hành vi: dòng sau bị để lại với «mã lặp trong khối dán».

## Đặc tả UX

<!-- <<<UX-SPEC-TEMPLATE -->

### 1. Luồng

- Suôn sẻ: Nạp tệp → Ghép cột → bước Giá trị và mã hiện câu hỏi kèm lý do → Xem trước có dòng tổng các lý do → Áp.
- Biên: tệp không có ô nào thuộc các lý do mới thì màn y như hôm nay.
- Lỗi & quay lại: câu chưa trả lời không chặn Áp; ô ấy giữ chữ gốc, trừ ô có số điện thoại hay địa chỉ giữ chữ đã che. «Quay lại» giữ câu trả lời.

### 2. Kiểm kê màn

| Màn                     | MỘT việc của màn                              | Vào từ / ra tới       |
| ----------------------- | --------------------------------------------- | --------------------- |
| ImportScreen (nhap-tep) | Đưa tệp hàng vào Bảng hàng, thấy trước từng ô | Thanh bên / Bảng hàng |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->

| Trạng thái                 | Màn      | Hiển thị gì                                            | Người làm gì tiếp   |
| -------------------------- | -------- | ------------------------------------------------------ | ------------------- |
| ST-nhap-tep-chua-chon      | nhap-tep | như hôm nay                                            | chọn tệp            |
| ST-nhap-tep-dang-doc       | nhap-tep | như hôm nay                                            | chờ                 |
| ST-nhap-tep-da-doc         | nhap-tep | thêm lý do ở câu hỏi, dòng tổng và ô của bản xem trước | trả lời hoặc bấm Áp |
| ST-nhap-tep-goi-y-gop      | nhap-tep | như hôm nay                                            | gộp hay không       |
| ST-nhap-tep-trang-qua-tran | nhap-tep | như hôm nay                                            | chọn trang khác     |
| ST-nhap-tep-tep-loi        | nhap-tep | như hôm nay                                            | chọn tệp khác       |
| ST-nhap-tep-o-loi          | nhap-tep | như hôm nay                                            | đọc lý do           |
| ST-nhap-tep-may-doan       | nhap-tep | như hôm nay                                            | xác nhận            |
| ST-nhap-tep-may-doan-hong  | nhap-tep | như hôm nay                                            | đi tiếp             |

<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- Câu hỏi một giá trị thêm một dòng lý do dưới tiêu đề, ví dụ «Xa các giá khác trong cột (ở giữa là 4,6 tỷ)».
- Số điện thoại, địa chỉ: một dòng mỗi cột, ví dụ «Cột Ghi chú: 12 ô có số điện thoại — không vào tin, bản ghi che số». Không
  có ô nhập.
- Ô chưa chắc: «Cọc 750.500.500» · cột Ghi chú · 1 ô, dòng lý do «Có thể là số điện thoại, máy không chắc. Không chọn gì thì
  ô không vào tin.», rồi hai nút như câu mã trùng: «Không đưa vào tin» (đang chọn sẵn) và «Đưa vào tin». Không dùng «Giữ chữ
  gốc»: trên màn này chữ ấy đang nghĩa là ô ở ngoài tin. Không khái niệm mới nào cần thêm vào `ontology/labels.yaml`; chữ «tin» lấy từ nhãn của Listing. Hình vẽ thử trên
  màn thật: `_acceptance/nap-tep-doc-dung-gia-tri/evidence/ve-thu/`.
- Mã trùng: «Mã S1.01-0905 có ở dòng 12 và 40 — lấy dòng nào?», mỗi dòng một nút, nút đang chọn có `aria-pressed`.
- Xem trước: dưới bốn huy hiệu đếm thêm một dòng tổng theo lý do kèm tối đa năm số dòng đầu, vì lưới chỉ hiện 50 dòng đầu.
- Ô vàng trong lưới mang lý do trong nhãn rê chuột và trong chữ cho trình đọc màn.

Phác bước Giá trị và mã:

```text
┌ «46,5 tỷ» · cột Giá bán · 1 ô ───────────────────┐
│ Xa các giá khác trong cột (ở giữa là 4,6 tỷ)      │
│ [ nhập giá đúng                                 ] │
└──────────────────────────────────────────────────┘
  Cột Ghi chú: 12 ô có số điện thoại — không vào tin, bản ghi che số
┌ S1.01-0905 có ở dòng 12 và 40 — lấy dòng nào? ───┐
│ [Dòng 12 ✓]  [Dòng 40]                            │
└──────────────────────────────────────────────────┘
┌ S1.01-0906 có ở dòng 7, 18 và 255 — lấy dòng nào? ┐
│ [Dòng 7]  [Dòng 18 ✓]  [Dòng 255]                 │
└──────────────────────────────────────────────────┘
```

Phác bước Xem trước:

```text
[Giữ 312] [Máy sửa 48] [Cần người 17] [Chặn 0]
Cần người: 12 ô có số điện thoại (dòng 3, 8, 9, 14, 20…) · 2 giá lệch xa (dòng 31, 77)
           1 ô Excel đổi thành ngày (dòng 52) · 2 dòng trùng mã (dòng 40, 255)
```

Phần màn mới so với câu «chỉ thêm dấu» của hàng lộ trình: dòng lý do dưới mỗi câu hỏi; một dòng gộp cho cột có số điện thoại
hay địa chỉ; câu hỏi chọn dòng bằng nút; dòng tổng ở Xem trước.

### 5. Xuất xứ component

| Component            | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng)                                   |
| -------------------- | --------------------------------- | ------------------------------------------------- |
| ImportWizard         | mở rộng                           | màn của hàng 11, chỉ thêm chữ và một kiểu câu hỏi |
| Button, Badge, Input | dùng                              | đã có trên chính bước này                         |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: wizard
Căn cứ: giữ khuôn năm bước đã ký ở hàng 11 (`design/patterns/luong-nhieu-buoc.md`); hàng này không thêm bước.

### 7. Thẻ việc

| Trường     | Giá trị                                                           |
| ---------- | ----------------------------------------------------------------- |
| Ai dùng    | Đầu chủ                                                           |
| Việc chính | Đưa tệp hàng đang dùng vào Bảng hàng và thấy ô nào máy không chắc |
| Tần suất   | mỗi tuần                                                          |
| Số bản ghi | hàng trăm trở lên                                                 |
| Thiết bị   | máy tính                                                          |

<!-- UX-SPEC-TEMPLATE>>> -->

## Tệp ngoài vùng của hàng, xin ở bước làm

| Tệp                                                                                                                   | Vì sao                                                                    |
| --------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| `ontology/entities/ImportRun.yaml`, `wiki/entities/import-run.md`                                                     | bốn luật mới phải có trong ontology cùng thay đổi; NT-K2 cũng sửa tệp này |
| `tests/db/nhap-excel.db.test.ts` (hai dòng)                                                                           | hai ca đang đòi mã trùng bị chặn; đổi theo Hỏi về mã trùng                |
| `tests/db/nap-tep-ap-giong-truoc.db.test.ts`                                                                          | bản ghi mẫu có dòng trùng mã; chỉ các ô ấy đổi, liệt từng ô               |
| `tests/nhap-tep-gia-tri*.test.ts(x)`, `tests/db/nhap-tep-gia-tri.db.test.ts`, `tests/e2e-db/nhap-tep-gia-tri.spec.ts` | bài mới của hàng                                                          |

## Rủi ro

- Tệp có cột ghi chú đầy số điện thoại: phần chữ của các ô ấy không vào tin. Đây là cái giá của việc không chép số; chủ kho
  quyết ở Cổng Phạm vi.
- Sàn bán cả căn 2 tỷ lẫn biệt thự 40 tỷ trong một cột: biệt thự bị hỏi. Ô bị hỏi không chặn Áp nhưng không có giá.
- Excel chạy kiểu ngày Mỹ đổi «07/05» thành 5 tháng 7 trước khi tới máy; không có dấu vết để dò.
